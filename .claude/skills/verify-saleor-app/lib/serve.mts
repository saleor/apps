/*
 * Serving the app: the helper's processes, the quick tunnel pinned to its 1.1.1.1 address, ports, release
 * worktrees for `--from`, `next dev` or `next build && next start` (V4, V5).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  app,
  appPath,
  die,
  escapeRegex,
  git,
  log,
  type ManifestFacts,
  processName,
  readJson,
  type RunState,
  type ServedProcess,
  setManifest,
  sh,
  writeJson,
} from "./context.mts";
import { poll } from "./evidence.mts";
import { saveState } from "./run.mts";

// ---------------------------------------------------------------------------------------------
// Processes: each runs detached in its own process group under a name unique to this helper
// (`<prefix>-<run>-<piece>`), with its pid and log in ~/.cache/verify-saleor/processes, so `up`
// finds and stops its own stale runs and leaves everything else alone (V2).

const PROCESS_DIR = path.join(os.homedir(), ".cache", "verify-saleor", "processes");

type ManagedProcess = {
  name: string;
  pid: number;
  command: string;
  cwd: string;
  logPath: string;
  /** When the helper spawned it (ms); tells a reused pid from ours. Missing in older records. */
  startedAt?: number;
};

/** Logs of processes that are gone stay this long, for debugging a failed run. */
const LOG_RETENTION_MS = 7 * 24 * 60 * 60_000;

const processFile = (name: string) => path.join(PROCESS_DIR, `${name}.json`);
const processLog = (name: string) => path.join(PROCESS_DIR, `${name}.log`);

/** Whether `pid` runs. A zombie (exited, not yet reaped by its parent) doesn't: it never dies on a signal. */
function isAlive(pid: number) {
  try {
    process.kill(pid, 0);
  } catch {
    return false;
  }

  return !sh("ps", ["-o", "stat=", "-p", String(pid)], { allowFail: true }).out.startsWith("Z");
}

/** When the process with `pid` started (ms), from `ps`, which macOS and Linux both have. */
function processStart(pid: number) {
  const started = Date.parse(
    sh("ps", ["-o", "lstart=", "-p", String(pid)], { allowFail: true }).out,
  );

  return Number.isNaN(started) ? undefined : started;
}

/**
 * Whether the record's process still runs: its pid is alive and started when the helper spawned
 * it. A pid the system reused for something else, or a record without a start time, isn't ours.
 */
function isOurs(entry: ManagedProcess) {
  if (!entry.startedAt || !isAlive(entry.pid)) return false;
  const started = processStart(entry.pid);

  // `ps` reports whole seconds.
  return started !== undefined && Math.abs(started - entry.startedAt) < 5_000;
}

const records = () =>
  fs.existsSync(PROCESS_DIR)
    ? fs
        .readdirSync(PROCESS_DIR)
        .filter((file) => file.endsWith(".json"))
        .map((file) => readJson<ManagedProcess>(path.join(PROCESS_DIR, file)))
    : [];

/** This machine's helper processes that are still running. */
export function processList(): ManagedProcess[] {
  return records().filter(isOurs);
}

/** Drops records of processes that are gone (or whose pid was reused) and week-old logs. */
export function pruneProcessRecords() {
  const live = new Set<string>();

  for (const entry of records()) {
    if (isOurs(entry)) live.add(entry.name);
    else fs.rmSync(processFile(entry.name), { force: true });
  }
  for (const file of fs.existsSync(PROCESS_DIR) ? fs.readdirSync(PROCESS_DIR) : []) {
    const full = path.join(PROCESS_DIR, file);

    if (
      file.endsWith(".log") &&
      !live.has(file.slice(0, -".log".length)) &&
      Date.now() - fs.statSync(full).mtimeMs > LOG_RETENTION_MS
    )
      fs.rmSync(full, { force: true });
  }
}

export const isRunning = (name: string) => processList().some((entry) => entry.name === name);

