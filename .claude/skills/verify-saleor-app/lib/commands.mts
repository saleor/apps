/*
 * The standard commands `verify-saleor-app <app>` has: login, up, upgrade, doctor, view, gql, snapshot,
 * exec, scenario, logs, evidence, reinstall, report, down.
 */
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import type { Frame, Page } from "@playwright/test";
import {
  CURSOR_INIT_SCRIPT,
  type FlowRecordingControls,
  recordPageFlow,
  type ReviewRunMeta,
  routeFromUrl,
  startReviewServer,
  writeReviewHtml,
} from "@saleor/verify-kit";

import {
  app,
  appIdentifier,
  appPath,
  die,
  escapeRegex,
  git,
  log,
  processName,
  readJson,
  type RunState,
  type Say,
  sh,
} from "./context.mts";
import {
  allViews,
  captureView,
  extensionEntryPoints,
  checkSignIn,
  createLimitedStaff,
  type CredentialFiles,
  gqlAs,
  type GqlAs,
  installThroughDashboard,
  listApps,
  openApp,
  openBrowser,
  openSession,
  recordIdentity,
  showView,
  signIn,
  sweepInstallations,
  uninstallThroughDashboard,
} from "./dashboard.mts";
import { startRemoteDisplay } from "./remote-display.mts";
import {
  baseName,
  capture,
  type CaptureMeta,
  type EvidenceEntry,
  evidenceDir,
  evidenceFields,
  evidenceIndexFile,
  type EvidenceMeta,
  poll,
  recordEvidence,
  redactText,
  reviewMeta,
  type Scenario,
  scenariosFile,
  updateScenario,
  writeTextEvidence,
} from "./evidence.mts";
import {
  clearRun,
  currentState,
  heartbeat,
  lockIsLive,
  newRunId,
  readLock,
  resolveTarget,
  saveState,
  sweepRun,
  writeCurrentPointer,
} from "./run.mts";
import {
  ensureCheckout,
  isDeadTunnel,
  isRunning,
  processLogs,
  newestTag,
  requireFreePorts,
  runDeployStep,
  runProcess,
  servingDir,
  startApp,
  startTunnel,
  stopApp,
  stopStaleProcesses,
  tunnelCurl,
} from "./serve.mts";

const cfg = () => app().config;

// ---------------------------------------------------------------------------------------------
// login

export async function cmdLogin(check: boolean, credentials?: CredentialFiles, remote = false) {
  const target = resolveTarget();

  if (target.kind !== "cloud") die("login is for the Cloud target only.");
  reportProviderCredentials();
  if (check) return checkSignIn(target, cfg().signIns ?? []);
  if (!remote) return signIn(target, cfg().signIns ?? [], credentials);
  const display = await startRemoteDisplay();

  // Interrupting `login` exits from inside the sign-in, after saving the session; stop the virtual
  // screen first, and exit anyway if closing a Chrome without its screen hangs.
  for (const signal of ["SIGINT", "SIGTERM"] as const)
    process.once(signal, () => {
      display.stop();
      setTimeout(() => process.exit(130), 5_000).unref();
    });
  try {
    await signIn(target, cfg().signIns ?? [], undefined, true);
  } finally {
    display.stop();
  }
}

/**
 * Names the provider credentials the app declares but `<app>.env` lacks, at sign-in time, so the
 * user can fix both in one visit. Features that need them are blocked, not the run.
 */
function reportProviderCredentials() {
  const missing = (cfg().providerCredentials ?? []).filter((name) => !process.env[name]);

  if (missing.length)
    log(
      `provider credentials missing from ~/.config/verify-saleor/${app().slug}.env: ${missing.join(
        ", ",
      )}. Ask the user for them now, with the sign-in; without them the features that need the provider are blocked.`,
    );
}

// ---------------------------------------------------------------------------------------------
// up

