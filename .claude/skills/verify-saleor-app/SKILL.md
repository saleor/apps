---
name: verify-saleor-app
description: 'Verify any Saleor app in this monorepo (apps/<app>) end to end on the Saleor Cloud sandbox. One helper, `verify-saleor-app <app>`, works out the app''s package, store, env, ports and Dashboard surfaces from its code and live manifest, serves the checkout behind a quick tunnel, installs it through the Dashboard, proves new code on data the previous release saved, and drives the Dashboard like a merchant, with screenshots, videos and a review page as evidence. Use it to prove a change to any app works for a merchant or shopper: app pages, home widgets, extensions, payment or tax flows through a test client, provider webhooks, upgrades.'
---

# Verify a Saleor app

`verify-saleor-app <app>` serves the app behind a quick tunnel, installs it on the Saleor Cloud sandbox through the Dashboard, and drives it like a merchant. It infers what it needs from the app's code and live manifest. `apps/<app>/verify/` holds only what inference can't know. Follow [`verification-rules.md`](verification-rules.md) (V1–V21) on every run.

```bash
V=".claude/skills/verify-saleor-app/scripts/verify-saleor-app <app>"   # <app>: stripe, apps/stripe or saleor-app-payment-stripe
$V config                 # what the helper inferred, and the app's overrides
$V login --check          # exit 2: ask the user to run `$V login` and sign in
$V up                     # serve the checkout; or: $V up --from  (newest <package>@* tag)
$V doctor                 # before every drive
$V exec <snippet> …       # drive a feature
$V record <snippet> …     # the same snippet as a video, for interactive flows and PR proof
$V view <view> [--lifecycle] [--as limited]
$V upgrade                # after `up --from`: the checkout on the same data
$V scenario <id> passed|failed|blocked --evidence <file> --entry <entry point>
$V report
$V review                 # the review page over the run's evidence
$V down                   # always; evidence stays
```

## Sign in first

Run `$V login --check` before anything else in a run, before reading the app or starting setup. Every live check goes through the signed-in Dashboard, so without a session nothing can be verified:

- **Exit 0:** signed in; continue.
- **Exit 2:** tell the user at once and run `$V login`; they sign in at each `READY` line. If the user can't sign in now, stop the run there and say why. Don't go on with the parts that don't need a sign-in (static reads, unit tests, booting the app) and present them as a verification.

**On a machine without a display (a VM),** `login` can't open its window there. Use one of these:

- `$V login --remote` (preferred): opens the same Chrome window on a virtual screen and prints a localhost port and path. Show it to the user in your browser pane (in T3, a preview of that environment port); without one, the user forwards the port over SSH. They sign in themselves with any method (password, Saleor Cloud, Google), so no credentials pass through you. It needs `Xvfb`, `x11vnc`, `websockify` and noVNC, and everything stops when `login` ends.
- `$V login --email-file <f> --password-file <f>`: fills the Dashboard's sign-in form in headless Chrome. Only when the user chooses to hand over the test account, and only through a private secret prompt that delivers files, never in chat. It can't do a Saleor Cloud or SSO sign-in, or an extra sign-in such as staff OAuth.

Once the session is saved, every later command runs headless on that machine.

`login` and `login --check` also name provider credentials the app declares (`providerCredentials`) but `~/.config/verify-saleor/<app>.env` lacks, so ask for those in the same visit.

## Read the app

Once signed in and before `up`, read `apps/<app>/verify/` if it exists, then `$V config`. Then answer these from the code, each with a file path:

- **Surfaces.** App pages (the routes the Dashboard iframe loads), extensions in the manifest (home widgets, product and order page mounts, navigation), sync webhooks a storefront triggers (payment gateway, taxes, shipping), async webhooks, provider callbacks, crons, protocol endpoints.
- **The business flow and its client.** What a merchant or shopper does to get value, and the real client that triggers it: the Dashboard, `apps/payment-apps-testclient` for payment apps (check it supports this gateway), an MCP client, a storefront call.
- **The provider.** Which third party the app talks to (Stripe, Square, AvaTax, Algolia, SMTP, …), how its test mode works, and how to read its side of a flow independently: the provider's sandbox API or dashboard, using the test credentials in `~/.config/verify-saleor/<app>.env`. A provider-side read is often the strongest proof (V11): a Stripe PaymentIntent, a Square payment, an AvaTax transaction.
- **Stored data.** What the app saves, so an upgrade check (V7) configures it on the release first.

