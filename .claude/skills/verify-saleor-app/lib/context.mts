/*
 * The resolved app config (inferred by infer.mts, then the app's optional overrides), the resolved
 * paths of the running helper, and small utilities every lib module shares. Nothing here does work
 * at import time: `main()` calls `setApp()` first.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import type { ParseArgsConfig } from "node:util";

import type { BrowserContext, Page } from "@playwright/test";

// ---------------------------------------------------------------------------------------------
// Run state: what `up` writes to <run dir>/state.json and every later command reads.

export type Target = {
  kind: "cloud" | "local";
  saleorApiUrl: string;
  dashboardUrl: string;
  host: string;
};

export type ServedProcess = {
  dir: string;
  ref: string;
  sha: string;
  mode: "dev" | "build";
  agentsMd: string | null;
};

export type ProcessRef = { ref: string; sha: string };

export type Identity = {
  email: string;
  maskedEmail: string;
  name: string;
  userPermissions: string[];
  groups: string[];
  saleorVersion: string;
  isSuperuserLike: boolean;
};

/** What `up` read from the live manifest: the facts the base needs about the app's identity. */
export type ManifestFacts = {
  id: string;
  name: string;
  appUrl: string;
  permissions: string[];
  extensions: { label: string; mount: string; target?: string; url: string }[];
};

export type RunState = {
  runId: string;
  runDir: string;
  worktree: string;
  target: Target;
  startedAt: string;
  /** Per-run secrets from the app's `secrets()` hook; redacted from every artifact. */
  secrets: Record<string, string>;
  served?: ServedProcess;
  history: ServedProcess[];
  tunnel?: { url: string; host: string; ip: string };
  appId?: string;
  appIds: string[];
  identity?: Identity;
  limited?: {
    email: string;
    password: string;
    userId: string;
    groupId: string;
    permissions: string[];
  };
  seedApp?: { id: string; token: string };
  created: { kind: string; id: string; label: string }[];
  worktrees: string[];
  upgrade?: { from: ProcessRef; to: ProcessRef; at: string; findings: string[] };
  review?: { url: string; port: number };
  /** The ports `up` picked; every later command of the run reuses them. */
  ports?: Ports;
  /** The live manifest, read once the app answers. */
  manifest?: ManifestFacts;
};

// ---------------------------------------------------------------------------------------------
// The app config. infer.mts fills it from the app's code; `apps/<app>/verify/config.mts`
// (`defineVerifyOverrides`) overrides keys. SKILL.md "Inferred defaults" names every key.

export type Say = (level: "ok" | "info" | "warn" | "fail", message: string) => void;

/** The app's store: started by `up`, read by `snapshot`, `upgrade` and `doctor` (V7). */
export type StorageHooks = {
  /** Shown in `up`'s usage line and logs, e.g. "DynamoDB Local". */
  label: string;
  /** Ports the store listens on; `up` refuses when another process holds one (V2). */
  ports: number[];
  /** Env the app needs to reach the store, merged into app.env. */
  env: () => Record<string, string>;
  /** Starts the store and records what it created in `state.created`. */
  start: (state: RunState) => Promise<void>;
  /** `doctor` lines for the store's health. */
  doctor: (state: RunState, say: Say) => void;
  /** How the store differs from production, printed by `doctor` as `info` (V4). */
  deviation: string;
  /** Key and field names per record kind, never values (V7). */
  shapes: () => Promise<Record<string, { count: number; fields: string[] }>>;
  /** Commands that read the store (e.g. `dynamo scan`). */
  commands?: Record<string, Command>;
};

export type CommandArgs = {
  values: Record<string, unknown>;
  positionals: string[];
};

export type Command = {
  /** One or more lines for the usage text, without the leading indent. */
  usage: string[];
  /** parseArgs options the command reads, beyond the base's. */
  options?: NonNullable<ParseArgsConfig["options"]>;
  run: (args: CommandArgs) => Promise<void>;
};

/** A sign-in `login` opens after the Dashboard's, in the same window (e.g. Saleor Cloud for OAuth). */
export type SignIn = {
  label: string;
  /** `login --check`'s line for this session. */
  checkLine: (live: boolean) => string;
  /** Whether the session still works. May navigate the page; nobody is typing at that point. */
  isLive: (page: Page) => Promise<boolean>;
  /** The READY line `login` prints when the user has to sign in. */
  ready: string;
  /** Waits for the user's sign-in without touching the page; false on timeout. */
  waitFor: (context: BrowserContext, page: Page) => Promise<boolean>;
};

export type ViewSpec =
  /** A page inside the app's Dashboard iframe. The first one is where the app opens. */
  | {
      kind: "app-page";
      entryPoint: string;
      /** The app's own button or link that opens this page. */
      nav?: RegExp;
      /** The iframe URL once the page is open. */
      url?: RegExp;
      /** The limited staff member must not see `nav` (checked by `view --as limited`). */
      hiddenForLimited?: boolean;
    }
  /** A `HOMEPAGE_WIDGETS` extension: Dashboard home → Widgets. */
  | { kind: "home-widget"; entryPoint: string; path: string }
  /** A `SEARCH_ACTION` extension: ⌘K, then `query`. */
  | { kind: "command-menu"; entryPoint: string; query: string }
  /** A page on the tunnel outside the Dashboard. */
  | { kind: "public"; entryPoint: string; path: string };

