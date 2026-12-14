/*
 * Infers an app's config from its code, then applies `apps/<app>/verify/config.mts` when it exists.
 * What only the running app knows (identifier, name, extensions) comes from its live manifest at
 * `up` (serve.mts), not from here.
 */
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseEnv } from "node:util";
import { pathToFileURL } from "node:url";

import {
  die,
  type Ports,
  readJson,
  runRootFor,
  type RunState,
  sh,
  type VerifyAppConfig,
  type VerifyOverrides,
} from "./context.mts";
import { portHolder } from "./serve.mts";
import { dynamodbStorage, type DynamoTable } from "./storage-dynamodb.mts";

/** `stripe`, `apps/stripe`, `saleor-app-payment-stripe` or a path → `apps/stripe`. */
export function resolveAppDir(repo: string, given: string): string {
  const appsDir = path.join(repo, "apps");
  const apps = fs
    .readdirSync(appsDir)
    .filter((dir) => fs.existsSync(path.join(appsDir, dir, "package.json")));
  const byPath = path.relative(repo, path.resolve(given));
  const match =
    apps.find((dir) => `apps/${dir}` === byPath || dir === given) ??
    apps.find(
      (dir) => readJson<{ name: string }>(path.join(appsDir, dir, "package.json")).name === given,
    );

  if (!match) die(`No app ${given} under apps/. Pass its directory name, e.g. \`stripe\`.`);

  return `apps/${match}`;
}

const gitGrep = (repo: string, args: string[]) =>
  sh("git", ["-C", repo, "grep", "-I", ...args], { allowFail: true })
    .out.split("\n")
    .filter(Boolean);

/** Every `DYNAMODB_<X>_TABLE_NAME` the app's source reads becomes a PK/SK table. */
function inferTables(repo: string, appDir: string, slug: string): DynamoTable[] {
  const names = new Set(
    gitGrep(repo, ["-ohE", "DYNAMODB_[A-Z0-9_]+_TABLE_NAME", "--", `${appDir}/src`]),
  );

  return [...names].sort().map((env) => ({
    env,
    name: `${slug}-${env.replace(/^DYNAMODB_|_TABLE_NAME$/g, "").toLowerCase()}`,
  }));
}

const SOURCE_EXCLUDES = (appDir: string) => [
  `:(exclude,glob)${appDir}/src/**/*.test.ts`,
  `:(exclude,glob)${appDir}/src/**/*.test.tsx`,
  `:(exclude,glob)${appDir}/src/**/__tests__/**`,
];

/** The app's own files a source file imports, `@/` being `src/` in every app here. */
function localImports(repo: string, appDir: string, file: string, known: Set<string>): string[] {
  const source = fs.readFileSync(path.join(repo, file), "utf8");
  const specifiers = [...source.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)].map(
    ([, specifier]) => specifier,
  );

  return specifiers.flatMap((specifier) => {
    const base = specifier.startsWith("@/")
      ? path.join(appDir, "src", specifier.slice(2))
      : specifier.startsWith(".")
      ? path.join(path.dirname(file), specifier)
      : undefined;

    if (!base) return [];
    const resolved = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]
      .map((suffix) => base + suffix)
      .find((candidate) => known.has(candidate));

    return resolved ? [resolved] : [];
  });
}

/**
 * Source files that read or write stored data, so a change to one requires the upgrade check (V7):
 * files using a DynamoDB library or a metadata manager directly, the files that import those (the
 * app's repositories and use cases), and what a repository imports from its own directory (its
 * stored schema).
 */