Pick scenarios from the user's request; without one, cover installation, the main business flow, and the changed behavior. State them with `$V scenario announce` before driving.

## What lives next to the app

`apps/<app>/verify/` is optional. It holds only what a cold reader can't infer from the code:

| File                    | Holds                                                                                                                                                                           |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `notes.md`              | what earlier runs learned: provider sandbox quirks, the test inputs that trigger a decline or a refund, a precondition the sandbox lacks, a flow that needs a step the UI hides |
| `config.mts`            | `defineVerifyOverrides({...})` from `.claude/skills/verify-saleor-app/lib/index.mts`: only the keys whose inferred value is wrong, each with a one-line comment on why          |
| `snippets/*.mts`        | `exec` and `record` snippets worth keeping, such as a full checkout through the test client                                                                                     |
| `features/<feature>.md` | the app's feature map, in the [feature-file contract](features/README.md), when coverage should stay the same from run to run                                                   |

When a run teaches you something inference didn't, write it there in the same change, and keep each fact once. Don't restate the code or this skill.

## Configuration

- **Target (V1).** Every verify helper shares `~/.config/verify-saleor/config.json` with saleor-dashboard's `verify-dashboard`:

  ```json
  {
    "target": "cloud",
    "cloud": {
      "saleorApiUrl": "https://<env>.saleor.cloud/graphql/",
      "dashboardUrl": "…",
      "cloudLogin": "password"
    },
    "local": { "saleorVersion": "3.23" }
  }
  ```

  The default is the Cloud sandbox. When the file is missing, the helper stops: ask the user for the sandbox's GraphQL URL and write it. That is the only question setup asks.

- **Local target.** `--target local` overrides the config for one run, but **it isn't implemented**: the helper signs in only through the Cloud Dashboard, so `up --target local` stops with that message. Building it means local sign-in as the `@saleor/e2e-saleor` admin, plus starting that stack with the `dashboard` profile on `ports.saleor` and `ports.dashboard`. A local run reports Cloud-only paths as `blocked on local`.
- **Providers (V17).** Test-mode credentials go in `~/.config/verify-saleor/<app>.env` (mode 600). The helper loads them into its own env (snippets and app commands read them) and into the app's. Without them, the features that need the provider are blocked; dummy values never stand in.
- **Browser.** The helper drives its own Google Chrome through Playwright (`channel: "chrome"`) with one persistent profile for every app, in `~/.cache/verify-saleor/chrome-profile`, so one sign-in serves them all. Two apps' commands can't hold the profile at the same moment; the second one stops and says so. For a look by hand, use the harness's built-in browser. Never use the user's main browser or its profile.

## Sandbox authority (V2)

The sandbox is disposable. Without asking:

- install and uninstall this app's installations (its manifest identifier), including ones other runs left. Other apps' installations stay, even on dead quick tunnels: `doctor` lists them for the user,
- grant app permissions,
- create staff users and permission groups,
- create and delete data, and make test-mode provider calls.

Report what you changed. The machine isn't the sandbox: the helper stops only its own processes (`verify-<app>-<run>-*`) and refuses when anything else holds one of its ports. Ask the user before stopping that process.

## What a run is