export function stopProcess(name: string) {
  const file = processFile(name);

  if (!fs.existsSync(file)) return;
  const entry = readJson<ManagedProcess>(file);
  const { pid } = entry;

  // Never signal a process group the helper didn't start.
  if (!isOurs(entry)) {
    fs.rmSync(file, { force: true });

    return;
  }
  for (const signal of ["SIGTERM", "SIGKILL"] as const) {
    if (!isAlive(pid)) break;
    try {
      process.kill(-pid, signal);
    } catch {
      // already gone
    }
    const deadline = Date.now() + 10_000;

    while (isAlive(pid) && Date.now() < deadline) sh("sleep", ["0.2"]);
  }
  fs.rmSync(file, { force: true });
}

export function runProcess(name: string, command: string, cwd: string) {
  stopProcess(name);
  fs.mkdirSync(PROCESS_DIR, { recursive: true });
  const logPath = processLog(name);
  const out = fs.openSync(logPath, "w");
  const child = spawn("bash", ["-c", command], {
    cwd,
    detached: true,
    stdio: ["ignore", out, out],
  });

  fs.closeSync(out);
  if (!child.pid) die(`${name} did not start: ${command}`);
  child.unref();
  writeJson(processFile(name), {
    name,
    pid: child.pid,
    command,
    cwd,
    logPath,
    startedAt: Date.now(),
  } satisfies ManagedProcess);
}

export function processLogs(name: string, tail = 200) {
  const file = processLog(name);

  if (!fs.existsSync(file)) return "";

  return fs.readFileSync(file, "utf8").split("\n").slice(-tail).join("\n");
}

