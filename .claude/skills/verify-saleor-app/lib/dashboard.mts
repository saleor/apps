/*
 * The Dashboard as a merchant uses it, from the helper's own Chrome profile (V2): sign-in sessions,
 * the staff token, installing from a manifest (V6), the own-identifier sweep (V21), identity and
 * the limited staff member (V9), views at both widths and themes (V16).
 */
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";

import type { BrowserContext, Frame, Page, Request } from "@playwright/test";

import {
  app,
  appIdentifier,
  appName,
  die,
  escapeRegex,
  log,
  processName,
  playwright,
  readJson,
  type RunState,
  type SignIn,
  type Target,
  type ViewSpec,
  writeJson,
} from "./context.mts";
import { capture, maskEmail, poll } from "./evidence.mts";
import { saveState } from "./run.mts";
import { quickTunnel, stopProcess } from "./serve.mts";

// ---------------------------------------------------------------------------------------------
// Saleor GraphQL. `gql` seeds data and reads side effects only (V10).

export async function rawGql(
  url: string,
  token: string | undefined,
  query: string,
  variables: Record<string, unknown> = {},
) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });
  const body = (await response.json()) as {
    data?: Record<string, unknown>;
    errors?: { message: string }[];
  };

  if (body.errors?.length)
    throw new Error(`GraphQL error: ${body.errors.map((e) => e.message).join("; ")}`);
  for (const [field, payload] of Object.entries(body.data ?? {})) {
    const errors = (
      payload as { errors?: { message: string; field?: string; code?: string }[] } | null
    )?.errors;

    if (errors?.length)
      throw new Error(
        `${field}: ${errors
          .map((e) => `${e.field ?? ""} ${e.code ?? ""} ${e.message}`)
          .join("; ")}`,
      );
  }

  return body.data ?? {};
}

const staffTokenCache = (target: Target) =>
  path.join(app().cacheDir, `staff-token-${target.host}.json`);

const jwtExp = (token: string) =>
  JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).exp as number;

/** The signed-in staff user's access token, read from the helper's Dashboard session. */
export async function staffToken(target: Target): Promise<string> {
  const cached = readJson<{ token: string; exp: number } | null>(staffTokenCache(target), null);

  if (cached && cached.exp * 1000 - Date.now() > 60_000) return cached.token;
  const { context, close } = await openBrowser({ headless: true, target });

  try {
    const page = context.pages()[0] ?? (await context.newPage());
    const token = await captureDashboardToken(page, target);

    if (!token)
      die(`The helper's browser is not signed in to the Dashboard. Run \`${app().name} login\`.`);
    writeJson(staffTokenCache(target), { token, exp: jwtExp(token) }, 0o600);

    return token;
  } finally {
    await close();
  }
}

/**
 * The signed-in staff user's token: sent by the Dashboard's own top frame, and a user token (it
 * names an email and no app). App iframes such as Saleor Pulse call Saleor with app tokens.
 */
export function isStaffToken(request: Request, value: string | undefined): value is string {
  if (!value?.startsWith("eyJ")) return false;
  try {
    if (request.frame().parentFrame() !== null) return false;
  } catch {
    return false; // service-worker requests have no frame
  }
  try {
    const claims = JSON.parse(Buffer.from(value.split(".")[1], "base64url").toString("utf8")) as {
      email?: string;
      app?: string;
    };

    return Boolean(claims.email) && !claims.app;
  } catch {
    return false;
  }
}

/** Loads the Dashboard and takes the bearer token from its own GraphQL requests. */
export async function captureDashboardToken(page: Page, target: Target, timeoutMs = 45_000) {
  let token: string | undefined;
  const listener = (request: Request) => {
    // The Dashboard sends `authorization-bearer: <jwt>`; other clients send `authorization: Bearer <jwt>`.
    const headers = request.headers();
    const value =
      headers["authorization-bearer"] ?? headers.authorization?.replace(/^Bearer\s+/i, "");

    if (request.url().startsWith(target.saleorApiUrl) && isStaffToken(request, value))
      token = value;
  };

  page.on("request", listener);
  await page.goto(target.dashboardUrl, { waitUntil: "domcontentloaded" });
  try {
    await poll("a Dashboard GraphQL request with a staff token", () => token, {
      timeoutMs,
      intervalMs: 500,
    });
  } catch {
    return undefined;
  } finally {
    page.off("request", listener);
  }

  return token;
}

export type GqlAs = "staff" | "seed" | "limited";

export async function gqlAs(
  state: RunState,
  who: GqlAs,
  query: string,
  variables: Record<string, unknown> = {},
) {
  let token: string;

  if (who === "seed") {
    if (!state.seedApp) die("No seed app in this run.");
    token = state.seedApp.token;
  } else if (who === "limited") {
    if (!state.limited) die("No limited staff member in this run.");
    const data = await rawGql(
      state.target.saleorApiUrl,
      undefined,
      `mutation($e:String!,$p:String!){tokenCreate(email:$e,password:$p){token errors{code message}}}`,
      { e: state.limited.email, p: state.limited.password },
    );

    token = (data.tokenCreate as { token: string }).token;
  } else {
    token = await staffToken(state.target);
  }

  return rawGql(state.target.saleorApiUrl, token, query, variables);
}

// ---------------------------------------------------------------------------------------------
// The helper's browser: Google Chrome with a persistent profile, never the user's main browser.