export async function cmdUp({
  from,
  build,
  target: targetOverride,
}: {
  from?: string;
  build: boolean;
  target?: string;
}) {
  const config = cfg();
  const target = resolveTarget(targetOverride);
  const existing = readLock(target);

  if (existing) {
    if (lockIsLive(existing))
      die(
        `Run ${existing.runId} holds ${target.host} (worktree ${existing.worktree}, heartbeat ${
          existing.heartbeat
        }). Wait for it or run \`${app().name} down\` from that worktree.`,
      );
    log(`reclaiming the dead lock of run ${existing.runId}`);
    await sweepRun(existing.runDir).catch((error) =>
      log(`sweep of ${existing.runId} incomplete: ${String(error)}`),
    );
  }
  if (target.kind === "local") {
    die(
      "--target local is not implemented yet: the helper signs in only through the Cloud Dashboard. Ask the user before building local sign-in (the @saleor/e2e-saleor admin) into the helper.",
    );
  }
  await cmdLogin(true);
  stopStaleProcesses();
  requireFreePorts([
    config.ports.app,
    ...config.storage.ports,
    config.ports.catcher,
    ...Object.values(config.ports.extra ?? {}),
  ]);

  const runId = newRunId();
  const runDir = path.join(app().runRoot, runId);
  const state: RunState = {
    runId,
    runDir,
    worktree: app().repo,
    target,
    startedAt: new Date().toISOString(),
    secrets: config.secrets?.() ?? {},
    history: [],
    appIds: [],
    created: [],
    worktrees: [],
    ports: config.ports,
  };

  fs.mkdirSync(path.join(runDir, "evidence"), { recursive: true });
  saveState(state);
  heartbeat(state);
  writeCurrentPointer(state);
  log(`run ${runId} on ${target.kind} (${target.host})`);

  await config.storage.start(state);
  await startTunnel(state);
  await startApp(state, ensureCheckout(state, from), build);
  await recordIdentity(state);
  await sweepInstallations(state);

  const { context, close } = await openBrowser({ headless: true, target, tunnel: state.tunnel });

  try {
    const page = context.pages()[0] ?? (await context.newPage());

    await installThroughDashboard(state, page).catch(async (error) => {
      await capture(state, page, "failure-install", {
        feature: "install",
        entryPoint: "dashboard-install",
      });
      throw error;
    });
    // First run: every app page and home widget before anything is configured (V6).
    try {
      for (const [name, spec] of allViews()) {
        if (spec.kind !== "app-page" && spec.kind !== "home-widget") continue;
        await showView(state, page, name);
        await capture(state, page, `first-run-${name}`, {
          feature: "install",
          entryPoint: spec.entryPoint,
        });
      }
    } catch (error) {
      await capture(state, page, "failure-first-run", { feature: "install" }).catch(
        () => undefined,
      );
      throw error;
    }
  } finally {
    await close();
  }
  if (config.limitedStaff) {
    await createLimitedStaff(state, config.limitedStaff.permissions).catch((error) =>
      log(`limited staff not created: ${String(error)} (permission scenarios are harness blocked)`),
    );
  }
  await config.provider?.seedNeighbour?.(state);
  log(`up: ready. Next: ${app().name} doctor`);
}

// ---------------------------------------------------------------------------------------------
// upgrade (V7)

export async function cmdUpgrade() {
  const state = currentState();
  const from = state.served;

  if (!from || from.ref === "checkout")
    die(
      `The run already serves the checkout. Start with \`${
        app().name
      } up --from\` to test an upgrade.`,
    );
  const before = await cfg().storage.shapes();

  writeTextEvidence(state, "upgrade-shapes-before", before, { feature: "upgrade" });
  const to = ensureCheckout(state, undefined);

  await runDeployStep(state, to);
  await stopApp(state);
  await startApp(state, to, from.mode === "build");
  const after = await cfg().storage.shapes();

  writeTextEvidence(state, "upgrade-shapes-after", after, { feature: "upgrade" });
  const findings = await manifestDrift(state);

  state.upgrade = {
    from: { ref: from.ref, sha: from.sha },
    to: { ref: to.ref, sha: to.sha },
    at: new Date().toISOString(),
    findings,
  };
  saveState(state);
  writeTextEvidence(state, "upgrade-manifest-drift", { findings }, { feature: "upgrade" });
  log(
    findings.length
      ? `installed app differs from the checkout's manifest:\n  ${findings.join("\n  ")}`
      : "installed permissions and extensions match the checkout's manifest",
  );
  log("now drive every mapped feature on the saved data before creating new data");
}