| Piece                                                                                                             | Where                                                                                                                                                      | Owner                  |
| ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| The app (`next dev`, or `next build && next start` with `--build`)                                                | process `verify-<app>-<run>-app` on `ports.app`, from the checkout or `/tmp/verify-saleor-app/<app>/<run>/worktrees/<tag>`                                 | helper                 |
| Quick tunnel                                                                                                      | process `verify-<app>-<run>-tunnel`, `https://<random>.trycloudflare.com`, pinned to its 1.1.1.1 address                                                   | helper                 |
| The app's store (the APL and everything else it saves)                                                            | Docker `verify-<app>-<run>-dynamodb`: DynamoDB Local with one PK/SK table per `DYNAMODB_*_TABLE_NAME` the app reads                                        | helper                 |
| Env (production's APL, `ALLOWED_DOMAIN_PATTERN` = the sandbox only, tunnel URLs, the app's per-run secrets)       | `/tmp/verify-saleor-app/<app>/<run>/app.env` (600), removed by `down`                                                                                      | helper                 |
| Installation                                                                                                      | the sandbox, through Extensions → Installed → Add Extension → Install from manifest                                                                        | helper                 |
| Limited staff `verify-<app>-<run>@example.com` in group `verify-<app>-<run> limited` (when `limitedStaff` is set) | the sandbox. Its password is set through a run-tagged seed app's `STAFF_SET_PASSWORD_REQUESTED` webhook, caught behind a second tunnel on `ports.catcher`. | helper                 |
| Lock                                                                                                              | `~/.cache/verify-saleor/locks/<host>--<package>.json`                                                                                                      | helper                 |
| Run state and evidence                                                                                            | `/tmp/verify-saleor-app/<app>/<run>/` (`state.json` with the ports and the live manifest, `identity.json`, `scenarios.json`, `evidence/`, `report-*.md`)   | helper; evidence stays |
| Dashboard and other sign-in sessions                                                                              | `~/.cache/verify-saleor/chrome-profile` and `session-cookies.json`                                                                                         | the user signs in once |

## Commands

The same commands on every target. App commands (`mcp`, `connect`, `gateway`, `webhook`, …) come from the config's `commands`.

| Command                                                                                                | Does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `login [--check] [--remote \| --email-file <f> --password-file <f>]`                                   | Cloud only. Opens the helper's browser on the Dashboard; the user signs in there once. When the app has its own Cloud sign-in (`signIns`, e.g. staff OAuth), `login` opens it next in the same window, so every sign-in happens in one sitting. The helper prints `READY (n/m)` at each and waits for the session. `--remote` puts that window on a virtual screen streamed over localhost, for a machine without a display. `--email-file`/`--password-file` fill the Dashboard form in headless Chrome; the values are typed only into that form and never logged or stored. A session that still works is kept; `login` signs out only a Dashboard session that fails the check. `--check` exits 2 without a Dashboard session. Both name missing provider credentials. |
| `up [--from [<ref>]] [--build]`                                                                        | Takes the lock (V3), reclaims a dead lock and sweeps its leftovers, stops this helper's stale processes, and refuses a port another process holds. Removes this app's other installations (V21); other apps' stay. Starts the store, the tunnel and the app as the helper's processes, records the identity (V9), installs through the Dashboard (V6) and captures `install-review`, `install-done` and `first-run-<view>` for every app page and home widget. Then creates the limited staff member. `--from` serves a release from a git worktree, the newest `<package>@*` tag unless a ref or alias is given; `--build` serves `next start` (V4).                                                                                                                      |
| `upgrade`                                                                                              | After `up --from`: snapshots shapes, runs the checkout's deploy step against the run's store, then serves the checkout on the same store, secrets, tunnel and installation. Writes `upgrade-shapes-before`, `-after` and `upgrade-manifest-drift` (V7).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `doctor`                                                                                               | Read-only. Checks the revision, the process on the app port, the store, the manifest through the tunnel with no cookies (V5), installation, permissions and manifest drift, identity (V9), the limited member, deviations from production (V4), dead-tunnel installations (V21), whether an upgrade check is required (V7), and the release tags. Exit 1 on any `fail`.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `view <view> [--lifecycle] [--as limited]`                                                             | Captures a view at 1280 and 1920 px, light and dark (V16). `--lifecycle` adds a reload and an away-and-back capture (V13). With `--as limited`, a page marked `hiddenForLimited` must show no control for it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `gql`, `exec <snippet>`                                                                                | `gql` seeds data and reads side effects, as `staff`, `seed` or `limited`. `exec` runs a snippet from `apps/<app>/verify/snippets/` (or any path) in the helper's Chrome with `page`, `state`, `args`, `openApp()`, `capture()`, `poll()`, `gql()`, `evidence()`, `log` and the app's `snippetExtras`. A snippet importing app source is refused (V10).                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `reinstall`                                                                                            | Uninstalls through the Dashboard (Manage extension → Delete) and installs again, keeping the server and store (V8).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `report`                                                                                               | Lists each scenario with its outcome, class, target, evidence and revision. Exit 1 on scenarios announced with no outcome, passes without evidence, non-live classes in live slots, and stale evidence. Lists unexercised entry points (V18, V20).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `down`                                                                                                 | Removes run-tagged Saleor objects, the installation, the processes, containers and `--from` worktrees, restores `AGENTS.md`, deletes the run's secrets, and releases the lock. Evidence stays.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `record <snippet> [--name] [--caption] [--size 1280x800] [--theme light\|dark] [--gif] [--as limited]` | Runs a snippet like `exec` and records it with [`@saleor/verify-kit`](../../packages/verify-kit): a 2× H.264 MP4 and poster with a visible cursor. The snippet also gets `step(caption)`, `pause(ms)`, `hide()` and `show()`; the video starts at the first `step()` or `show()`, so sign-in and loading are cut. Needs `ffmpeg`.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `review [--port] [--wait] [--dir <evidence>]`                                                          | Serves verify-dashboard's review page over the run's evidence (detached; `down` stops it) and prints its URL: videos, Before/After pairs with slider and pixel diff, then screenshots. Clicking an image pins a note to the element under it, app iframes included; **Copy fix prompt** writes `feedback.json`, `feedback.md` and crops. `--wait` blocks until then; `--dir` serves a stopped run's evidence.                                                                                                                                                                                                                                                                                                                                                              |