/** Saleor Cloud's sign-in (Keycloak) and Google keep their sessions in session cookies. */
const SESSION_COOKIE_DOMAINS =
  /(^|\.)(auth\.saleor\.io|cloud\.saleor\.io|saleor\.cloud|google\.com)$/;

export async function openBrowser({
  headless,
  target,
  tunnel,
  width = 1280,
  height = 1000,
  deviceScaleFactor,
  theme,
}: {
  headless: boolean;
  target: Target;
  tunnel?: RunState["tunnel"];
  width?: number;
  height?: number;
  deviceScaleFactor?: number;
  theme?: "light" | "dark";
}) {
  const { profileDir, sessionCookies } = app();
  const { chromium } = playwright();
  // Runs the helper killed leave the profile "crashed"; don't cover the page with a restore prompt.
  const args = ["--disable-blink-features=AutomationControlled", "--hide-crash-restore-bubble"];

  // macOS caches a lookup made before the quick-tunnel hostname existed; pin it.
  if (tunnel) args.push(`--host-resolver-rules=MAP ${tunnel.host} ${tunnel.ip}`);
  fs.mkdirSync(profileDir, { recursive: true });
  const context = await chromium
    .launchPersistentContext(profileDir, {
      channel: "chrome",
      headless,
      viewport: { width, height },
      ...(deviceScaleFactor ? { deviceScaleFactor } : {}),
      colorScheme: theme ?? "light",
      args,
    })
    .catch((error: Error) => {
      if (/ProcessSingleton|already in use|SingletonLock/i.test(error.message)) {
        die(
          `The helper's Chrome profile (${profileDir}) is open in another window. Close it and retry.`,
        );
      }
      throw error;
    });

  // Keep the staff-token cache fresh from the Dashboard's own requests, so `gql` inside an open
  // browser never needs a second window on the same profile.
  context.on("request", (request) => {
    const value = request.headers()["authorization-bearer"];

    if (!request.url().startsWith(target.saleorApiUrl) || !isStaffToken(request, value)) return;
    try {
      writeJson(staffTokenCache(target), { token: value, exp: jwtExp(value) }, 0o600);
    } catch {
      // not a JWT
    }
  });

  // Chrome drops session cookies when the window closes. Restore them, as a browser restoring its
  // session does, and save them again on close.
  const saved = readJson<Parameters<typeof context.addCookies>[0]>(sessionCookies, []);
  const now = Date.now() / 1000;

  if (saved.length)
    await context
      .addCookies(
        saved.filter(
          (cookie) => cookie.expires === undefined || cookie.expires === -1 || cookie.expires > now,
        ),
      )
      .catch(() => undefined);

  return {
    context,
    close: async () => {
      const cookies = await context.cookies().catch(() => []);
      const session = cookies.filter(
        (cookie) => cookie.expires === -1 && SESSION_COOKIE_DOMAINS.test(cookie.domain),
      );

      if (session.length) writeJson(sessionCookies, session, 0o600);
      await context.close();
    },
  };
}

/** Switches the Dashboard theme the way a user does: user menu → theme switch. Storage doesn't take. */
export async function ensureDashboardTheme(page: Page, state: RunState, theme: "light" | "dark") {
  if (!page.url().startsWith(state.target.dashboardUrl))
    await page.goto(state.target.dashboardUrl, { waitUntil: "domcontentloaded" });
  const current = async () =>
    page.evaluate(() => localStorage.getItem("macaw-ui-theme")).catch(() => null);

  await page.locator('[data-test-id="userMenu"]').first().waitFor({ timeout: 60_000 });
  if ((await current()) === theme) return;
  await dismissPromos(page);
  await page.locator('[data-test-id="userMenu"]').first().click();
  await page.locator('[data-test-id="theme-switch"]').first().click();
  await page.keyboard.press("Escape");
  await poll(`the Dashboard ${theme} theme`, async () => (await current()) === theme, {
    timeoutMs: 10_000,
    intervalMs: 500,
  });
}

/** Closes Dashboard announcements (for example the Saleor Pulse card), which block clicks. */
export async function dismissPromos(page: Page) {
  // Plain JS source, for the same keepNames reason as the page-side redaction.
  await page
    .evaluate(
      `document.querySelectorAll('[data-test-id^="ripple-video-announcement"]').forEach(function (card) {
        var close = Array.prototype.find.call(card.querySelectorAll("button"), function (b) { return !(b.textContent || "").trim(); });
        if (close) close.click();
      })`,
    )
    .catch(() => undefined);
  await page.waitForTimeout(300);
}

// ---------------------------------------------------------------------------------------------
// Sign-ins beyond the Dashboard's. Saleor Cloud (Keycloak) is the one apps with staff OAuth need.

const CLOUD_ACCOUNT_URL = "https://auth.saleor.io/realms/saleor-cloud/account/";

/** Keycloak keeps its sign-in in these cookies on the realm path. */
async function hasCloudSessionCookie(context: BrowserContext) {
  const cookies = await context.cookies(CLOUD_ACCOUNT_URL).catch(() => []);

  return cookies.some((cookie) => /^KEYCLOAK_(IDENTITY|SESSION)/.test(cookie.name));
}

/**
 * The Saleor Cloud sign-in, for apps whose staff sign in through Saleor Cloud. `purpose` names what
 * needs it, e.g. "staff OAuth".
 */
