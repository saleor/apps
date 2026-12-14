/*
 * Targets (V1), run state, the sandbox lock (V3) and the stale-run sweep (V21).
 */
import fs from "node:fs";
import path from "node:path";

import {
  app,
  die,
  log,
  processName,
  readJson,
  type RunState,
  sh,
  type Target,
  writeJson,
} from "./context.mts";
import { gqlAs } from "./dashboard.mts";
import { isRunning, restoreAgentsMd, stopProcess } from "./serve.mts";

const HEARTBEAT_TTL_MS = 45 * 60_000;

type SharedConfig = {
  target: "cloud" | "local";
  cloud?: { saleorApiUrl: string; dashboardUrl: string; cloudLogin?: "password" | string };
  local?: { saleorVersion?: string };
};

export function resolveTarget(override?: string): Target {
  const { sharedConfig, config } = app();

  if (!fs.existsSync(sharedConfig)) {
    die(
      `${sharedConfig} is missing. Ask the user for the Cloud sandbox's GraphQL URL, then write:\n` +
        JSON.stringify(
          {
            target: "cloud",
            cloud: {
              saleorApiUrl: "https://<env>.saleor.cloud/graphql/",
              dashboardUrl: "https://<env>.saleor.cloud/dashboard/",
              cloudLogin: "password",
            },
            local: { saleorVersion: "3.23" },
          },
          null,
          2,
        ),
    );
  }
  const shared = readJson<SharedConfig>(sharedConfig);
  const kind = (override ?? shared.target) as Target["kind"];

  if (kind === "local") {
    return {
      kind,
      saleorApiUrl: `http://localhost:${config.ports.saleor}/graphql/`,
      dashboardUrl: `http://localhost:${config.ports.dashboard}/dashboard/`,
      host: `localhost:${config.ports.saleor}`,
    };
  }
  if (!shared.cloud?.saleorApiUrl) die(`${sharedConfig} has no cloud.saleorApiUrl.`);

  return {
    kind: "cloud",
    saleorApiUrl: shared.cloud.saleorApiUrl,
    dashboardUrl:
      shared.cloud.dashboardUrl ?? shared.cloud.saleorApiUrl.replace(/graphql\/$/, "dashboard/"),
    host: new URL(shared.cloud.saleorApiUrl).host,
  };
}

// ---------------------------------------------------------------------------------------------
// The lock: one run per Saleor host and app, across worktrees and agents (V3).

export type Lock = {
  runDir: string;
  runId: string;
  pid: number;
  worktree: string;
  heartbeat: string;
};

export function lockFile(target: Target) {
  return path.join(app().lockDir, `${target.host}--${app().config.package}.json`);
}

export function readLock(target: Target): Lock | undefined {
  const file = lockFile(target);

  return fs.existsSync(file) ? readJson<Lock>(file) : undefined;
}

export function lockIsLive(lock: Lock) {
  const fresh = Date.now() - Date.parse(lock.heartbeat) < HEARTBEAT_TTL_MS;

  return fresh || isRunning(processName(lock.runId, "app"));
}

export function heartbeat(state: RunState) {
  writeJson(lockFile(state.target), {
    runDir: state.runDir,
    runId: state.runId,
    pid: process.pid,
    worktree: state.worktree,
    heartbeat: new Date().toISOString(),
  } satisfies Lock);
}

function currentTargetKind(): string | undefined {
  const pointer = path.join(app().runRoot, "current.json");

  return fs.existsSync(pointer) ? readJson<{ target?: string }>(pointer).target : undefined;
}

/** The run this worktree holds; every command but `login` and `up` starts here. */
export function currentState(targetOverride?: string): RunState {
  const target = resolveTarget(targetOverride ?? currentTargetKind());
  const lock = readLock(target);

  if (!lock) die(`No run holds ${target.host}. Start one with \`${app().name} up\`.`);
  if (lock.worktree !== app().repo)
    die(`The run on ${target.host} belongs to ${lock.worktree} (run ${lock.runId}).`);
  const state = readJson<RunState>(path.join(lock.runDir, "state.json"));

  heartbeat(state);

  return state;
}