function inferStoragePaths(repo: string, appDir: string): string[] {
  const direct = gitGrep(repo, [
    "-lE",
    "@saleor/dynamo-config-repository|dynamodb-toolbox|@aws-sdk/(lib|client)-dynamodb|MetadataManager|SettingsManager|DynamoAPL",
    "--",
    `${appDir}/src`,
    ...SOURCE_EXCLUDES(appDir),
  ]);
  const sources = sh("git", [
    "-C",
    repo,
    "ls-files",
    "--",
    `${appDir}/src/**/*.ts`,
    `${appDir}/src/**/*.tsx`,
    ...SOURCE_EXCLUDES(appDir),
  ]).out.split("\n");
  const known = new Set(sources);
  const imports = new Map(sources.map((file) => [file, localImports(repo, appDir, file, known)]));
  const directSet = new Set(direct);
  const repositories = sources.filter(
    (file) => !directSet.has(file) && imports.get(file)!.some((target) => directSet.has(target)),
  );
  // Only a repository's own siblings, so a use case importing a stored record doesn't pull in
  // everything next to it.
  const schemas = repositories
    .filter((file) => /repo|repository|store|storage|dynamo/i.test(path.basename(file)))
    .flatMap((file) =>
      imports.get(file)!.filter((target) => path.dirname(target) === path.dirname(file)),
    );

  return [...new Set([...direct, ...repositories, ...schemas])].sort();
}

/** Env the base, the store or the app's per-run secrets already set. */
const BASE_ENV =
  /^(APP_API_BASE_URL|APP_IFRAME_BASE_URL|ALLOWED_DOMAIN_PATTERN|APP_LOG_LEVEL|PORT|APL|AWS_[A-Z_]+|DYNAMODB_[A-Z0-9_]+_TABLE_NAME|NODE_ENV|VERCEL[A-Z_]*|NEXT_[A-Z_]+)$/;
const SECRET_ENV = /(^|_)(SECRET|SECRET_KEY|ENCRYPTION_KEY)$/;

/**
 * Env from the app's env schema. Every required secret-named key gets a per-run random value. Other required
 * keys (`NAME: z.…` without `.optional()` or `.default(`) `doctor` lists, for the overrides to set.
 */