export function saleorCloudSignIn({ purpose }: { purpose: string }): SignIn {
  const Purpose = purpose.charAt(0).toUpperCase() + purpose.slice(1);

  return {
    label: "Saleor Cloud",
    checkLine: (live) =>
      live
        ? `Saleor Cloud session: live (${purpose} can sign in)`
        : `Saleor Cloud session: none. ${Purpose} scenarios need \`${
            app().name
          } login\` first; everything else works.`,
    // The account console loads instead of redirecting to the sign-in form.
    isLive: async (page) => {
      await page
        .goto(CLOUD_ACCOUNT_URL, { waitUntil: "domcontentloaded", timeout: 30_000 })
        .catch(() => undefined);
      await page.waitForTimeout(3_000);

      return (
        page.url().startsWith(CLOUD_ACCOUNT_URL) && (await hasCloudSessionCookie(page.context()))
      );
    },
    ready: `paste the same email and password into the Saleor Cloud sign-in in the same window. ${Purpose} signs in there.`,
    // The page shows the Cloud sign-in; watch Keycloak's cookies without touching the page.
    waitFor: async (context, page) => {
      let lastNote = 0;

      return poll(
        "the Saleor Cloud sign-in",
        async () => {
          if (await hasCloudSessionCookie(context)) return true;
          if (Date.now() - lastNote > 30_000) {
            // Where the window is, without values: the page path and the Keycloak cookie names.
            const names = (await context.cookies("https://auth.saleor.io/").catch(() => [])).map(
              (c) => c.name,
            );

            log(
              `  at ${page.url().split("?")[0]}; auth.saleor.io cookies: ${
                names.join(", ") || "none"
              }`,
            );
            lastNote = Date.now();
          }

          return false;
        },
        { timeoutMs: 15 * 60_000, intervalMs: 3_000 },
      ).catch(() => false);
    },
  };
}

/**
 * `login`: the user pastes the test account's email and password into the helper's window. The
 * helper only navigates and waits; it never reads, types or stores credentials. A session that
 * still works is kept.
 */
/** Whether a visible browser window can open here: always on macOS, on Linux only with a display. */
function hasDisplay() {
  return (
    process.platform !== "linux" || Boolean(process.env.DISPLAY || process.env.WAYLAND_DISPLAY)
  );
}

/** Exit code when the user has to sign in before anything else can run. */
export const SIGN_IN_REQUIRED = 2;

/** Files holding the test account's email and password, for a machine without a display. */
export type CredentialFiles = { emailFile: string; passwordFile: string };

const NO_DISPLAY_SIGN_IN = (name: string) =>
  `This machine has no display, so the sign-in window can't open here. Run \`${name} login --remote\`: it opens the window on a virtual screen and prints a localhost port to show the user in your browser pane, where they sign in themselves (Saleor Cloud, Google, password). If the user prefers to hand over the test account's email and password, take them through a private secret prompt that delivers files (never in chat) and run \`${name} login --email-file <file> --password-file <file>\`. Until the user has signed in, stop the run: nothing else can be verified.`;

/** Reads one credential file; the value is only ever typed into the Dashboard's own form. */
function readCredential(file: string, label: string) {
  if (!fs.existsSync(file)) die(`The ${label} file ${file} doesn't exist.`);
  const value = fs.readFileSync(file, "utf8").replace(/\r?\n$/, "");

  if (!value) die(`The ${label} file ${file} is empty.`);

  return value;
}