/** Stops this helper's processes from earlier runs (V2). */
export function stopStaleProcesses() {
  pruneProcessRecords();
  for (const entry of processList()) {
    if (entry.name.startsWith(`${app().prefix}-`)) {
      log(`stopping stale ${entry.name}`);
      stopProcess(entry.name);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Ports (V2): refuse when a process this helper didn't start holds one.

/**
 * The process listening on `port`. Linux reads `ss`, because lsof misses Node's dual-stack (`*:port`)
 * listener there; macOS reads lsof.
 */
export function portHolder(port: number) {
  if (process.platform === "linux") {
    const line = sh("ss", ["-ltnpH", `sport = :${port}`], { allowFail: true }).out;
    const match = line.match(/\("([^"]*)",pid=(\d+)/);

    if (!line) return undefined;

    // ss hides the pid of another user's process; the port is still held.
    return match
      ? { pid: Number(match[2]), command: match[1] }
      : { pid: 0, command: "another user's process" };
  }
  const result = sh("lsof", ["-nP", `-iTCP:${port}`, "-sTCP:LISTEN", "-Fpc"], { allowFail: true });

  if (!result.out) return undefined;
  const pid = Number(result.out.match(/p(\d+)/)?.[1]);
  const command = result.out.match(/c(.+)/)?.[1] ?? "?";

  return { pid, command };
}

/** Whether `pid` runs in the process group led by `leader` (`bash -c` → `next` → its server). */
function isProcessGroupOf(leader: number, pid: number) {
  return (
    sh("ps", ["-o", "pgid=", "-p", String(pid)], { allowFail: true }).out.trim() === String(leader)
  );
}

/** The working directory of the process listening on the app port (V5: which code answers). */
export function servingDir() {
  const holder = portHolder(app().config.ports.app);

  if (!holder) return undefined;
  if (process.platform === "linux") {
    try {
      return fs.realpathSync(`/proc/${holder.pid}/cwd`);
    } catch {
      return undefined;
    }
  }
  const cwd = sh("lsof", ["-p", String(holder.pid), "-a", "-d", "cwd", "-Fn"], { allowFail: true })
    .out.split("\n")
    .find((line) => line.startsWith("n"));

  return cwd ? fs.realpathSync(cwd.slice(1)) : undefined;
}

export function requireFreePorts(ports: number[]) {
  for (const port of ports) {
    const holder = portHolder(port);

    if (holder) {
      const ours = processList().find(
        (p) => p.name.startsWith(`${app().prefix}-`) && isProcessGroupOf(p.pid, holder.pid),
      );

      if (ours) {
        log(`stopping ${ours.name}, a stale ${app().name} process on port ${port}`);
        stopProcess(ours.name);
        continue;
      }
      die(
        `Port ${port} is held by ${holder.command} (pid ${holder.pid}), which ${
          app().name
        } did not start. Ask the user before stopping it.`,
      );
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Quick tunnels. macOS caches a lookup made before the hostname exists, so every tunnel is
// resolved through 1.1.1.1 and pinned in curl and Chromium.

export function resolveAt1111(host: string) {
  return sh("dig", ["+short", "@1.1.1.1", host, "A"], { allowFail: true })
    .out.split("\n")
    .find((line) => /^\d+\.\d+\.\d+\.\d+$/.test(line));
}

/** Starts a quick tunnel to a local URL and waits for its public DNS record. */
export async function quickTunnel(name: string, localUrl: string, label: string) {
  runProcess(name, `exec cloudflared tunnel --no-autoupdate --url ${localUrl}`, app().repo);
  const url = await poll(
    `the ${label} URL`,
    () => processLogs(name).match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0],
    { timeoutMs: 60_000, intervalMs: 1_000 },
  );
  const host = new URL(url).host;
  const ip = await poll(`DNS for ${host} at 1.1.1.1`, () => resolveAt1111(host), {
    timeoutMs: 90_000,
  });

  return { url, host, ip };
}

export async function startTunnel(state: RunState) {
  state.tunnel = await quickTunnel(
    processName(state.runId, "tunnel"),
    `http://localhost:${app().config.ports.app}`,
    "quick-tunnel",
  );
  saveState(state);
  log(`tunnel ${state.tunnel.url} (pinned to ${state.tunnel.ip})`);
}

/** curl through the tunnel with the pinned address and no cookies (V5). */
export function tunnelCurl(state: RunState, urlPath: string) {
  if (!state.tunnel) die("No tunnel in this run.");
  const result = sh(
    "curl",
    [
      "-sS",
      "--max-time",
      "20",
      "--resolve",
      `${state.tunnel.host}:443:${state.tunnel.ip}`,
      "-w",
      "\n%{http_code} %{content_type}",
      `${state.tunnel.url}${urlPath}`,
    ],
    { allowFail: true },
  );
  const lines = result.out.split("\n");
  const [status, contentType] = (lines.pop() ?? "").split(" ");

  return { status: Number(status), contentType: contentType ?? "", body: lines.join("\n") };
}

const tunnelLiveness = new Map<string, boolean>();

/**
 * A quick tunnel other than this run's that no longer answers: no DNS record at 1.1.1.1, or
 * Cloudflare's 530 (tunnel gone). Live tunnels may be another session's work and stay.
 */
export function isDeadTunnel(state: RunState, url: string | null) {
  if (!url) return false;
  let host = "";

  try {
    host = new URL(url).host;
  } catch {
    return false;
  }
  if (!host.endsWith(".trycloudflare.com") || host === state.tunnel?.host) return false;
  if (!tunnelLiveness.has(host)) {
    const ip = resolveAt1111(host);
    const status = ip
      ? sh(
          "curl",
          [
            "-s",
            "-o",
            "/dev/null",
            "-w",
            "%{http_code}",
            "--max-time",
            "10",
            "--resolve",
            `${host}:443:${ip}`,
            `https://${host}/`,
          ],
          { allowFail: true },
        ).out
      : "";

    tunnelLiveness.set(host, Boolean(ip) && status !== "530" && status !== "000");
  }

  return !tunnelLiveness.get(host);
}

// ---------------------------------------------------------------------------------------------
// Releases (V7): `--from` serves a tag from a git worktree under the run directory.

let tagsFetched = false;

/** Fetches release tags once per command, so `--from` never picks an older release than origin has. */
function fetchTags() {
  if (tagsFetched) return;
  tagsFetched = true;
  const fetched = sh("git", ["-C", app().repo, "fetch", "--tags", "--quiet", "origin"], {
    allowFail: true,
  });

  if (!fetched.ok)
    log(
      `WARNING: could not fetch tags from origin (${
        fetched.err.split("\n")[0]
      }); local tags may be older than the newest release`,
    );
}

export function newestTag(extra: string[] = []) {
  const pkg = app().config.package;

  fetchTags();
  const tag = git(["tag", "-l", `${pkg}@*`, "--sort=-v:refname", ...extra]).split("\n")[0];

  if (!tag) die(`No ${pkg}@* tag matches. Run \`git fetch --tags\`.`);

  return tag;
}

export function releaseAliases(): Record<string, () => string> {
  return {
    latest: () => newestTag(),
    ...Object.fromEntries(
      Object.entries(app().config.releaseAliases ?? {}).map(([alias, args]) => [
        alias,
        () => newestTag(args),
      ]),
    ),
  };
}

export function ensureCheckout(state: RunState, ref: string | undefined): ServedProcess {
  if (!ref) {
    return {
      dir: app().repo,
      ref: "checkout",
      sha: git(["rev-parse", "HEAD"]),
      mode: "dev",
      agentsMd: null,
    };
  }
  const resolved = releaseAliases()[ref]?.() ?? ref;
  const sha = git(["rev-parse", `${resolved}^{commit}`]);
  const dir = path.join(state.runDir, "worktrees", resolved.replace(/[^a-z0-9.@-]+/gi, "_"));

  if (!fs.existsSync(dir)) {
    log(`creating a worktree for ${resolved} (${sha.slice(0, 7)})`);
    git(["worktree", "add", "--detach", dir, sha]);
    state.worktrees.push(dir);
    saveState(state);
  }
  if (!fs.existsSync(path.join(dir, app().config.appDir, "node_modules/.bin/next"))) {
    log(`installing dependencies in ${dir} (pnpm, offline-first)`);
    sh(
      "pnpm",
      [
        "install",
        "--frozen-lockfile",
        "--prefer-offline",
        "--filter",
        `${app().config.package}...`,
      ],
      { cwd: dir },
    );
  }

  return { dir, ref: resolved, sha, mode: "dev", agentsMd: null };
}

// ---------------------------------------------------------------------------------------------
// The app process (V4).

export const appEnvFile = (state: RunState) => path.join(state.runDir, "app.env");

/** Everything the app process gets; `tunnelUrl` stands in before the run has a tunnel. */
export function appEnv(state: RunState, tunnelUrl = state.tunnel?.url ?? "<tunnel>") {
  const { config } = app();

  return {
    ...config.storage.env(),
    APP_API_BASE_URL: tunnelUrl,
    APP_IFRAME_BASE_URL: tunnelUrl,
    ALLOWED_DOMAIN_PATTERN: escapeRegex(state.target.saleorApiUrl),
    APP_LOG_LEVEL: "info",
    NEXT_TELEMETRY_DISABLED: "1",
    PORT: String(config.ports.app),
    ...config.env?.(state),
  } as Record<string, string>;
}

export function writeAppEnv(state: RunState) {
  if (!state.tunnel) die("No tunnel in this run.");
  const values = appEnv(state);
  const body = Object.entries(values)
    .map(([key, value]) => `${key}='${value.replaceAll("'", `'"'"'`)}'`)
    .join("\n");

  fs.writeFileSync(appEnvFile(state), `${body}\n`, { mode: 0o600 });
}

export async function startApp(state: RunState, served: ServedProcess, build: boolean) {
  const port = app().config.ports.app;
  const appDir = appPath(served);

  if (fs.existsSync(path.join(appDir, ".env.local"))) {
    log(
      `WARNING: ${appDir}/.env.local exists; Next.js loads every variable the run does not set from it.`,
    );
  }
  const agentsMd = path.join(appDir, "AGENTS.md");

  // `next dev` creates or appends to AGENTS.md; `stopApp` and `down` restore it.
  served.agentsMd = fs.existsSync(agentsMd) ? fs.readFileSync(agentsMd, "utf8") : null;
  served.mode = build ? "build" : "dev";
  writeAppEnv(state);
  const next = "./node_modules/.bin/next";
  const run = build
    ? `${next} build && exec ${next} start --port ${port}`
    : `exec ${next} dev --port ${port}`;

  runProcess(
    processName(state.runId, "app"),
    `set -a; . '${appEnvFile(state)}'; set +a; cd '${appDir}' && ${run}`,
    served.dir,
  );
  state.served = served;
  state.history.push(served);
  saveState(state);
  log(
    `serving ${served.ref} (${served.sha.slice(0, 7)}) with next ${
      build ? "start" : "dev"
    } on ${port}`,
  );
  const version = readJson<{ version: string }>(path.join(appDir, "package.json")).version;
  const expectedDir = fs.realpathSync(appDir);

  const manifest = await poll(
    `the manifest through the tunnel to report ${version}, served from ${appDir}`,
    () => {
      if (servingDir() !== expectedDir) return undefined;
      const response = tunnelCurl(state, "/api/manifest");

      if (response.status !== 200 || !response.contentType.includes("json")) return undefined;
      const body = JSON.parse(response.body) as ManifestFacts & { version: string };

      return body.version === version ? body : undefined;
    },
    { timeoutMs: build ? 600_000 : 240_000, intervalMs: 3_000 },
  );

  setManifest(state, {
    id: manifest.id,
    name: manifest.name,
    appUrl: manifest.appUrl,
    permissions: manifest.permissions ?? [],
    extensions: (manifest.extensions ?? []).map(({ label, mount, target, url }) => ({
      label,
      mount,
      target,
      url,
    })),
  });
  saveState(state);
  log(
    `manifest: ${manifest.id} "${manifest.name}", ${state.manifest!.extensions.length} extensions`,
  );
}

export async function stopApp(state: RunState) {
  const port = app().config.ports.app;

  stopProcess(processName(state.runId, "app"));
  await poll(`port ${port} to be free`, () => !portHolder(port), {
    timeoutMs: 60_000,
    intervalMs: 500,
  });
  restoreAgentsMd(state.served);
}

export function restoreAgentsMd(served: ServedProcess | undefined) {
  if (!served) return;
  const file = appPath(served, "AGENTS.md");

  if (served.agentsMd === null) fs.rmSync(file, { force: true });
  else fs.writeFileSync(file, served.agentsMd);
}

/**
 * `upgrade`'s deploy step, as production runs it for the new code: the app's own, or the checkout's
 * `pnpm run deploy` against the run's APL (V7).
 */
export async function runDeployStep(state: RunState, checkout: ServedProcess) {
  const { deploy } = app().config;

  if (deploy && "none" in deploy) return log(`deploy step: ${deploy.none}`);
  if (deploy) return deploy.run(state);
  const appDir = appPath(checkout);
  const scripts =
    readJson<{ scripts?: Record<string, string> }>(path.join(appDir, "package.json")).scripts ?? {};

  if (!scripts.deploy) return log("deploy step: the app has no deploy script; nothing to migrate");
  log(`deploy step: pnpm run deploy (${scripts.deploy}) against the run's APL`);
  sh("bash", ["-c", `set -a; . '${appEnvFile(state)}'; set +a; pnpm run deploy`], {
    cwd: appDir,
  });
}