function inferRequiredEnv(repo: string, appDir: string) {
  const schema = ["src/env.ts", "src/lib/env.ts"]
    .map((file) => path.join(repo, appDir, file))
    .find((file) => fs.existsSync(file));

  if (!schema) return { secrets: {}, unset: [] };
  const source = fs.readFileSync(schema, "utf8");
  // Every required secret-named key, whatever schema it uses (`z.string()`, a shared
  // `nonBlankStringSchema`). Optional ones (a rotation key, a cron secret) stay unset, as in production.
  const secrets = [
    ...new Set(
      [...source.matchAll(/^\s+([A-Z][A-Z0-9_]+):([^\n]*)/gm)]
        // The schema's lines, not the runtime map's `NAME: process.env.NAME`.
        .filter(([, , rest]) => !/process\.env|\.optional\(|\.default\(/.test(rest))
        .map(([, name]) => name),
    ),
  ].filter((name) => SECRET_ENV.test(name) && !BASE_ENV.test(name));
  const formats = Object.fromEntries(secrets.map((name) => [name, secretFormat(source, name)]));
  const unset = [...source.matchAll(/^\s+([A-Z][A-Z0-9_]+):\s*z\.([^\n]*)/gm)]
    .filter(([, , chain]) => !/\.optional\(|\.default\(|\.catch\(/.test(chain))
    .map(([, name]) => name)
    .filter((name) => !BASE_ENV.test(name) && !SECRET_ENV.test(name));

  return { secrets: formats, unset };
}

/**
 * How a secret is encoded: base64url when its schema line, or the schema constant it names, says
 * base64; hex otherwise, which also passes as a plain string.
 */
function secretFormat(source: string, name: string): BufferEncoding {
  const line = source.match(new RegExp(`^\\s+${name}:\\s*([^\\n]*)`, "m"))?.[1] ?? "";
  const constant = line.match(/^([A-Za-z_$][\w$]*)/)?.[1];
  const definition =
    constant && constant !== "z"
      ? source.match(new RegExp(`const ${constant}\\b[\\s\\S]*?;\\n`))?.[0] ?? ""
      : "";

  return /base64/i.test(line + definition) ? "base64url" : "hex";
}

/**
 * Provider test-mode credentials (V17) from `~/.config/verify-saleor/<app>.env` (600): set in the
 * helper's own env, so snippets and app commands read them, and passed to the app.
 */
function providerEnv(slug: string): Record<string, string> {
  const file = path.join(os.homedir(), ".config/verify-saleor", `${slug}.env`);

  if (!fs.existsSync(file)) return {};
  const values = parseEnv(fs.readFileSync(file, "utf8")) as Record<string, string>;

  Object.assign(process.env, values);

  return values;
}

/** The ports of the app's current run, so every command after `up` reaches the same processes. */
function currentRunPorts(appDir: string): Ports | undefined {
  const pointer = path.join(runRootFor(appDir), "current.json");

  if (!fs.existsSync(pointer)) return undefined;
  const { runId } = readJson<{ runId: string }>(pointer);
  const stateFile = path.join(runRootFor(appDir), runId, "state.json");

  return fs.existsSync(stateFile) ? readJson<RunState>(stateFile).ports : undefined;
}

const isFree = (port: number) => !portHolder(port);

/**
 * A free block of ten ports, starting from one the app's name picks, so two apps rarely start on
 * the same block and one app usually gets the same block run after run.
 */
function pickPorts(slug: string): Ports {
  const hash = [...slug].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 9973, 7);

  for (let attempt = 0; attempt < 50; attempt++) {
    const base = 42_000 + ((hash + attempt) % 600) * 10;
    const ports: Ports = {
      app: base,
      catcher: base + 1,
      saleor: base + 3,
      dashboard: base + 4,
      review: base + 7,
      extra: { store: base + 2 },
    };

    if ([base, base + 1, base + 2, base + 7].every(isFree)) return ports;
  }
  die("No free block of ports between 42000 and 48000.");
}

export function inferVerifyApp(repo: string, appDir: string, overrides: VerifyOverrides = {}) {
  const slug = path.basename(appDir);
  const pkg = readJson<{ name: string }>(path.join(repo, appDir, "package.json"));
  const ports = { ...(currentRunPorts(appDir) ?? pickPorts(slug)), ...overrides.ports };
  const tables = inferTables(repo, appDir, slug);
  const env = inferRequiredEnv(repo, appDir);
  const provider = providerEnv(slug);

  if (!tables.length && !overrides.storage)
    die(
      `${appDir}/src reads no DYNAMODB_*_TABLE_NAME, so the store can't be inferred. Set \`storage\` in ${appDir}/verify/config.mts.`,
    );

  return {
    package: pkg.name,
    appDir,
    ports,
    storage: dynamodbStorage({ port: ports.extra!.store, tables }),
    storagePaths: inferStoragePaths(repo, appDir),
    secrets: () =>
      Object.fromEntries(
        Object.entries(env.secrets).map(([name, format]) => [
          name,
          randomBytes(32).toString(format),
        ]),
      ),
    env: (state) => ({
      ...provider,
      ...Object.fromEntries(Object.keys(env.secrets).map((name) => [name, state.secrets[name]])),
    }),
    deviations: () =>
      env.unset.filter((name) => !(name in provider)).length
        ? [
            `required env the helper doesn't set: ${env.unset
              .filter((name) => !(name in provider))
              .join(
                ", ",
              )}. Put credentials in ~/.config/verify-saleor/${slug}.env, anything else in \`env\` of ${appDir}/verify/config.mts.`,
          ]
        : [],
  } satisfies VerifyAppConfig;
}

/** The inferred config with the app's overrides on top. */
export async function loadVerifyApp(repo: string, appDir: string): Promise<VerifyAppConfig> {
  const overridesFile = path.join(repo, appDir, "verify/config.mts");
  const overrides: VerifyOverrides = fs.existsSync(overridesFile)
    ? ((await import(pathToFileURL(overridesFile).href)) as { default: VerifyOverrides }).default
    : {};
  const inferred = inferVerifyApp(repo, appDir, overrides);
  const { ports: _ports, env, deviations, ...rest } = overrides;

  return {
    ...inferred,
    ...rest,
    env: (state) => ({ ...inferred.env(state), ...env?.(state) }),
    deviations: (state) => [...inferred.deviations(), ...(deviations?.(state) ?? [])],
  };
}