export async function signIn(
  target: Target,
  signIns: SignIn[],
  credentials?: CredentialFiles,
  /** The window is streamed to the user (`login --remote`): tell them it's done before it closes. */
  streamed = false,
) {
  if (!credentials && !hasDisplay()) die(NO_DISPLAY_SIGN_IN(app().name), SIGN_IN_REQUIRED);
  const total = 1 + signIns.length;
  const { context, close } = await openBrowser({ headless: Boolean(credentials), target });

  // Stopping `login` (Ctrl-C) still saves the sessions signed in so far.
  for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.once(signal, () => void close().finally(() => process.exit(130)));
  }

  try {
    const page = context.pages()[0] ?? (await context.newPage());
    let token: string | undefined;

    page.on("request", (request) => {
      const value = request.headers()["authorization-bearer"];

      if (request.url().startsWith(target.saleorApiUrl) && isStaffToken(request, value))
        token = value;
    });
    await page.goto(target.dashboardUrl, { waitUntil: "domcontentloaded" });
    // Keep a Dashboard session that still works (the same check as `login --check`).
    await poll("the Dashboard's own requests", () => token, {
      timeoutMs: 20_000,
      intervalMs: 500,
    }).catch(() => undefined);
    if (token) {
      log("Dashboard: the session still works; keeping it");
    } else {
      // A broken session can still show the Dashboard and hide the sign-in form; sign it out.
      const userMenu = page.locator('[data-test-id="userMenu"]').first();

      if (await userMenu.isVisible().catch(() => false)) {
        await dismissPromos(page);
        await userMenu.click();
        await page.getByRole("menuitem", { name: /log out/i }).click();
      }
      await page.locator('input[type="password"]').first().waitFor({ timeout: 30_000 });
      fs.rmSync(staffTokenCache(target), { force: true });
      if (credentials) {
        // The Dashboard's own sign-in form, as the user would fill it.
        await page
          .locator('[data-test-id="email"]')
          .fill(readCredential(credentials.emailFile, "email"));
        await page
          .locator('[data-test-id="password"]')
          .fill(readCredential(credentials.passwordFile, "password"));
        await page.locator('[data-test-id="submit"]').click();
        log("Dashboard: submitted the sign-in form");
        await poll("the Dashboard sign-in", () => token, {
          timeoutMs: 60_000,
          intervalMs: 1_000,
        }).catch(async () => {
          // Text the Dashboard shows the user, so safe to repeat; never the values.
          const shown = await page
            .locator('[data-test-id="email"]')
            .locator("xpath=ancestor::form")
            .innerText()
            .catch(() => "");

          die(
            `The Dashboard didn't sign in with those credentials${
              shown ? `; the form says: ${shown.replace(/\s+/g, " ").trim().slice(0, 200)}` : ""
            }. Ask the user to check them.`,
          );
        });
      } else {
        log(
          `READY (1/${total}): paste the test account's email and password into the Dashboard sign-in in the helper's Chrome window. Waiting up to 15 minutes.`,
        );
        await poll("the Dashboard sign-in", () => token, {
          timeoutMs: 15 * 60_000,
          intervalMs: 5_000,
        }).catch(() => die("The Dashboard sign-in did not finish within 15 minutes."));
      }
    }
    const claims = JSON.parse(Buffer.from(token!.split(".")[1], "base64url").toString("utf8")) as {
      email: string;
    };

    log(`Dashboard: signed in as ${maskEmail(claims.email)}`);
    for (const [index, other] of signIns.entries()) {
      if (await other.isLive(page)) {
        log(`${other.label}: the session still works; keeping it`);
        continue;
      }
      if (credentials) {
        // Only the Dashboard's form takes credential files; other sign-ins need a window.
        log(
          `${other.label}: not signed in, and it needs a window. The features that need it are blocked on this machine.`,
        );
        process.exitCode = 1;
        continue;
      }
      log(`READY (${index + 2}/${total}): ${other.ready} Waiting up to 15 minutes.`);
      if (!(await other.waitFor(context, page))) {
        log(
          `The ${other.label} sign-in did not finish within 15 minutes; the Dashboard session is kept.`,
        );
        process.exitCode = 1;

        return;
      }
    }
    log(
      `signed in to ${["the Dashboard", ...signIns.map((s) => s.label)].join(
        " and ",
      )}; the profile keeps ${
        total > 1 ? (total === 2 ? "both sessions" : "every session") : "the session"
      }`,
    );
    if (streamed) {
      // The stream ends with the window; without this the viewer only says it lost the server.
      const page = context.pages()[0] ?? (await context.newPage());

      await page.setContent(
        `<body style="font: 24px system-ui; display: grid; place-items: center; height: 90vh; margin: 0"><p>Signed in. This view closes in a few seconds.</p></body>`,
      );
      await page.waitForTimeout(4_000);
    }
  } finally {
    await close();
  }
}

/** `login --check`: exit 2 without a Dashboard session; one line per other sign-in. */
export async function checkSignIn(target: Target, signIns: SignIn[]) {
  const notSignedIn = () =>
    die(
      hasDisplay()
        ? `Not signed in. Stop and ask the user to run \`${
            app().name
          } login\` and sign in; nothing else in the run can be verified until then.`
        : `Not signed in. ${NO_DISPLAY_SIGN_IN(app().name)}`,
      SIGN_IN_REQUIRED,
    );

  // No profile and no saved session: nothing to check, so don't spend 30 s loading the Dashboard.
  if (!fs.existsSync(app().profileDir) && !fs.existsSync(app().sessionCookies)) notSignedIn();
  const { context, close } = await openBrowser({ headless: true, target });

  try {
    const token = await captureDashboardToken(
      context.pages()[0] ?? (await context.newPage()),
      target,
      30_000,
    );

    if (!token) notSignedIn();
    log(`signed in to ${target.dashboardUrl}`);
    for (const other of signIns) log(other.checkLine(await other.isLive(context.pages()[0])));
  } finally {
    await close();
  }
}

// ---------------------------------------------------------------------------------------------
// Dashboard navigation and the app iframe.

