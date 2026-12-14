/*
 * `verify-saleor-app <app>`: scripts/verify-saleor-app runs cli.mts, which infers the app's config (infer.mts),
 * applies `apps/<app>/verify/config.mts` (`defineVerifyOverrides({...})`) and calls `main()`.
 *
 * Rules: ../verification-rules.md. Runbook: ../SKILL.md.
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs, type ParseArgsConfig } from "node:util";

import {
  cmdDoctor,
  cmdDown,
  cmdEvidence,
  cmdExec,
  cmdGql,
  cmdLogin,
  cmdLogs,
  cmdRecord,
  cmdReinstall,
  cmdReport,
  cmdReview,
  cmdReviewServe,
  cmdScenario,
  cmdSnapshot,
  cmdUp,
  cmdUpgrade,
  cmdView,
} from "./commands.mts";
import {
  app,
  type Command,
  die,
  readJson,
  type RunState,
  setApp,
  type VerifyAppConfig,
} from "./context.mts";
import { allViews } from "./dashboard.mts";
import { reviewMeta } from "./evidence.mts";
import { currentState, resolveTarget } from "./run.mts";
import { appEnv, releaseAliases } from "./serve.mts";

export { type BaseSnippetContext, randomSecret } from "./commands.mts";
export {
  app,
  type Command,
  defineVerifyOverrides,
  die,
  type Identity,
  log,
  readJson,
  type RunState,
  sh,
  type SignIn,
  type StorageHooks,
  type Target,
  type VerifyAppConfig,
  type VerifyOverrides,
  type ViewSpec,
  writeJson,
} from "./context.mts";
export { gqlAs, openBrowser, saleorCloudSignIn } from "./dashboard.mts";
export { capture, poll, redactText, writeTextEvidence } from "./evidence.mts";
export { currentState } from "./run.mts";
export { dynamodbStorage, itemKind } from "./storage-dynamodb.mts";

const BASE_OPTIONS: NonNullable<ParseArgsConfig["options"]> = {
  check: { type: "boolean", default: false },
  from: { type: "string" },
  build: { type: "boolean", default: false },
  target: { type: "string" },
  lifecycle: { type: "boolean", default: false },
  as: { type: "string" },
  vars: { type: "string" },
  headed: { type: "boolean", default: false },
  "allow-source": { type: "boolean", default: false },
  "email-file": { type: "string" },
  remote: { type: "boolean", default: false },
  "password-file": { type: "string" },
  class: { type: "string" },
  reason: { type: "string" },
  evidence: { type: "string", multiple: true },
  entry: { type: "string", multiple: true },
  prefix: { type: "string" },
  grep: { type: "string" },
  name: { type: "string" },
  caption: { type: "string" },
  size: { type: "string", default: "1280x800" },
  theme: { type: "string", default: "light" },
  gif: { type: "boolean", default: false },
  port: { type: "string" },
  wait: { type: "boolean", default: false },
  dir: { type: "string" },
};

const pad = (left: string, right: string) =>
  left.length >= 37 ? `  ${left}\n${" ".repeat(39)}${right}` : `  ${left.padEnd(37)}${right}`;

function usage(storageCommands: Command[], appCommands: Command[]) {
  const { config, name } = app();
  const line = (usageLine: string) => `  ${usageLine}`;

  return [
    `${name} <command>    (app ${config.appDir}, package ${config.package})`,
    "",
    pad("config", "what the helper inferred for this app, and its overrides"),
    pad("login [--check]", "sign in to the Cloud Dashboard once, in the helper's Chrome"),
    pad("login --remote", "on a machine without a display: the same window, streamed to the user"),
    pad(
      "login --email-file <f> --password-file <f>",
      "or fill the Dashboard's sign-in form in headless Chrome from two files",
    ),
    "  up [--from [<ref>]] [--build] [--target local]",
    `${" ".repeat(39)}lock, sweep, ${config.storage.label}, tunnel, app on :${
      config.ports.app
    }, install via Dashboard`,
    `${" ".repeat(39)}--from alone = newest ${config.package}@* tag; aliases: ${Object.keys(
      releaseAliases(),
    ).join(", ")}`,
    pad("upgrade", "serve the checkout on the same store, secrets, tunnel and installation"),
    pad("doctor", "read-only health and deviation report"),
    `  view <${allViews()
      .map(([key]) => key)
      .join("|")}> [--lifecycle] [--as limited]`,
    "  gql <query> [--vars <json>] [--as staff|seed|limited]",
    ...storageCommands.flatMap((command) => command.usage.map(line)),
    pad("snapshot <label>", "key and field names per record kind"),
    "  exec <snippet> [args…] [--as limited] [--headed]",
    "  record <snippet> [args…] [--as limited] [--name <label>] [--caption <text>] [--size 1280x800] [--theme light|dark] [--gif] [--headed]",
    pad(
      "review [--port <port>] [--wait] [--dir <evidence>]",
      "open verify-dashboard's review page over the run's evidence",
    ),
    ...appCommands.flatMap((command) => command.usage.map(line)),
    "  scenario announce <id…> | scenario <id> <passed|failed|blocked> [--class sandbox-live] [--reason …] [--evidence <file>…] [--entry <entry point>…]",
    pad(
      "logs [--grep <text>]",
      `the app log of the process serving :${config.ports.app} now, redacted`,
    ),
    pad("evidence <name> [--entry <ep>]", "record stdin (a command's output) as redacted evidence"),
    pad("reinstall", "uninstall and install again through the Dashboard"),
    pad("report", "scenarios, evidence, staleness, unexercised entry points"),
    pad("down", "remove run objects, processes and worktrees; keep evidence"),
  ].join("\n");
}

/** Prints the resolved config: inferred values, overrides and the live manifest's facts. */
function cmdConfig() {
  const { config, verifyDir, manifest, repo, sharedConfig } = app();
  const overrides = path.join(verifyDir, "config.mts");
  const target = fs.existsSync(sharedConfig) ? resolveTarget() : undefined;
  // Only the keys are shown, so a placeholder run is enough.
  const env = appEnv({
    secrets: {},
    target: target ?? { saleorApiUrl: "<sandbox>" },
  } as unknown as RunState);
  const shown = {
    package: config.package,
    appDir: config.appDir,
    target: target
      ? `${target.kind} ${target.host}`
      : `not configured: ${sharedConfig} is missing (SKILL.md, Configuration)`,
    overrides: fs.existsSync(overrides) ? path.relative(repo, overrides) : "none",
    notes: fs.existsSync(verifyDir)
      ? fs.readdirSync(verifyDir).map((entry) => path.relative(repo, path.join(verifyDir, entry)))
      : [],
    ports: config.ports,
    store: { label: config.storage.label, deviation: config.storage.deviation },
    tables: Object.fromEntries(
      Object.entries(config.storage.env()).filter(([key]) => key.endsWith("_TABLE_NAME")),
    ),
    env: Object.keys(env).sort(),
    storagePaths: config.storagePaths,
    secrets: Object.keys(config.secrets?.() ?? {}),
    deviations: config.deviations?.({} as RunState) ?? [],
    limitedStaff: config.limitedStaff ?? "none",
    commands: Object.keys({ ...config.storage.commands, ...config.commands }),
    manifest: manifest ?? "read by `up`",
  };

  console.log(JSON.stringify(shown, null, 2));
}