export type ProviderHooks = {
  /** Seeds an object the app must not touch, when it manages provider objects by prefix (V17). */
  seedNeighbour?: (state: RunState) => Promise<void>;
  /** After `down`'s cleanup: a reason when the neighbour did not survive, or undefined. */
  checkNeighbour?: (state: RunState) => Promise<string | undefined>;
  /**
   * Removes the provider objects the run left (e.g. webhook subscriptions on the run's tunnel).
   * `down` and a reclaimed dead lock run it first, while the run's state still has its secrets.
   */
  cleanup?: (state: RunState) => Promise<void>;
};

export type Ports = {
  app: number;
  catcher: number;
  saleor: number;
  dashboard: number;
  /** The review page's server. Default: `app` + 7. */
  review?: number;
  /** App-specific ports `up` must also find free. */
  extra?: Record<string, number>;
};

export type VerifyAppConfig<Extras extends object = object> = {
  /** The package name; release tags are `<package>@*`. The lock is per Saleor host and package (V3). */
  package: string;
  /** The app directory, e.g. "apps/stripe". */
  appDir: string;
  /** The manifest's app identifier, for the installation sweep (V21). Default: the live manifest's `id`. */
  identifier?: string;
  /** The app name, as the Dashboard lists it. Default: the live manifest's `name`. */
  appName?: string;
  /** A free block picked by `up`; set one only when an outside allowlist fixes a port. */
  ports: Ports;
  storage: StorageHooks;
  /** Paths whose change requires the upgrade check (V7). */
  storagePaths: string[];
  /** Views beyond the ones the live manifest gives (the app page and every home widget). */
  views?: Record<string, ViewSpec>;
  /** Entry points beyond the views and `dashboard-install`; `report` lists unexercised ones. */
  entryPoints?: string[];
  /** Entry points the helper never exercises, and why. */
  notExercised?: Record<string, string>;
  /** `--from <alias>`: extra `git tag` arguments picking the newest matching release. */
  releaseAliases?: Record<string, string[]>;
  /** App env beyond the base's (tunnel URLs, ALLOWED_DOMAIN_PATTERN, PORT, the store's). */
  env?: (state: RunState) => Record<string, string>;
  /** Per-run secrets, generated once by `up` and kept for the whole run. */
  secrets?: () => Record<string, string>;
  /** Redaction patterns beyond JWTs, bearer tokens and PEM keys. */
  redactPatterns?: RegExp[];
  /** Files in the run directory `down` deletes, beyond app.env. */
  runFiles?: string[];
  /** A limited staff member and group, when the app behaves differently by permission (V9). */
  limitedStaff?: { permissions: string[] };
  /** Sign-ins `login` opens after the Dashboard's. */
  signIns?: SignIn[];
  /** The deploy step `upgrade` replays. Default: `pnpm run deploy` when the app has that script. */
  deploy?: { none: string } | { run: (state: RunState) => Promise<void> };
  /** Extra `doctor` checks. */
  doctor?: (state: RunState, say: Say) => Promise<void> | void;
  /** Extra deviations from production, printed by `doctor` as `info` (V4). */
  deviations?: (state: RunState) => string[];
  /** How production builds the app, for `doctor`. Default: "a Vercel build". */
  productionBuild?: string;
  provider?: ProviderHooks;
  /** Env names the app's provider features need in `~/.config/verify-saleor/<app>.env` (V17). */
  providerCredentials?: string[];
  /** App commands, listed after `exec` in the usage text. */
  commands?: Record<string, Command>;
  /** Extra fields every `exec` snippet gets. */
  snippetExtras?: (state: RunState, page: Page) => Extras;
  /** Paths a local run can't prove, beyond the base's Cloud-only list (V1). */
  blockedOnLocal?: string[];
};

/** What `apps/<app>/verify/config.mts` default-exports: only the keys that differ from the inferred ones. */
export type VerifyOverrides<Extras extends object = object> = Partial<
  Omit<VerifyAppConfig<Extras>, "package" | "appDir" | "ports">
> & { ports?: Partial<Ports> };

export function defineVerifyOverrides<Extras extends object>(
  overrides: VerifyOverrides<Extras>,
): VerifyOverrides<Extras> {
  return overrides;
}

// ---------------------------------------------------------------------------------------------
// The running helper: the config plus resolved paths.