/** Installed permissions and extensions against the served manifest (V7). */
async function manifestDrift(state: RunState) {
  const manifest = JSON.parse(tunnelCurl(state, "/api/manifest").body) as {
    permissions: string[];
    extensions: { identifier: string; url: string }[];
  };
  const installed = (await listApps(state)).find((a) => a.id === state.appId);

  if (!installed) return ["the installation is gone"];
  const findings: string[] = [];
  const granted = new Set(installed.permissions.map((p) => p.code));

  for (const permission of manifest.permissions)
    if (!granted.has(permission)) findings.push(`manifest permission ${permission} is not granted`);
  const installedExtensions = new Set(installed.extensions.map((e) => e.identifier));

  for (const extension of manifest.extensions)
    if (!installedExtensions.has(extension.identifier))
      findings.push(`manifest extension ${extension.identifier} is not installed`);
  for (const extension of installed.extensions)
    if (!manifest.extensions.some((m) => m.identifier === extension.identifier))
      findings.push(`installed extension ${extension.identifier} is not in the manifest`);

  return findings;
}

// ---------------------------------------------------------------------------------------------
// doctor (read-only)

export async function cmdDoctor() {
  const config = cfg();
  const state = currentState();
  const lines: string[] = [];
  const say: Say = (level, message) => lines.push(`${level.padEnd(4)} ${message}`);
  const port = config.ports.app;

  // Revision (V5).
  if (state.served) {
    const head = git(["rev-parse", "HEAD"], state.served.dir);
    const dirty = git(
      ["status", "--porcelain", "--", config.appDir, `:!${config.appDir}/AGENTS.md`],
      state.served.dir,
    );

    say(
      head === state.served.sha ? "ok" : "fail",
      `serving ${state.served.ref} at ${state.served.sha.slice(0, 7)} from ${state.served.dir}${
        head === state.served.sha
          ? ""
          : ` (HEAD is now ${head.slice(0, 7)}; run \`${app().name} upgrade\` or restart)`
      }`,
    );
    if (dirty)
      say(
        "info",
        `uncommitted changes in ${config.appDir} are being served (next dev): ${
          dirty.split("\n").length
        } files`,
      );
    const serving = servingDir();
    const expected = fs.realpathSync(appPath(state.served));

    say(
      serving === expected ? "ok" : "fail",
      `port ${port} is served from ${serving ?? "nothing"}${
        serving === expected ? "" : ` (expected ${expected})`
      }`,
    );
  }
  // Processes and the store.
  for (const piece of ["app", "tunnel"])
    say(
      isRunning(processName(state.runId, piece)) ? "ok" : "fail",
      `process ${processName(state.runId, piece)}`,
    );
  config.storage.doctor(state, say);
  // Manifest through the tunnel, no cookies (V5).
  const manifestResponse = tunnelCurl(state, "/api/manifest");

  if (manifestResponse.status !== 200 || !manifestResponse.contentType.includes("json")) {
    say(
      "fail",
      `manifest via tunnel: HTTP ${manifestResponse.status} ${manifestResponse.contentType}`,
    );
  } else {
    const manifest = JSON.parse(manifestResponse.body) as {
      id: string;
      version: string;
      appUrl: string;
      tokenTargetUrl: string;
      brand?: { logo: { default: string } };
      extensions: { url: string; target: string }[];
    };
    const version = readJson<{ version: string }>(appPath(state.served, "package.json")).version;
    const origin = new URL(state.tunnel!.url).origin;
    const urls = [
      manifest.appUrl,
      manifest.tokenTargetUrl,
      manifest.brand?.logo.default,
      ...manifest.extensions.filter((e) => e.url.startsWith("http")).map((e) => e.url),
    ].filter(Boolean) as string[];
    const foreign = urls.filter((u) => !u.startsWith(origin));

    say(
      manifest.id === appIdentifier() ? "ok" : "fail",
      `manifest id ${manifest.id}${
        manifest.id === appIdentifier() ? "" : ` (expected ${appIdentifier()})`
      }`,
    );
    say(
      manifest.version === version ? "ok" : "fail",
      `manifest version ${manifest.version} (served package.json ${version})`,
    );
    say(
      foreign.length ? "fail" : "ok",
      foreign.length
        ? `manifest URLs off the tunnel: ${foreign.join(", ")}`
        : "every manifest URL points at the tunnel",
    );
  }
  // Installation and permissions.
  const apps = await listApps(state);
  const installed = apps.find((a) => a.id === state.appId);

  say(
    installed?.isActive ? "ok" : "fail",
    installed
      ? `installation ${installed.id} active=${installed.isActive}, permissions ${
          installed.permissions.map((p) => p.code).join(", ") || "none"
        }`
      : "installation missing",
  );
  if (installed) for (const finding of await manifestDrift(state)) say("warn", finding);
  // Identity (V9).
  if (state.identity) {
    say(
      "info",
      `signed in as ${state.identity.maskedEmail}, groups: ${state.identity.groups.join(
        ", ",
      )}; Saleor ${state.identity.saleorVersion}`,
    );
    if (state.identity.isSuperuserLike)
      say("warn", "the signed-in user is in several groups, which can hide permission bugs");
  }
  if (config.limitedStaff)
    say(
      state.limited ? "ok" : "warn",
      state.limited
        ? `limited staff ${state.limited.email} (${state.limited.permissions.join(", ")})`
        : "no limited staff member; permission scenarios are blocked",
    );
  // Deviations from production (V4).
  say(
    "info",
    `next ${state.served?.mode === "build" ? "start (production build)" : "dev"}; production runs ${
      config.productionBuild ?? "a Vercel build"
    }`,
  );
  say("info", config.storage.deviation);
  for (const deviation of config.deviations?.(state) ?? []) say("info", deviation);
  say(
    "info",
    "ALLOWED_DOMAIN_PATTERN matches only the target's API URL; production matches every *.saleor.cloud",
  );
  // Dead-tunnel leftovers (V21).
  const leftovers = apps.filter((a) => isDeadTunnel(state, a.manifestUrl ?? a.appUrl));

  say(
    leftovers.length ? "warn" : "ok",
    leftovers.length
      ? `installations on dead tunnels: ${leftovers
          .map((a) => `${a.name} ${a.id}`)
          .join(", ")} (other apps' installations: left for the user to remove)`
      : "no installations on dead tunnels",
  );
  // Upgrade check (V7).
  const base = sh("git", ["-C", app().repo, "merge-base", "HEAD", "origin/main"], {
    allowFail: true,
  }).out;

  if (base && config.storagePaths.length) {
    const touched = git(["diff", "--name-only", base, "--", ...config.storagePaths]);

    say(
      touched ? "warn" : "ok",
      touched
        ? `upgrade check required: the branch touches ${
            touched.split("\n").length
          } storage paths (${touched.split("\n").slice(0, 3).join(", ")}…)${
            state.upgrade ? `; upgrade ran ${state.upgrade.from.ref} → ${state.upgrade.to.ref}` : ""
          }`
        : "no storage paths changed against origin/main",
    );
  }
  say(
    "info",
    [
      `newest release tag: ${newestTag()}`,
      ...Object.entries(config.releaseAliases ?? {}).map(
        ([alias, args]) => `${alias} tag: ${newestTag(args)}`,
      ),
    ].join("; "),
  );
  await config.doctor?.(state, say);
  console.log(lines.join("\n"));
  writeTextEvidence(state, "doctor", lines.join("\n"), { feature: "doctor" });
  if (lines.some((line) => line.startsWith("fail"))) process.exitCode = 1;
}

// ---------------------------------------------------------------------------------------------
// exec: a snippet in the helper's browser (V10)

export type BaseSnippetContext = {
  page: Page;
  state: RunState;
  args: string[];
  log: typeof log;
  poll: typeof poll;
  openApp: (view?: string) => Promise<Frame>;
  capture: (name: string, meta?: CaptureMeta) => Promise<string>;
  gql: (
    query: string,
    variables?: Record<string, unknown>,
    who?: GqlAs,
  ) => Promise<Record<string, unknown>>;
  evidence: (name: string, content: unknown, meta?: EvidenceMeta) => string;
};

type SnippetModule<Ctx> = { default: (ctx: Ctx) => Promise<unknown> };

/** A snippet from the skill's snippets/ (or any path), refused when it imports app source (V10). */
async function loadSnippet<Ctx>(snippet: string, allowSource: boolean) {
  const snippetsDir = path.join(app().verifyDir, "snippets");
  const file = fs.existsSync(snippet)
    ? path.resolve(snippet)
    : path.join(snippetsDir, snippet.endsWith(".mts") ? snippet : `${snippet}.mts`);

  if (!fs.existsSync(file)) die(`No snippet ${snippet} (looked in ${snippetsDir}).`);
  const source = fs.readFileSync(file, "utf8");
  const appSource = new RegExp(`from\\s+["'](@\\/|.*${escapeRegex(cfg().appDir)}\\/src)`);

  if (appSource.test(source) && !allowSource) {
    die(
      `${file} imports app source. Drive the user path instead (V10), or pass --allow-source for a read-only helper and say so in the report.`,
    );
  }
  const module = (await import(pathToFileURL(file).href)) as SnippetModule<Ctx>;

  return { file, run: module.default };
}

function snippetContext(
  state: RunState,
  page: Page,
  args: string[],
  as: string,
): BaseSnippetContext {
  return {
    page,
    state,
    args,
    log,
    poll,
    openApp: (view) => openApp(page, state, view),
    capture: (name, meta) => capture(state, page, name, { actor: as, ...meta }),
    gql: (query, variables, who = "staff") => gqlAs(state, who, query, variables),
    evidence: (name, content, meta) => writeTextEvidence(state, name, content, meta),
    ...cfg().snippetExtras?.(state, page),
  };
}

export async function cmdExec(
  state: RunState,
  snippet: string,
  args: string[],
  { as, headed, allowSource }: { as: "staff" | "limited"; headed: boolean; allowSource: boolean },
) {
  const { file, run } = await loadSnippet<BaseSnippetContext>(snippet, allowSource);
  const session = await openSession(state, { as, headless: !headed });
  const { page } = session;

  try {
    const result = await run(snippetContext(state, page, args, as));

    if (result !== undefined) console.log(redactText(JSON.stringify(result, null, 2), state));
  } catch (error) {
    await capture(state, page, `failure-${path.basename(file, ".mts")}`, {}).catch(() => undefined);
    throw error;
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------------------------
// record: a snippet as a video, with verify-dashboard's trimming, cursor and step captions

export type RecordSnippetContext = BaseSnippetContext & FlowRecordingControls;

export async function cmdRecord(
  state: RunState,
  snippet: string,
  args: string[],
  options: {
    as: "staff" | "limited";
    headed: boolean;
    allowSource: boolean;
    name?: string;
    caption?: string;
    size: string;
    theme: "light" | "dark";
    gif: boolean;
  } & EvidenceMeta,
) {
  const { as, headed, allowSource, theme } = options;
  const { file, run } = await loadSnippet<RecordSnippetContext>(snippet, allowSource);
  const [width, height] = options.size.split("x").map(Number);

  if (!width || !height) die(`--size must look like 1280x800, got "${options.size}"`);
  const session = await openSession(state, {
    as,
    headless: !headed,
    width,
    height,
    theme,
    deviceScaleFactor: 2,
  });
  const { page } = session;
  const label = options.name ?? path.basename(file, ".mts");
  const identity = [state.identity?.email, state.identity?.name].filter((value): value is string =>
    Boolean(value && value.length > 2),
  );

  await page.context().addInitScript(CURSOR_INIT_SCRIPT);
  try {
    const { result, video, failure } = await recordPageFlow({
      page,
      outDir: evidenceDir(state),
      baseName: baseName(state, `${label}-${as}`),
      mask: identity.map((value) => page.getByText(value, { exact: false })),
      gif: options.gif,
      runFlow: (controls) => run({ ...snippetContext(state, page, args, as), ...controls }),
    });

    const mp4 = recordEvidence(state, {
      ...evidenceFields(state, options),
      kind: "video",
      file: path.basename(video.mp4),
      posterFile: path.basename(video.poster),
      ...(video.gif ? { gifFile: path.basename(video.gif) } : {}),
      label,
      url: page.url(),
      route: routeFromUrl(page.url()),
      actor: as,
      width,
      height,
      theme,
      durationMs: video.durationMs,
      steps: video.steps,
      ...(failure ? { error: redactText(String(failure), state) } : {}),
    });

    log(`recorded ${mp4}`);
    if (failure) throw failure;
    if (result !== undefined) console.log(redactText(JSON.stringify(result, null, 2), state));
  } finally {
    await session.close();
  }
}

// ---------------------------------------------------------------------------------------------
// review: verify-dashboard's review page over this run's evidence

const reviewOutput = (meta: ReviewRunMeta, url: string) =>
  console.log(
    JSON.stringify(
      {
        url,
        reviewHtml: path.join(meta.evidenceDir, "review.html"),
        feedbackJson: path.join(meta.evidenceDir, "feedback.json"),
        feedbackMd: path.join(meta.evidenceDir, "feedback.md"),
      },
      null,
      2,
    ),
  );

/** Serves the review page in the foreground until feedback arrives (`wait`) or a signal. */
export async function cmdReviewServe(meta: ReviewRunMeta, port: number, wait: boolean) {
  writeReviewHtml(meta);
  let submitted: () => void = () => undefined;
  const done = new Promise<void>((resolve) => {
    submitted = resolve;
  });
  const server = await startReviewServer({
    run: meta,
    port,
    onFeedback: (saved) => {
      log(`feedback saved: ${saved.feedbackJson}`);
      console.log(saved.markdown);
      if (wait) submitted();
    },
  });

  reviewOutput(meta, server.url);
  process.once("SIGINT", submitted);
  process.once("SIGTERM", submitted);
  await done;
  await server.close();
}

/**
 * Starts the review server detached (stopped by `down`) and prints its URL. `--dir` serves the
 * evidence of a stopped run, `--wait` blocks until the user clicks Copy fix prompt.
 */
export async function cmdReview(values: Record<string, unknown>) {
  const port = Number(values.port ?? cfg().ports.review ?? 0);
  const wait = Boolean(values.wait);

  if (values.dir) {
    const dir = path.resolve(values.dir as string);
    const statePath = path.join(path.dirname(dir), "state.json");

    if (!fs.existsSync(path.join(dir, "index.json"))) die(`No index.json in ${dir}.`);
    const meta = fs.existsSync(statePath)
      ? reviewMeta(readJson<RunState>(statePath))
      : { ...reviewMeta(currentState()), evidenceDir: dir };

    return cmdReviewServe({ ...meta, evidenceDir: dir }, port, true);
  }
  const state = currentState();
  const meta = reviewMeta(state);

  if (wait) return cmdReviewServe(meta, port, true);
  if (state.review && isRunning(processName(state.runId, "review")))
    return reviewOutput(meta, state.review.url);
  const reviewPort = port || cfg().ports.app + 7;

  requireFreePorts([reviewPort]);
  const [entry, config] = process.argv.slice(1, 3);

  runProcess(
    processName(state.runId, "review"),
    [
      process.execPath,
      ...process.execArgv,
      entry,
      config,
      "__review-serve",
      "--port",
      String(reviewPort),
    ]
      .map((part) => `'${part.replaceAll("'", `'"'"'`)}'`)
      .join(" "),
    app().repo,
  );
  const url = `http://127.0.0.1:${reviewPort}/`;

  await poll(
    "the review server",
    async () => (await fetch(`${url}api/health`).catch(() => undefined))?.ok,
    {
      timeoutMs: 30_000,
      intervalMs: 500,
    },
  );
  state.review = { url, port: reviewPort };
  saveState(state);
  reviewOutput(meta, url);
}

// ---------------------------------------------------------------------------------------------
// reinstall (V8)

export async function cmdReinstall() {
  const state = currentState();
  const previous = state.appId;

  if (!previous) die("No installation in this run.");
  const { context, close } = await openBrowser({
    headless: true,
    target: state.target,
    tunnel: state.tunnel,
  });

  try {
    const page = context.pages()[0] ?? (await context.newPage());

    await uninstallThroughDashboard(state, page, previous);
    await installThroughDashboard(state, page);
  } finally {
    await close();
  }
  log(
    `reinstalled: ${previous} → ${state.appId}. Check what should and should not survive (install-reinstall).`,
  );
}

// ---------------------------------------------------------------------------------------------
// report (V18, V20)

/** Every entry point the feature map covers; `report` lists the ones no passed scenario exercised. */
function entryPoints() {
  return [
    ...new Set([
      "dashboard-install",
      ...allViews().map(([, spec]) => spec.entryPoint),
      ...extensionEntryPoints(),
      ...(cfg().entryPoints ?? []),
    ]),
  ];
}

const BLOCKED_ON_LOCAL = [
  "Cloud sign-in",
  "the Cloud OAuth allowlist",
  "Cloud permission groups",
  "the Cloud Dashboard build",
];

export async function cmdReport() {
  const config = cfg();
  const state = currentState();
  const scenarios = Object.values(readJson<Record<string, Scenario>>(scenariosFile(state), {}));
  const evidence = readJson<EvidenceEntry[]>(evidenceIndexFile(state), []);
  const newestSource = newestSourceChange(state);
  const problems: string[] = [];
  // Evidence from an earlier ref this run served (an upgrade's release side) is labelled, not stale.
  const servedShas = new Set(state.history.map((served) => served.sha));
  const rows = scenarios.map((scenario) => {
    const files = scenario.evidence
      .map((file) => evidence.find((entry) => entry.file === path.basename(file)))
      .filter(Boolean) as EvidenceEntry[];
    const stale = files.filter(
      (entry) =>
        !servedShas.has(entry.revision ?? "") ||
        (entry.revision === state.served?.sha && Date.parse(entry.createdAt ?? "") < newestSource),
    );

    if (!scenario.outcome) problems.push(`${scenario.id}: announced with no outcome`);
    if (scenario.outcome === "passed" && !files.length)
      problems.push(`${scenario.id}: passed without evidence`);
    if (
      scenario.outcome === "passed" &&
      scenario.class !== "sandbox-live" &&
      scenario.class !== "local-live" &&
      scenario.class !== "hosted"
    )
      problems.push(
        `${scenario.id}: passed with class ${scenario.class ?? "none"}, which fills no live slot`,
      );
    if (stale.length)
      problems.push(
        `${scenario.id}: ${stale.length} evidence files predate the served revision or the newest source change`,
      );

    const refs = [...new Set(files.map((f) => f.servedRef))].join(" + ");

    return `| ${scenario.id} | ${scenario.outcome ?? "—"} | ${scenario.class ?? "—"} | ${
      state.target.kind
    } | ${scenario.revision?.slice(0, 7) ?? "—"} | ${refs || "—"} | ${files.length} | ${
      scenario.reason ?? ""
    } |`;
  });
  const exercised = new Set(
    scenarios.filter((s) => s.outcome === "passed").flatMap((s) => s.entryPoints),
  );
  const unexercised = entryPoints().filter((entry) => !exercised.has(entry));
  const notExercised = Object.entries(config.notExercised ?? {});
  const body = [
    `# ${app().name} report: run ${state.runId}`,
    "",
    `Target: ${state.target.kind} (${state.target.host}). Served: ${state.served
      ?.ref} at ${state.served?.sha.slice(0, 7)}.${
      state.upgrade ? ` Upgrade: ${state.upgrade.from.ref} → ${state.upgrade.to.ref}.` : ""
    }`,
    "",
    "| Scenario | Outcome | Class | Target | Revision | Evidence from | Files | Reason |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
    `Unexercised entry points: ${unexercised.join(", ") || "none"}.`,
    notExercised.length
      ? `Never exercised by design: ${notExercised.map(([k, v]) => `${k} (${v})`).join("; ")}.`
      : "",
    state.target.kind === "local"
      ? `Blocked on local: ${[
          BLOCKED_ON_LOCAL[0],
          ...(config.blockedOnLocal ?? []),
          ...BLOCKED_ON_LOCAL.slice(1),
        ].join(", ")}.`
      : "",
    "",
    problems.length
      ? `Problems:\n${problems.map((p) => `- ${p}`).join("\n")}`
      : "No report problems.",
    "",
    `Evidence: ${evidenceDir(state)}`,
  ].join("\n");
  const file = path.join(
    state.runDir,
    `report-${new Date().toISOString().replace(/[:.]/g, "-")}.md`,
  );

  fs.writeFileSync(file, redactText(body, state));
  console.log(redactText(body, state));
  log(`report written to ${file}`);
  if (problems.length) process.exitCode = 1;
}

function newestSourceChange(state: RunState) {
  const root = appPath(state.served, "src");
  let newest = 0;
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);

      if (entry.isDirectory()) walk(full);
      else newest = Math.max(newest, fs.statSync(full).mtimeMs);
    }
  };

  walk(root);

  return newest;
}

// ---------------------------------------------------------------------------------------------
// down

export async function cmdDown() {
  const state = currentState();

  await sweepRun(state.runDir);
  const checkNeighbour = cfg().provider?.checkNeighbour;

  if (checkNeighbour) {
    const problem = await checkNeighbour(state);

    if (problem) {
      log(`FAIL: the provider neighbour object did not survive: ${problem}`);
      process.exitCode = 1;
    } else log("the provider neighbour object survived");
  }
  clearRun(state);
  const count = readJson<EvidenceEntry[]>(evidenceIndexFile(state), []).length;

  log(`down: run ${state.runId} cleaned up; ${count} evidence files stay in ${evidenceDir(state)}`);
}

// ---------------------------------------------------------------------------------------------
// small commands

export async function cmdView(values: Record<string, unknown>, positionals: string[]) {
  const name = positionals[0];
  const names = allViews().map(([key]) => key);

  if (!names.includes(name)) die(`view needs one of: ${names.join(", ")}`);
  const files = await captureView(currentState(), name, {
    lifecycle: Boolean(values.lifecycle),
    as: values.as === "limited" ? "limited" : "staff",
    prefix: values.prefix as string | undefined,
  });

  console.log(files.join("\n"));
}

export async function cmdGql(values: Record<string, unknown>, positionals: string[]) {
  const state = currentState();
  const query = positionals[0]?.startsWith("@")
    ? fs.readFileSync(positionals[0].slice(1), "utf8")
    : positionals[0];

  if (!query) die("gql needs a query.");
  const data = await gqlAs(
    state,
    (values.as as GqlAs | undefined) ?? "staff",
    query,
    values.vars ? JSON.parse(values.vars as string) : {},
  );

  console.log(redactText(JSON.stringify(data, null, 2), state));
}

export async function cmdSnapshot(positionals: string[]) {
  const state = currentState();
  const shapes = await cfg().storage.shapes();
  const file = writeTextEvidence(state, `shapes-${positionals[0] ?? "now"}`, shapes, {
    feature: "upgrade",
  });

  console.log(JSON.stringify(shapes, null, 2));
  log(`snapshot written to ${file}`);
}

export function cmdScenario(values: Record<string, unknown>, positionals: string[]) {
  const state = currentState();
  const [id, outcome] = positionals;

  if (id === "announce") {
    for (const announced of positionals.slice(1)) updateScenario(state, announced, {});

    return log(`announced ${positionals.length - 1} scenarios`);
  }
  if (!["passed", "failed", "blocked"].includes(outcome))
    die("scenario <id> <passed|failed|blocked>");
  updateScenario(state, id, {
    outcome: outcome as Scenario["outcome"],
    class: (values.class as Scenario["class"]) ?? "sandbox-live",
    reason: values.reason as string | undefined,
    evidence: (values.evidence as string[] | undefined) ?? [],
    entryPoints: (values.entry as string[] | undefined) ?? [],
  });
  log(`${id}: ${outcome}`);
}

/** Records a command's output (stdin) as redacted, indexed evidence: `… 2>&1 | <helper> evidence <name>`. */
export function cmdEvidence(values: Record<string, unknown>, positionals: string[]) {
  const state = currentState();
  const file = writeTextEvidence(state, positionals[0] ?? "note", fs.readFileSync(0, "utf8"), {
    feature: values.prefix as string | undefined,
    entryPoint: (values.entry as string[] | undefined)?.[0],
  });

  console.log(file);
}

/** The log of the app process (`--grep` keeps matching lines). */
export function cmdLogs(values: Record<string, unknown>) {
  const state = currentState();
  const lines = processLogs(processName(state.runId, "app"), 2000).split("\n");
  const pattern = values.grep ? new RegExp(values.grep as string) : undefined;

  console.log(redactText(lines.filter((line) => !pattern || pattern.test(line)).join("\n"), state));
}

/** A per-run secret for `secrets()` hooks. */
export const randomSecret = (bytes = 32) => randomBytes(bytes).toString("base64url");