export function saveState(state: RunState) {
  writeJson(path.join(state.runDir, "state.json"), state, 0o600);
}

export function writeCurrentPointer(state: RunState) {
  writeJson(path.join(app().runRoot, "current.json"), {
    runId: state.runId,
    target: state.target.kind,
  });
}

export function clearRun(state: RunState) {
  fs.rmSync(lockFile(state.target), { force: true });
  fs.rmSync(path.join(app().runRoot, "current.json"), { force: true });
}

export function newRunId() {
  return new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "").replace("T", "-");
}

// ---------------------------------------------------------------------------------------------
// The sweep: what `down` and a reclaimed dead lock remove (V21). Evidence stays.

const DELETIONS: Record<string, string> = {
  staff: `mutation($id:ID!){staffDelete(id:$id){errors{field code message}}}`,
  permissionGroup: `mutation($id:ID!){permissionGroupDelete(id:$id){errors{field code message}}}`,
  app: `mutation($id:ID!){appDelete(id:$id){errors{field code message}}}`,
};

export async function sweepRun(runDir: string) {
  const file = path.join(runDir, "state.json");

  if (!fs.existsSync(file)) return;
  // A state.json from an older helper keeps its secrets under `keys`.
  const state = readJson<RunState & { keys?: Record<string, string> }>(file);

  state.secrets ??= state.keys ?? {};

  // Provider objects first: the cleanup may need the run's tunnel URL and secrets.
  await app()
    .config.provider?.cleanup?.(state)
    .catch((error) => log(`provider cleanup incomplete: ${String(error)}`));

  // Saleor objects the run created, newest first: staff, groups, apps, then the installation.
  for (const object of [...state.created].reverse()) {
    if (DELETIONS[object.kind]) {
      await gqlAs(state, "staff", DELETIONS[object.kind], { id: object.id })
        .then(() => log(`deleted ${object.kind} ${object.label}`))
        .catch((error) => log(`could not delete ${object.kind} ${object.label}: ${String(error)}`));
    }
  }
  for (const appId of state.appIds) {
    await gqlAs(state, "staff", DELETIONS.app, { id: appId })
      .then(() => log(`deleted installation ${appId}`))
      .catch(() => undefined);
  }
  for (const piece of ["app", "tunnel", "catcher", "review"])
    stopProcess(processName(state.runId, piece));
  for (const served of state.history) restoreAgentsMd(served);
  for (const object of state.created) {
    if (object.kind === "container") sh("docker", ["rm", "-f", object.id], { allowFail: true });
    if (object.kind === "compose")
      sh("docker", ["compose", "-p", object.id, "down", "--volumes"], { allowFail: true });
  }
  for (const dir of state.worktrees) {
    sh("git", ["-C", app().repo, "worktree", "remove", "--force", dir], { allowFail: true });
  }
  // Secrets and checkouts go; evidence, reports and scenarios stay.
  const masked = Object.fromEntries(Object.keys(state.secrets).map((key) => [key, "•••"]));

  writeJson(
    file,
    {
      ...state,
      secrets: masked,
      ...(state.keys ? { keys: masked } : {}),
      limited: state.limited && { ...state.limited, password: "•••" },
      seedApp: state.seedApp && { ...state.seedApp, token: "•••" },
    },
    0o600,
  );
  for (const name of ["app.env", ...(app().config.runFiles ?? [])])
    fs.rmSync(path.join(state.runDir, name), { force: true });
  fs.rmSync(path.join(state.runDir, "worktrees"), { recursive: true, force: true });
  // Items `dynamo delete` removed hold app tokens and config as stored.
  fs.rmSync(path.join(state.runDir, "store-removed"), { recursive: true, force: true });
}