export function dashboardPath(state: RunState, sub: string) {
  return new URL(sub.replace(/^\//, ""), state.target.dashboardUrl).toString();
}

type AppPage = Extract<ViewSpec, { kind: "app-page" }>;

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Extension mounts that get a view of their own; the rest are entry points only. */
const VIEW_MOUNTS = new Set(["HOMEPAGE_WIDGETS", "SEARCH_ACTION"]);

/**
 * The views the live manifest gives: the app page, every home widget, and every command menu
 * action. Other extension mounts (product, order, navigation) are entry points `report` lists until
 * a scenario exercises them.
 */
function manifestViews(): Record<string, ViewSpec> {
  const manifest = app().manifest;

  if (!manifest) return {};
  const views: Record<string, ViewSpec> = { app: { kind: "app-page", entryPoint: "app-page" } };

  for (const extension of manifest.extensions) {
    if (extension.mount === "HOMEPAGE_WIDGETS") {
      const key = `widget-${slugify(extension.label)}`;

      views[key] = {
        kind: "home-widget",
        entryPoint: key,
        path: new URL(extension.url, manifest.appUrl).pathname,
      };
    } else if (extension.mount === "SEARCH_ACTION") {
      const key = `command-${slugify(extension.label)}`;

      views[key] = { kind: "command-menu", entryPoint: key, query: extension.label };
    }
  }

  return views;
}

/** Entry points for extension mounts that have no view of their own. */
export function extensionEntryPoints(): string[] {
  return (app().manifest?.extensions ?? [])
    .filter((extension) => !VIEW_MOUNTS.has(extension.mount))
    .map((extension) => `extension-${slugify(extension.mount)}-${slugify(extension.label)}`);
}

/** The manifest's views, then the app's own, which win on a shared key. */
export function appViews(): Record<string, ViewSpec> {
  return { ...manifestViews(), ...app().config.views };
}

export function appPages(): [string, AppPage][] {
  return Object.entries(appViews()).filter(
    (entry): entry is [string, AppPage] => entry[1].kind === "app-page",
  );
}

/** The app page inside the Dashboard; other pages open through the app's own navigation. */
export async function openApp(page: Page, state: RunState, view?: string) {
  if (!state.appId) die("No installation in this run.");
  const pages = appPages();
  const [defaultView] = pages[0] ?? die("The app config has no app-page view.");
  const name = view ?? defaultView;
  const spec = pages.find(([key]) => key === name)?.[1];

  if (!spec) die(`${name} is not an app page (${pages.map(([key]) => key).join(", ")}).`);
  await page.goto(dashboardPath(state, `extensions/app/${encodeURIComponent(state.appId)}`), {
    waitUntil: "domcontentloaded",
  });
  const frame = await appFrame(page, state);

  if (name !== defaultView && spec.nav) {
    await frame
      .getByRole("button", { name: spec.nav })
      .or(frame.getByRole("link", { name: spec.nav }))
      .first()
      .click();
    if (spec.url) await frame.waitForURL(spec.url, { timeout: 30_000 }).catch(() => undefined);
  }
  await page.waitForTimeout(1_500);

  return frame;
}

/**
 * The Dashboard can replace the iframe while it loads (a new token after install), and the app's
 * first `POST /api/register` can take over 15 s on a Cloud sandbox. A frame picked too early
 * detaches and never renders, so wait up to 90 s for one that is attached and shows content.
 */
async function appFrame(page: Page, state: RunState): Promise<Frame> {
  const origin = state.tunnel ? new URL(state.tunnel.url).origin : "";

  return poll(
    "the app iframe to render",
    async () => {
      const frame = page
        .frames()
        .find(
          (candidate) =>
            !candidate.isDetached() &&
            candidate !== page.mainFrame() &&
            candidate.url().startsWith(origin),
        );

      if (!frame) return undefined;
      const rendered = await frame
        .locator("main, [role=tab], [role=group], h1, h2")
        .first()
        .isVisible()
        .catch(() => false);

      return rendered ? frame : undefined;
    },
    { timeoutMs: 90_000, intervalMs: 500 },
  );
}

// ---------------------------------------------------------------------------------------------
// Installations (V6) and the sweep of this app's own (V2, V21).

export type InstalledApp = {
  id: string;
  identifier: string | null;
  name: string;
  isActive: boolean;
  appUrl: string | null;
  manifestUrl: string | null;
  permissions: { code: string }[];
  extensions: { identifier: string; mountName: string; url: string }[];
};

const APP_FIELDS =
  "id identifier name isActive appUrl manifestUrl permissions{code} extensions{identifier mountName url}";

export async function listApps(state: RunState): Promise<InstalledApp[]> {
  const data = await gqlAs(state, "staff", `{apps(first:100){edges{node{${APP_FIELDS}}}}}`);

  return (data.apps as { edges: { node: InstalledApp }[] }).edges.map(({ node }) => node);
}

async function failedInstallations(state: RunState) {
  const data = await gqlAs(state, "staff", `{appsInstallations{id appName status manifestUrl}}`);

  return data.appsInstallations as {
    id: string;
    appName: string;
    status: string;
    manifestUrl: string;
  }[];
}

/** Other installations of this app's identifier go before install. Other apps stay. */
export async function sweepInstallations(state: RunState) {
  const identifier = appIdentifier();
  const name = appName();

  for (const installed of await listApps(state)) {
    if (installed.identifier === identifier) {
      log(
        `removing installation ${installed.name} (${installed.id}, ${
          installed.identifier ?? "no identifier"
        }, ${installed.appUrl ?? ""})`,
      );
      await gqlAs(
        state,
        "staff",
        `mutation($id:ID!){appDelete(id:$id){errors{field code message}}}`,
        { id: installed.id },
      );
    }
  }
  for (const installation of await failedInstallations(state)) {
    if (installation.appName === name) {
      log(`removing installation attempt ${installation.appName} (${installation.status})`);
      await gqlAs(
        state,
        "staff",
        `mutation($id:ID!){appDeleteFailedInstallation(id:$id){errors{field code message}}}`,
        { id: installation.id },
      ).catch((error) => log(`  could not remove: ${String(error)}`));
    }
  }
}

/** Extensions → Installed → Add Extension → Install from manifest. There is no install deep link. */
export async function installThroughDashboard(state: RunState, page: Page) {
  const manifestUrl = `${state.tunnel!.url}/api/manifest`;

  await page.goto(dashboardPath(state, "extensions/installed"), { waitUntil: "domcontentloaded" });
  await page
    .getByRole("button", { name: /add extension/i })
    .first()
    .click({ timeout: 60_000 });
  await page
    .getByText(/install from manifest/i)
    .first()
    .click();
  const input = page
    .getByRole("textbox", { name: /manifest/i })
    .or(page.locator('input[name="manifestUrl"], input[placeholder*="manifest" i]'))
    .first();

  await input.fill(manifestUrl);
  /*
   * The Dashboard fetches the manifest and shows the review on the same page. Newer Dashboards
   * show an "External app" review whose Install stays disabled until "I trust <host>" is ticked.
   */
  const trust = page.getByRole("checkbox", {
    name: `I trust ${new URL(state.tunnel!.url).host}`,
  });

  await page
    .getByText(/you are about to install/i)
    .first()
    .or(trust)
    .first()
    .waitFor({ timeout: 90_000 });
  await capture(state, page, "install-review", {
    feature: "install",
    entryPoint: "dashboard-install",
  });
  if (await trust.count()) await trust.check();
  await page
    .getByRole("button", { name: /^install$/i })
    .last()
    .click();
  await page
    .getByText(/extension installed/i)
    .first()
    .waitFor({ timeout: 120_000 })
    .catch(() => undefined);
  const installed = await poll(
    "the installation to become active",
    async () => (await listApps(state)).find((a) => a.identifier === appIdentifier() && a.isActive),
    { timeoutMs: 180_000, intervalMs: 3_000 },
  );

  state.appId = installed.id;
  state.appIds.push(installed.id);
  saveState(state);
  await page.waitForTimeout(2_000);
  await capture(state, page, "install-done", {
    feature: "install",
    entryPoint: "dashboard-install",
  });
  log(`installed ${installed.name} as ${installed.id}`);

  return installed;
}

/** Uninstalls as a merchant does: the app page → Manage extension → Delete, then confirm. */
export async function uninstallThroughDashboard(state: RunState, page: Page, appId: string) {
  await page.goto(dashboardPath(state, `extensions/app/${encodeURIComponent(appId)}`), {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("button", { name: /manage extension/i }).click({ timeout: 60_000 });
  // Newer Dashboards move Delete into the page header's "More actions" menu.
  const deleteButton = page.getByRole("button", { name: /delete|uninstall/i }).first();
  const moreActions = page.getByRole("button", { name: /more actions/i });

  await deleteButton.or(moreActions).first().waitFor({ timeout: 60_000 });
  if (await moreActions.count()) {
    await moreActions.click();
    await page.getByRole("menuitem", { name: /delete|uninstall/i }).click({ timeout: 30_000 });
  } else {
    await deleteButton.click();
  }
  await capture(state, page, "reinstall-confirm", {
    feature: "install",
    entryPoint: "extensions-installed",
  });
  await page
    .getByRole("dialog")
    .getByRole("button", { name: /delete|uninstall/i })
    .last()
    .click();
  await poll(
    "the old installation to disappear",
    async () => !(await listApps(state)).some((a) => a.id === appId),
    { timeoutMs: 120_000 },
  );
  await capture(state, page, "reinstall-removed", {
    feature: "install",
    entryPoint: "extensions-installed",
  });
}

// ---------------------------------------------------------------------------------------------
// Identity (V9).

export async function recordIdentity(state: RunState) {
  const data = await gqlAs(
    state,
    "staff",
    `{me{email firstName lastName userPermissions{code} permissionGroups{name}} shop{version}}`,
  );
  const me = data.me as {
    email: string;
    firstName: string;
    lastName: string;
    userPermissions: { code: string }[];
    permissionGroups: { name: string }[];
  };
  const userPermissions = me.userPermissions.map(({ code }) => code);

  state.identity = {
    email: me.email,
    maskedEmail: maskEmail(me.email),
    name: [me.firstName, me.lastName].filter(Boolean).join(" "),
    userPermissions,
    groups: me.permissionGroups.map(({ name }) => name),
    saleorVersion: (data.shop as { version: string }).version,
    isSuperuserLike: me.permissionGroups.length > 1,
  };
  saveState(state);
  writeJson(path.join(state.runDir, "identity.json"), {
    email: state.identity.maskedEmail,
    groups: state.identity.groups,
    userPermissions,
    saleorVersion: state.identity.saleorVersion,
  });
}

// ---------------------------------------------------------------------------------------------
// The limited staff member (V9): a run-tagged group with the app config's permissions.

export async function createLimitedStaff(state: RunState, permissions: string[]) {
  const staffTok = await staffToken(state.target);
  const label = `${app().prefix}-${state.runId}`;
  // A seed app receives STAFF_SET_PASSWORD_REQUESTED, whose payload carries the set-password token.
  const seed = await rawGql(
    state.target.saleorApiUrl,
    staffTok,
    `mutation($input:AppInput!){appCreate(input:$input){authToken app{id} errors{field code message}}}`,
    {
      input: {
        name: `${label} seed`,
        permissions: [...new Set(["MANAGE_STAFF", "MANAGE_USERS", ...permissions])],
      },
    },
  );
  const seedApp = seed.appCreate as { authToken: string; app: { id: string } };

  state.seedApp = { id: seedApp.app.id, token: seedApp.authToken };
  state.created.push({ kind: "app", id: seedApp.app.id, label: `${label} seed` });
  saveState(state);

  const group = await rawGql(
    state.target.saleorApiUrl,
    staffTok,
    `mutation($input:PermissionGroupCreateInput!){permissionGroupCreate(input:$input){group{id} errors{field code message}}}`,
    {
      input: {
        name: `${label} limited`,
        addPermissions: permissions,
        restrictedAccessToChannels: false,
      },
    },
  );
  const groupId = (group.permissionGroupCreate as { group: { id: string } }).group.id;

  state.created.push({ kind: "permissionGroup", id: groupId, label: `${label} limited` });
  saveState(state);

  const email = `${label}@example.com`;
  const password = randomBytes(18).toString("base64url");
  const token = await catchSetPasswordToken(state, staffTok, email, groupId);

  state.created.push({ kind: "staff", id: token.userId, label: email });
  await rawGql(
    state.target.saleorApiUrl,
    undefined,
    `mutation($e:String!,$t:String!,$p:String!){setPassword(email:$e,token:$t,password:$p){errors{field code message}}}`,
    { e: email, t: token.token, p: password },
  );
  state.limited = { email, password, userId: token.userId, groupId, permissions };
  saveState(state);
  log(`created limited staff ${email} in group "${label} limited" (${permissions.join(", ")})`);
}

/**
 * Receives the seed app's STAFF_SET_PASSWORD_REQUESTED delivery on a local port behind a second
 * quick tunnel, then creates the staff member so Saleor sends it.
 */
async function catchSetPasswordToken(
  state: RunState,
  staffTok: string,
  email: string,
  groupId: string,
) {
  const port = app().config.ports.catcher;
  let received: { token: string; userId: string } | undefined;
  const server = http.createServer((request, response) => {
    let body = "";

    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      try {
        const payload = JSON.parse(body) as {
          token?: string;
          user?: { id: string; email: string };
        };

        if (payload.token && payload.user?.email === email)
          received = { token: payload.token, userId: payload.user.id };
      } catch {
        // not ours
      }
      response.writeHead(200).end("ok");
    });
  });

  await new Promise<void>((resolve) => server.listen(port, "127.0.0.1", resolve));
  const tunnelName = processName(state.runId, "catcher");

  try {
    const { url } = await quickTunnel(tunnelName, `http://127.0.0.1:${port}`, "catcher tunnel");

    await rawGql(
      state.target.saleorApiUrl,
      state.seedApp!.token,
      `mutation($input:WebhookCreateInput!){webhookCreate(input:$input){webhook{id} errors{field code message}}}`,
      {
        input: {
          name: `${app().prefix}-${state.runId} set-password`,
          targetUrl: url,
          isActive: true,
          query:
            "subscription { event { ... on StaffSetPasswordRequested { token user { id email } } } }",
          asyncEvents: ["STAFF_SET_PASSWORD_REQUESTED"],
        },
      },
    );
    await rawGql(
      state.target.saleorApiUrl,
      staffTok,
      `mutation($input:StaffCreateInput!){staffCreate(input:$input){user{id} errors{field code message}}}`,
      {
        input: {
          email,
          firstName: "Limited",
          lastName: `Staff ${state.runId}`,
          isActive: true,
          addGroups: [groupId],
          redirectUrl: state.target.dashboardUrl,
        },
      },
    );

    return await poll("the STAFF_SET_PASSWORD_REQUESTED delivery", () => received, {
      timeoutMs: 180_000,
      intervalMs: 1_000,
    });
  } finally {
    server.close();
    stopProcess(tunnelName);
  }
}

/** A non-persistent Chrome context signed in as the limited staff member, by email and password. */
export async function limitedBrowser(
  state: RunState,
  { width = 1280, height = 1000, deviceScaleFactor, theme }: BrowserSize = {},
) {
  if (!state.limited) die("No limited staff member in this run.");
  const { chromium } = playwright();
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: state.tunnel ? [`--host-resolver-rules=MAP ${state.tunnel.host} ${state.tunnel.ip}`] : [],
  });
  const context = await browser.newContext({
    viewport: { width, height },
    ...(deviceScaleFactor ? { deviceScaleFactor } : {}),
    colorScheme: theme ?? "light",
  });
  const page = await context.newPage();

  await page.goto(state.target.dashboardUrl, { waitUntil: "domcontentloaded" });
  await page
    .locator('input[name="email"], input[type="email"]')
    .first()
    .fill(state.limited.email, { timeout: 60_000 });
  await page
    .locator('input[name="password"], input[type="password"]')
    .first()
    .fill(state.limited.password);
  await page
    .getByRole("button", { name: /^sign in$/i })
    .first()
    .click();
  await poll(
    "the limited staff member's Dashboard session",
    async () => {
      const signedIn = await page
        .evaluate(() => Boolean(localStorage.getItem("_saleorRefreshToken")))
        .catch(() => false);
      const formGone = !(await page
        .locator('input[type="password"]')
        .first()
        .isVisible()
        .catch(() => false));

      return signedIn && formGone;
    },
    { timeoutMs: 60_000, intervalMs: 1_000 },
  );

  return { context, page, close: () => browser.close() };
}