Also: `snapshot <label>` (key and field names per record kind), `dynamo scan [--kind <SK prefix>]` (the stored items, redacted), `dynamo delete --pk <pk> --sk <sk>` and `dynamo put --file <saved>` (setup only, V10: remove a record to put the app in a broken state, then restore it; the removed item waits in the run directory, mode 600, until `put` or `down`), `scenario announce <id…>`, `logs [--grep <text>]` (the process on the app port now), and `<cmd> 2>&1 | $V evidence <name>` (a command's output as redacted evidence).

## Launch

1. Sign in first (above). An extra sign-in (`signIns`, such as staff OAuth) is narrower: without it, everything except the features that need it still runs, and those are `blocked`. Ask once; don't loop on sign-in windows.
2. `$V up [--from [<ref>]] [--build]`. A `--from` worktree runs `pnpm install` the first time per tag.
3. After a failed `up` or drive, run `$V down` before retrying.

## Doctor

Run `$V doctor` before every drive and fix every `fail` line. `info` lines are deviations from production; `warn` lines are findings to report (several groups, manifest drift, dead-tunnel installations, `upgrade check required`).

## Drive

Start from `apps/<app>/verify/features/` when it exists, else from the surfaces you found, following the shared contract in [`features/README.md`](features/README.md). Each feature file pairs a user action with a command and what you should observe, then ends on an independent, polled read (V11). For an upgrade (V7), follow [`features/upgrade.md`](features/upgrade.md).

## Evidence

- Every artifact is `/tmp/verify-saleor-app/<app>/<run>/evidence/<timestamp>-<sha7>-<name>.<ext>`, indexed in `evidence/index.json` in `@saleor/verify-kit`'s format with its feature, entry point, harness, target and revision, next to a self-contained `review.html`. The format is verify-dashboard's, so either repo's review page opens either repo's evidence. Never reuse a name, and recapture after every code change.
- Screenshots also save an ARIA snapshot and a DOM hit-map (`*.elements.json`) for the review page's pins.
- Screenshots close Dashboard announcements, then mask the user's name and email, JWTs, PEM keys, the app's `redactPatterns` and the run's secrets in every frame. Text artifacts get the same redaction.
- Proof standards:
  - A passed scenario needs a capture of the user step and an independent, polled read (the stored record or the Saleor object).
  - A fix needs a `before-*` capture on the base revision (`up --from <base sha>`) and an `after-*` capture on the checkout (V15); the review page pairs them.
  - An interactive change gets a `record` video; check its first frame shows the feature, not a spinner.
  - Visible changes need `view` at both widths and themes (V16).
- `$V scenario announce <id…>` up front, then `$V scenario <id> <outcome> --class sandbox-live --evidence <file> --entry <entry point>` for each one.

## Rules

Follow [`verification-rules.md`](verification-rules.md) on every run.

| Rule                                                    | Carried by                                                                                                                                                                                                               |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| V1 Cloud sandbox, results labelled by target            | the shared config's `target`, `--target local`, `doctor`, `report` (Cloud-only paths blocked on local)                                                                                                                   |
| V2 Act freely in the sandbox, finish what you announced | `up` (stops `verify-<app>-*` processes, removes this app's other installations, creates the limited member), the port refusal, the helper's own Chrome profile, `report`                                                 |
| V3 Lock the sandbox and app                             | `up`, `down`, the heartbeat on every command                                                                                                                                                                             |
| V4 Run the app as production does                       | production's APL (DynamoDB), `ALLOWED_DOMAIN_PATTERN` = the sandbox, real env names, `up --build`, `doctor` deviations                                                                                                   |
| V5 Prove what is serving                                | `doctor` (manifest through the pinned tunnel, version, URLs, the directory serving the app port, served revision)                                                                                                        |
| V6 Install through the Dashboard, capture first run     | `up` (`install-review`, `install-done`, `first-run-*`), `features/install.md`                                                                                                                                            |
| V7 New code on data the previous release saved          | `up --from` (newest tag at run time, `releaseAliases`), `snapshot`, `upgrade` (deploy step, shapes before and after, manifest drift), `doctor` (`upgrade check required` from the storage paths) , `features/upgrade.md` |
| V8 Reinstall when data is keyed by installation         | `reinstall`, `install-reinstall`                                                                                                                                                                                         |
| V9 Verify as a real merchant                            | `up` (`identity.json`, `limitedStaff`), `doctor`, `view --as limited`, `exec --as limited`                                                                                                                               |
| V10 Drive the user path                                 | snippets drive the Dashboard and the iframe; `exec` refuses snippets importing app source; `gql` and store reads only seed and read                                                                                      |
| V11 Independent, polled side-effect reads               | `poll()`, `gql`, the store's read command, each feature's **Proof** bullet                                                                                                                                               |
| V12 Reload after every save, read back                  | each settings snippet reopens the view and reads the stored value                                                                                                                                                        |
| V13 Every entry point, every reader, embedded lifecycle | the manifest's views and extensions, `view --lifecycle`, `report` (unexercised entry points)                                                                                                                             |
| V14 Repeat state-changing flows                         | judgement; **repeat** notes in feature files                                                                                                                                                                             |
| V15 A bug fix red, then green                           | `up --from <base sha>`, then `up`; `before-*` / `after-*` evidence                                                                                                                                                       |
| V16 Visible changes everywhere they render              | `view` (both widths and themes) for every view and Extensions → Installed                                                                                                                                                |
| V17 Provider test mode                                  | `~/.config/verify-saleor/<app>.env`, `provider` (neighbour seeded by `up`, checked after `down`)                                                                                                                         |
| V18 Fresh evidence, never overwritten                   | `capture()`, `evidence()` and `record` names, `evidence/index.json`, `report` staleness check                                                                                                                            |
| V19 Harness failures vs product failures                | `poll()` (timeouts with progress, a timeout per check), `login --check` first in every run and in `up`, logs of the current process only                                                                                 |
| V20 Report by evidence class                            | `scenario --class`, `report`                                                                                                                                                                                             |
| V21 Clean up leftovers, keep evidence private           | `doctor` (dead-tunnel installations), `up` (this app's), `down`, redaction in every artifact                                                                                                                             |

## Cleanup

`$V down` deletes the run's Saleor objects (limited member, its group, the seed app and its webhook, every installation the run made), stops `verify-<app>-<run>-app`, `-tunnel`, `-catcher` and `-review`, removes containers and `--from` worktrees, restores `AGENTS.md`, deletes `app.env` and the app's `runFiles`, masks the secrets in `state.json`, and releases the lock. Evidence stays.

Manual fallback, if `down` can't run:

```bash
ls ~/.cache/verify-saleor/processes/ | grep verify-<app>-   # then: kill -- -<pid from the .json>
docker rm -f $(docker ps -aq --filter name=verify-<app>-)
git worktree list | grep /tmp/verify-saleor-app/<app>/   # then: git worktree remove --force <dir>
rm ~/.cache/verify-saleor/locks/<host>--<package>.json
git -C <appDir> status --short AGENTS.md    # restore or delete what next dev wrote
```

Then remove the sandbox's `verify-<app>-*` staff, groups and apps in the Dashboard (Configuration → Staff Members and Permission Groups, Extensions → Installed).

## Gotchas

What bit earlier harnesses; the base handles each:

- **Process names unique to the helper** (`verify-<app>-<run>-*`, pid, start time and log in `~/.cache/verify-saleor/processes/`), so `up` can find and stop its own stale runs and leave everything else alone. A record counts only while its pid runs the process the helper started at that time, so a reused pid is never signalled; `up` drops dead records and week-old logs. Each process runs in its own process group, so stopping it stops what it spawned.
- **The quick-tunnel hostname is resolved through 1.1.1.1 and pinned** in curl (`--resolve`) and Chromium (`--host-resolver-rules`), because macOS caches a lookup made before the hostname exists. A quick tunnel has no DNS record for its first seconds, so a "dead" tunnel may be a run that is just starting.
- **`.env.local` in the app directory**: Next.js loads every variable the run doesn't set from it, so `up` warns.
- **`AGENTS.md`**: `next dev` creates or appends to it in the app directory. `upgrade` and `down` restore it.
- **Port refusal**: when another process holds a port, the helper stops and names it (V2).
- **Redaction in every artifact** (V21): screenshots in every frame, text artifacts, `gql`, logs and the report.
- **The staff token is read only from the Dashboard's top frame**, because app iframes (Saleor Pulse, the app itself) call Saleor with app tokens that lack staff permissions. The Dashboard sends it as `authorization-bearer: <jwt>`, not `Authorization`. Every helper browser caches it, so `gql` inside `exec` never opens a second window on the locked profile.
- **A timeout on every check inside a wait**, not only on the wait, because one hung check (a page mid-navigation, a stuck request) stalls the whole loop.
- **Up to 90 s for the app iframe to render after install**, because the app's `POST /api/register` can take over 15 s on a Cloud sandbox and the Dashboard keeps the iframe hidden until the app loads.
- **The Saleor Cloud sign-in session is saved and restored by the helper** (`session-cookies.json`, 600), because Chrome drops session cookies when the helper's window closes. `login` detects the Cloud sign-in from Keycloak's cookies without navigating the page, and saves the session on exit and on Ctrl-C.
- **Functions passed to `page.evaluate` stay anonymous**, because tsx's `keepNames` wraps named inner functions in a `__name()` the page doesn't have, and the call fails without an error. Page-side redaction is a plain JS string for this reason.
- **The Dashboard theme is switched through the user menu** (`[data-test-id="userMenu"]` → `[data-test-id="theme-switch"]`), because writing `macaw-ui-theme` to storage doesn't take. The profile keeps the last theme `view` set.
- **Dashboard announcements (such as the Saleor Pulse card) are closed before clicking and capturing**, because they block clicks and cover the lower left of every page.

Also:

- Playwright's `isVisible()` never waits, whatever `timeout` it gets. Use `locator.waitFor({ state: "visible", timeout })`.
- After `Review changes` → `Approve`, the Dashboard reloads the app iframe, so a held `Frame` is detached. Find the frame again by URL.
- `upgrade` and `doctor` check which directory the process on the app port runs from. A matching manifest version alone can't tell two servers of the same version apart.
- Dashboard home opens on the Saleor Pulse full-page widget. Other widgets are under home's **Widgets** tab.
- On the install screen, the review appears as soon as the manifest URL is filled in. One `Install` click installs.
- The Dashboard caches extensions in `localStorage` (`dashboard-extensions-snapshot:*`). After a reinstall, a widget or command-menu action may need one Dashboard reload.
- `next dev` shows its "N" indicator in app captures. Use `up --build` for production-like screenshots.
- A quick tunnel replaces the body of an app's `502` response with Cloudflare's HTML error page, so the app page shows its "invalid response" fallback instead of the app's error message. Capture the response (`page.on("response")`) before calling it an app bug.

## Inferred defaults and overrides

`$V config` prints the resolved values: target, tables, every env key the app gets, storage paths, ports and overrides. Override a key in `apps/<app>/verify/config.mts` only when the inferred value is wrong for this app, with the reason in a comment.

| Setting                      | Inferred from                                                                                                                                                                                                                                                                                     | Override key                                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package and release tags     | `apps/<app>/package.json`; `--from` fetches tags from origin, then takes the newest `<package>@*` tag                                                                                                                                                                                             | `releaseAliases` (alias → extra `git tag` args)                                                                                                                              |
| Identifier and app name      | the live manifest, read by `up` once the app answers                                                                                                                                                                                                                                              | `identifier`, `appName`                                                                                                                                                      |
| Views                        | the live manifest: `app` (the app page), `widget-<label>` for every `HOMEPAGE_WIDGETS` extension, `command-<label>` for every `SEARCH_ACTION` one; Extensions → Installed                                                                                                                         | `views` (`app-page`, `home-widget`, `command-menu`, `public`), merged by key                                                                                                 |
| Entry points `report` tracks | `dashboard-install`, every view, and `extension-<mount>-<label>` for every other extension in the manifest                                                                                                                                                                                        | `entryPoints`, `notExercised`, `blockedOnLocal`                                                                                                                              |
| Store                        | DynamoDB Local, one PK/SK table per `DYNAMODB_*_TABLE_NAME` in `src/`. An app without one stops with a message                                                                                                                                                                                    | `storage` (`dynamodbStorage({ port, tables })` or your own `StorageHooks`)                                                                                                   |
| Storage paths (V7)           | source files that use `@saleor/dynamo-config-repository`, `dynamodb-toolbox`, the AWS DynamoDB SDK, `DynamoAPL` or a metadata/settings manager; the files that import those (repositories, use cases); and what a file named like a repository imports from its own directory (its stored schema) | `storagePaths`                                                                                                                                                               |
| Ports                        | a free block of ten from 42000, picked by `up` from the app's name and kept for the whole run                                                                                                                                                                                                     | `ports`, only when an outside allowlist fixes one (a Cloud OAuth callback)                                                                                                   |
| App env                      | tunnel URLs, `ALLOWED_DOMAIN_PATTERN`, `APP_LOG_LEVEL`, `PORT`, the store's env, provider credentials, a random value per run for each required `*SECRET*`/`*_KEY` in `src/env.ts`. Other required vars show up in `doctor`                                                                       | `env`, `secrets`                                                                                                                                                             |
| Deploy step                  | `pnpm run deploy` from the checkout's app directory with the run's env, when the app has that script                                                                                                                                                                                              | `deploy: { none: "<reason>" }` or `deploy: { run }`                                                                                                                          |
| Persona (V9)                 | the signed-in staff user, groups recorded; no limited member                                                                                                                                                                                                                                      | `limitedStaff: { permissions }` when the app behaves differently by permission                                                                                               |
| Extra sign-ins               | the Dashboard only                                                                                                                                                                                                                                                                                | `signIns` (e.g. `saleorCloudSignIn({ purpose })` for staff OAuth)                                                                                                            |
| Provider objects (V17)       | none                                                                                                                                                                                                                                                                                              | `provider`: `cleanup` removes what the run left on the provider (`down` runs it first), `seedNeighbour` and `checkNeighbour` when the app manages provider objects by prefix |
| Redaction                    | JWTs, bearer tokens, PEM keys, the user's name and email, the run's secrets                                                                                                                                                                                                                       | `redactPatterns`                                                                                                                                                             |
| Run files `down` deletes     | `app.env`                                                                                                                                                                                                                                                                                         | `runFiles`                                                                                                                                                                   |
| Doctor                       | the checks above                                                                                                                                                                                                                                                                                  | `doctor`, `deviations`, `productionBuild` (default "a Vercel build")                                                                                                         |
| Commands and snippet context | the standard commands and snippet fields                                                                                                                                                                                                                                                          | `commands` (each with `usage`, `options`, `run`), `snippetExtras`                                                                                                            |

When an override needs something generic the base lacks, add it to the base instead.