/** The current run's manifest facts, so views and the identifier resolve without a new `up`. */
function loadRunManifest() {
  const pointer = path.join(app().runRoot, "current.json");

  if (!fs.existsSync(pointer)) return;
  const stateFile = path.join(
    app().runRoot,
    readJson<{ runId: string }>(pointer).runId,
    "state.json",
  );

  if (fs.existsSync(stateFile)) app().manifest = readJson<RunState>(stateFile).manifest;
}

/** Runs one helper command for the resolved app config. */
export async function main(config: VerifyAppConfig<object>, argv: string[]) {
  setApp(config);
  loadRunManifest();
  const extraCommands: Record<string, Command> = {
    ...config.storage.commands,
    ...config.commands,
  };
  const [command, ...given] = argv;
  // A bare `--from` means the newest release tag.
  const rest = given.flatMap((arg, index) =>
    arg === "--from" && (index === given.length - 1 || given[index + 1].startsWith("--"))
      ? ["--from", "latest"]
      : [arg],
  );
  const parsed = parseArgs({
    args: rest,
    allowPositionals: true,
    options: Object.assign(
      {},
      BASE_OPTIONS,
      ...Object.values(extraCommands).map((extra) => extra.options ?? {}),
    ),
  });
  const values = parsed.values as Record<string, unknown>;
  const { positionals } = parsed;

  switch (command) {
    case "config":
      return cmdConfig();
    case "login":
      return cmdLogin(
        Boolean(values.check),
        values["email-file"] || values["password-file"]
          ? {
              emailFile: String(
                values["email-file"] ?? die("--email-file goes with --password-file."),
              ),
              passwordFile: String(
                values["password-file"] ?? die("--password-file goes with --email-file."),
              ),
            }
          : undefined,
        Boolean(values.remote),
      );
    case "up":
      return cmdUp({
        from: values.from as string | undefined,
        build: Boolean(values.build),
        target: values.target as string | undefined,
      });
    case "upgrade":
      return cmdUpgrade();
    case "doctor":
      return cmdDoctor();
    case "view":
      return cmdView(values, positionals);
    case "gql":
      return cmdGql(values, positionals);
    case "snapshot":
      return cmdSnapshot(positionals);
    case "exec":
      return cmdExec(currentState(), positionals[0], positionals.slice(1), {
        as: values.as === "limited" ? "limited" : "staff",
        headed: Boolean(values.headed),
        allowSource: Boolean(values["allow-source"]),
      });
    case "record":
      return cmdRecord(currentState(), positionals[0], positionals.slice(1), {
        as: values.as === "limited" ? "limited" : "staff",
        headed: Boolean(values.headed),
        allowSource: Boolean(values["allow-source"]),
        name: values.name as string | undefined,
        caption: values.caption as string | undefined,
        size: values.size as string,
        theme: values.theme === "dark" ? "dark" : "light",
        gif: Boolean(values.gif),
        entryPoint: (values.entry as string[] | undefined)?.[0],
      });
    case "review":
      return cmdReview(values);
    case "__review-serve":
      return cmdReviewServe(reviewMeta(currentState()), Number(values.port), false);
    case "scenario":
      return cmdScenario(values, positionals);
    case "reinstall":
      return cmdReinstall();
    case "report":
      return cmdReport();
    case "evidence":
      return cmdEvidence(values, positionals);
    case "logs":
      return cmdLogs(values);
    case "down":
      return cmdDown();
    default:
      if (command && extraCommands[command])
        return extraCommands[command].run({ values, positionals });
      console.log(
        usage(Object.values(config.storage.commands ?? {}), Object.values(config.commands ?? {})),
      );
      if (command && command !== "help") process.exitCode = 1;
  }
}