// ---------------------------------------------------------------------------------------------
// Views (V13, V16).

const KIND_ORDER: Record<ViewSpec["kind"] | "extensions-installed", number> = {
  "app-page": 0,
  "home-widget": 1,
  "command-menu": 2,
  "extensions-installed": 3,
  public: 4,
};

export type ResolvedView = ViewSpec | { kind: "extensions-installed"; entryPoint: string };

/** Every view `view` can capture: the app's, plus Extensions → Installed. */
export function allViews(): [string, ResolvedView][] {
  const views: [string, ResolvedView][] = [
    ...Object.entries(appViews()),
    ["extensions-installed", { kind: "extensions-installed", entryPoint: "extensions-installed" }],
  ];

  return views.sort((a, b) => KIND_ORDER[a[1].kind] - KIND_ORDER[b[1].kind]);
}

export async function showView(state: RunState, page: Page, name: string) {
  const spec = allViews().find(([key]) => key === name)?.[1];

  if (!spec) die(`No view ${name}.`);
  if (spec.kind === "app-page") {
    await openApp(page, state, name);
  } else if (spec.kind === "home-widget") {
    await page.goto(state.target.dashboardUrl, { waitUntil: "domcontentloaded" });
    const origin = new URL(state.tunnel!.url).origin;
    // Home opens on a full-page widget (Saleor Pulse) when one is installed; the rest sit under "Widgets".
    const widgetsTab = page.getByText(/^widgets$/i).first();

    if (
      await widgetsTab.waitFor({ state: "visible", timeout: 15_000 }).then(
        () => true,
        () => false,
      )
    )
      await widgetsTab.click();
    await poll(
      "the home widget iframe",
      () => page.frames().find((f) => f.url().startsWith(`${origin}${spec.path}`)),
      { timeoutMs: 90_000, intervalMs: 500 },
    );
    await page.waitForTimeout(3_000);
  } else if (spec.kind === "command-menu") {
    // Home redirects to its full-page widget after load and closes the menu; use a page that stays put.
    await page.goto(dashboardPath(state, "extensions/installed"), { waitUntil: "load" });
    await page.locator('[data-test-id="userMenu"]').first().waitFor({ timeout: 60_000 });
    await page.waitForLoadState("networkidle", { timeout: 30_000 }).catch(() => undefined);
    await page.keyboard.press(process.platform === "darwin" ? "Meta+K" : "Control+K");
    await page.keyboard.type(spec.query, { delay: 50 });
    await page.waitForTimeout(1_500);
  } else if (spec.kind === "extensions-installed") {
    await page.goto(dashboardPath(state, "extensions/installed"), {
      waitUntil: "domcontentloaded",
    });
    await page
      .getByText(new RegExp(escapeRegex(appName()), "i"))
      .first()
      .waitFor({ timeout: 60_000 });
  } else {
    await page.goto(`${state.tunnel!.url}${spec.path}`, { waitUntil: "load" });
  }
}