export type ResolvedApp = {
  config: VerifyAppConfig<object>;
  /** The app's short name, its directory's basename, e.g. "square". */
  slug: string;
  /** The command as the user types it, e.g. "verify-saleor-app square". */
  name: string;
  /** Prefix of the helper's process and container names, e.g. "verify-square". */
  prefix: string;
  /** `apps/<app>/verify`: the app's notes, features, snippets and overrides. May not exist. */
  verifyDir: string;
  repo: string;
  sharedConfig: string;
  cacheDir: string;
  profileDir: string;
  sessionCookies: string;
  lockDir: string;
  runRoot: string;
  appRequire: NodeJS.Require;
  /** The live manifest's facts, from the current run once `up` has read them. */
  manifest?: ManifestFacts;
};

let current: ResolvedApp | undefined;

/** The checkout this helper runs from. */
export function repoRoot() {
  return execFileSync("git", ["-C", import.meta.dirname, "rev-parse", "--show-toplevel"], {
    encoding: "utf8",
  }).trim();
}

/** Where a run of the app in `appDir` keeps its state and evidence. */
export const runRootFor = (appDir: string) =>
  path.join("/tmp/verify-saleor-app", path.basename(appDir));

export function setApp(config: VerifyAppConfig<object>) {
  const repo = repoRoot();
  const home = os.homedir();
  const slug = path.basename(config.appDir);
  // One browser profile and one sign-in for every app; runs and processes stay per app.
  const cacheDir = path.join(home, ".cache/verify-saleor");

  current = {
    config,
    slug,
    name: `verify-saleor-app ${slug}`,
    prefix: `verify-${slug}`,
    verifyDir: path.join(repo, config.appDir, "verify"),
    repo,
    sharedConfig: path.join(home, ".config/verify-saleor/config.json"),
    cacheDir,
    profileDir: path.join(cacheDir, "chrome-profile"),
    sessionCookies: path.join(cacheDir, "session-cookies.json"),
    lockDir: path.join(cacheDir, "locks"),
    runRoot: runRootFor(config.appDir),
    appRequire: createRequire(path.join(repo, config.appDir, "package.json")),
  };

  return current;
}

/** Records the live manifest's facts for this command and every later one of the run. */
export function setManifest(state: RunState, manifest: ManifestFacts) {
  state.manifest = manifest;
  app().manifest = manifest;
}

function manifestFact<K extends "id" | "name">(key: K): string {
  const value = app().manifest?.[key];

  if (!value) die(`The app's manifest has not been read yet. Run \`${app().name} up\` first.`);

  return value;
}

/** The app identifier: the override, else the live manifest's. */
export const appIdentifier = () => app().config.identifier ?? manifestFact("id");

/** The app name the Dashboard lists: the override, else the live manifest's. */
export const appName = () => app().config.appName ?? manifestFact("name");

export function app(): ResolvedApp {
  if (!current) throw new Error("setApp() has not run; start the helper through main().");

  return current;
}

export const processName = (runId: string, piece: string) => `${app().prefix}-${runId}-${piece}`;

/** The served checkout's app directory. */
export const appPath = (served: { dir: string } | undefined, ...rest: string[]) =>
  path.join(served?.dir ?? app().repo, app().config.appDir, ...rest);

// ---------------------------------------------------------------------------------------------
// Utilities.

export function die(message: string, code = 1): never {
  console.error(`${current?.name ?? "verify-saleor-app"}: ${message}`);
  process.exit(code);
}

export function log(message: string) {
  console.log(
    `[${current?.name ?? "verify-saleor-app"} ${new Date()
      .toISOString()
      .slice(11, 19)}] ${message}`,
  );
}

export function sh(
  cmd: string,
  args: string[],
  options: { cwd?: string; allowFail?: boolean; input?: string } = {},
) {
  const result = spawnSync(cmd, args, {
    cwd: options.cwd,
    encoding: "utf8",
    input: options.input,
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.status !== 0 && !options.allowFail) {
    die(
      `${cmd} ${args.join(" ")} failed (${result.status}):\n${(
        result.stderr ||
        result.stdout ||
        ""
      ).slice(-2000)}`,
    );
  }

  return {
    ok: result.status === 0,
    out: (result.stdout ?? "").trim(),
    err: (result.stderr ?? "").trim(),
  };
}

export const git = (args: string[], cwd = app().repo) => sh("git", ["-C", cwd, ...args]).out;

export function readJson<T>(file: string, fallback?: T): T {
  if (!fs.existsSync(file)) {
    if (fallback !== undefined) return fallback;
    die(`${file} is missing.`);
  }

  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export function writeJson(file: string, value: unknown, mode?: number) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`, mode ? { mode } : undefined);
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Saleor apps here don't depend on Playwright; borrow the one the monorepo's browser suites install. */
export function playwright() {
  for (const owner of ["apps/stripe", "apps/payment-apps-testclient"]) {
    try {
      return createRequire(path.join(app().repo, owner, "package.json"))(
        "@playwright/test",
      ) as typeof import("@playwright/test");
    } catch {
      // try the next one
    }
  }
  die("Playwright is not installed in this checkout. Run `pnpm install` at the repo root.");
}