/** A page in the helper's profile as the signed-in staff user, or as the limited staff member. */
export type BrowserSize = {
  width?: number;
  height?: number;
  deviceScaleFactor?: number;
  theme?: "light" | "dark";
};

export async function openSession(
  state: RunState,
  { as, headless, ...size }: BrowserSize & { as: "staff" | "limited"; headless: boolean },
): Promise<{ page: Page; close: () => Promise<void> }> {
  if (as === "limited") return limitedBrowser(state, size);
  const { context, close } = await openBrowser({
    headless,
    target: state.target,
    tunnel: state.tunnel,
    ...size,
  });

  return { page: context.pages()[0] ?? (await context.newPage()), close };
}

/** Captures a view at 1280 and 1920 px, light and dark, optionally with its reload and away-and-back. */
export async function captureView(
  state: RunState,
  name: string,
  { lifecycle, as, prefix }: { lifecycle: boolean; as: "staff" | "limited"; prefix?: string },
) {
  const spec = allViews().find(([key]) => key === name)?.[1];

  if (!spec) die(`No view ${name}.`);
  const label = prefix ?? "view";
  const meta = { feature: name, entryPoint: spec.entryPoint };
  const files: string[] = [];

  for (const width of [1280, 1920]) {
    for (const theme of ["light", "dark"] as const) {
      const session = await openSession(state, { as, headless: true, width, theme });
      const { page } = session;

      try {
        if (spec.kind !== "public") await ensureDashboardTheme(page, state, theme);
        if (as === "limited" && spec.kind === "app-page" && spec.hiddenForLimited && spec.nav) {
          // The limited member must stay on the app's first page with no control for this one.
          const frame = await openApp(page, state);
          const buttons = await frame
            .getByRole("button", { name: spec.nav })
            .or(frame.getByRole("link", { name: spec.nav }))
            .count();

          if (buttons) throw new Error(`The limited staff member sees a ${name} control.`);
          files.push(
            await capture(state, page, `${label}-${name}-limited-absent-${width}-${theme}`, meta),
          );
          continue;
        }
        await showView(state, page, name);
        files.push(
          await capture(
            state,
            page,
            `${label}-${name}${as === "limited" ? "-limited" : ""}-${width}-${theme}`,
            meta,
          ),
        );
        if (lifecycle && width === 1280 && theme === "light") {
          await page.reload({ waitUntil: "domcontentloaded" });
          await page.waitForTimeout(4_000);
          files.push(await capture(state, page, `${label}-${name}-reload`, meta));
          await page.goto(state.target.dashboardUrl, { waitUntil: "domcontentloaded" });
          await page.waitForTimeout(2_000);
          await page.goBack({ waitUntil: "domcontentloaded" });
          await page.waitForTimeout(4_000);
          files.push(await capture(state, page, `${label}-${name}-away-and-back`, meta));
        }
      } catch (error) {
        files.push(
          await capture(state, page, `failure-${name}-${width}-${theme}`, meta).catch(() => ""),
        );
        throw error;
      } finally {
        await session.close();
      }
    }
  }

  return files;
}
