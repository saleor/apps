# Saleor app verification rules

`verify-saleor-app` follows these rules on every run. Each rule lives in the helper commands its **Enforced by** line names; a _judgement_ rule lives with the agent. Each **Why** is a past verification that went wrong without it.

When a rule proves wrong, fix it here.

## Target and environment

**V1. Run on the Cloud sandbox, and label results with their target.** The target is the Cloud sandbox in `~/.config/verify-saleor/config.json`. Run a local Saleor only when the user asks. A local run proves install, configuration and webhooks, but not Cloud sign-in, the Cloud OAuth allowlist, Cloud permission groups or the Cloud Dashboard build. Report those paths as `blocked on local`.
Enforced by: the config's `target` and `--target local`, `doctor`, `report`.
Why: OAuth was called verified on a preview host Cloud doesn't redirect to. Only DynamoDB access had run.

**V2. Act freely in the sandbox, and finish what you announced.** The sandbox is disposable. Without asking, install and uninstall this app's installations (including others with the same app identifier), grant permissions, create staff users and groups, create and delete data, and make test-mode provider calls. Report what you changed. Other apps' installations belong to someone else's work, even on a dead tunnel: list them, and leave removing them to the user. The machine is not the sandbox: stop processes a previous run of this helper started, and ask about any other port holder. Browse in the helper's Chrome profile or the harness's built-in browser, and leave the user's main browser alone. Every announced scenario ends passed, failed, or blocked with a reason.
Enforced by: `up` (reclaims stale runs, removes conflicting installations), `report` (fails on announced scenarios with no outcome).
Why: runs asked permission for routine sandbox steps, or stopped early with nothing blocking them.

**V3. Lock the sandbox and app.** One run per Saleor host and app, across worktrees and agents. The lock, `~/.cache/verify-saleor/locks/<saleor host>--<package>.json`, holds the run dir, pid, worktree and a heartbeat. If the lock is live, refuse and name its owner. If it's dead, reclaim it and sweep its leftovers (V21).
Enforced by: `up`, `down`.
Why: two agents on one sandbox deleted each other's installations and provider subscriptions.

**V4. Run the app as production does.** Use production's APL kind, an `ALLOWED_DOMAIN_PATTERN` matching only the target, and the real env names. `doctor` prints each deviation from production as `info`. Reproduce a possibly dev-only symptom (hot reload, compile delays, App Bridge lost after a reload) with `up --build` before blaming app code. A dev-only bypass or fixture is a gap in the proof.
Enforced by: `up --build`, `doctor`.
Why: a local override skipped the check under test, and the merged fix failed in production. A refused hot-reload socket reloaded the app page and looked like an app bug.

**V5. Prove what is serving.** Before any drive, `doctor` fetches the manifest through the public URL with no cookies. It checks the response is JSON, the identifier and version are right, and every URL points at the public host. It also checks the served revision is the run's checkout (worktree HEAD, or a hosted deployment's reported commit). A 200 from `/health` doesn't say which code answered.
Enforced by: `doctor`.
Why: a domain answered `/health` while serving the old server. A hosted URL checked "for the PR" ran `main`. Deployment protection returned HTML as the manifest.

## Install and stored data

**V6. Install through the Dashboard, and capture first run.** Extensions > Installed > `Add Extension` > `Install from manifest` > `Provide Manifest URL` > `Install`, then wait until the app is active. There is no install deep link. Capture every app view before configuring anything.
Enforced by: `up` (writes `install.*`, `first-run-<view>.*`).
Why: first-run screens broke while every check used configured installations.

**V7. Prove new code on data the previous release saved.** A fresh install hides data-compatibility bugs. Run the upgrade check whenever the change touches stored data: DynamoDB entities, app metadata, the APL, provider-side objects, settings forms, the manifest's webhooks, permissions or extensions, or anything keyed by installation.

- Start on the newest `<package>@*` tag, and configure through that release's UI.
- Snapshot the stored shapes.
- Run `upgrade`: the production deploy step (the webhook migration in `scripts/deploy.ts`, against the run's APL), then the checkout on the same store, APL, tunnel and installation.
- Drive every mapped feature on the saved data before creating new data.
- Check the installed webhooks and permissions match the checkout's manifest.

When the change replaces an older shape, also start from the newest tag before that shape existed.
Enforced by: `up --from [<ref>]`, `upgrade`, `doctor` (prints `upgrade check required` when `git diff <merge-base>` touches `storagePaths`).
Why: [#273](https://github.com/saleor/monorepo/pull/273) (adds the OAuth grant lifecycle) passed on fresh installs, then broke every refresh of older grants until [#300](https://github.com/saleor/monorepo/pull/300) (reads grants and codes saved before the grant lifecycle). Saleor also keeps the subscription query it saw at install, so a `.graphql` change reaches existing installations only through a migration.

**V8. Reinstall when data is keyed by installation.** If the app keys anything by app id, installation, auth token or `APP_DELETED`, run `reinstall` and check what should and shouldn't survive.
Enforced by: `reinstall`, the `install-reinstall` sub-feature.
Why: payment attempts scoped to the app id, and tokens that still refreshed after a reinstall, went unnoticed.

**V9. Verify as a real merchant.** Record the signed-in user's groups and permissions, the app's permissions and the Saleor version. Prefer a store created on the Cloud website, as merchants do, and its owner's default group. `doctor` warns when the user is a superuser or in several groups, since both hide permission bugs.
Enforced by: `up` (writes `identity.json`, email masked), `doctor`.
Why: configuration worked for a verifier in two groups and failed for a new store's owner in only "Full Access (Saleor Cloud users)". The test store had come from the API.

## Driving and proof

**V10. Drive the user path. A failed user step fails the scenario.** Act through the Dashboard, the app iframe, a storefront or test client, or a real protocol client. `gql` only seeds data and reads side effects. Record a failed user step as failed, with `failure-*.png`, and stop there. Finishing it through tRPC, app modules or webhook routes hides the bug.
Enforced by: drivers that expose only user paths. `exec` snippets importing app source are flagged.
Why: a revoke whose UI failed was finished through the app's revoke function and counted as verified.

**V11. Prove side effects with an independent, polled read.** A toast, success screen or 2xx is a claim. Poll the record the action changed, with a timeout: the Saleor object (order, transaction, metadata), the app's DynamoDB item, the provider's record. This holds for every app, webhooks or not. Webhooks also need a public URL, so the tunnel is on by default; without one, webhook scenarios are blocked.
Enforced by: `poll()`, each feature's `Proof` bullet naming the read.
Why: checkouts showed success with no order created. A cron returned 201 while skipping its work. A refund stayed pending with no public URL, while the provider showed it completed.

**V12. Reload after every save, and read the value back.** Reopen the view in a fresh page, and read the value from the store (DynamoDB keys and attribute names, or app metadata).
Enforced by: each settings driver's `save` step.
Why: settings looked saved and were gone after a refresh.

**V13. Cover every entry point, every reader, and the embedded lifecycle.** Exercise each mapped entry point: app page, widget, command menu, Documentation button, storefront, API. Check every reader of the changed state. Test embedded pages on a cold load, a Dashboard reload, and navigating away and back.
Enforced by: the feature map, `view --lifecycle`.
Why: a fix refetched queries while the bug lived in App Bridge state. The Documentation button opened the old server. A permission error showed on first load and cleared on a hard refresh.

**V14. Repeat flows that change state.** Run each twice in one session, then once after a reload. One pass can hide a race.
Enforced by: _judgement_, and a `repeat` note in the feature file.
Why: a fix proven on one grant failed on the second.

**V15. Show a bug fix red, then green.** Reproduce the bug on the base revision, then the fix on the checkout, in the same harness and target, with `up --from <base sha>`.
Enforced by: `up --from`. A fix needs a `before-*` and `after-*` evidence pair.
Why: branch-only proofs couldn't show the run would have caught the bug.

**V16. Show visible changes everywhere they render.** Capture the app page, Extensions Explore and Installed, widgets and the App Store tile, at 1280 and 1920 px, light and dark. Compare UI refactors with the base revision, screenshot and ARIA snapshot.
Enforced by: `view` (both widths and themes by default), `compare <ref>`.
Why: wide layouts broke unchecked. A migration turned a warning callout into a plain box. New images looked wrong in the App Store and the Dashboard.

**V17. Keep provider test mode in its lane.** Keep provider credentials outside the repo, and accept only test-mode keys. Check provider quotas first. Tag every provider object the run creates with the run id, and touch only tagged objects. When the app manages provider objects by prefix or pattern, seed a neighbour and assert it survives `down`.
Enforced by: `up` (credential check, neighbour seed), `down` (neighbour check).
Why: a prefix-matched cleanup deleted another store's subscription. The provider's subscription quota ran out mid-run.

## Evidence and reporting

**V18. Keep evidence fresh, never overwritten.** Name every artifact with a timestamp and short SHA. `evidence/index.json` records each one's feature ID, entry point, harness, target and revision. `report` rejects evidence older than the app's newest source change. Recapture after every code change.
Enforced by: `capture()`, `report`.
Why: reused names served cached screenshots, a PR's screenshots predated its last changes, and a report read an old log.

**V19. Separate harness failures from product failures.** A stack that didn't start, a hung wait or a stale log is `harness blocked`, not a product result. Every wait has a timeout and prints progress. A missing sign-in is raised first: `login --check` opens every run, and without a session the run stops and tells the user, because nothing it does afterwards would verify the app.
Enforced by: `poll()`, current-run logs only, `login --check` first in `up`.
Why: a DynamoDB container that never started was read as an app failure. A hung wait stayed silent until the user asked.

**V20. Report by evidence class.** Give every scenario an outcome (passed, failed, blocked) and a class (unit, local-live, sandbox-live, hosted). Unit tests, mocks, type checks and diff reading never fill a live slot. List unexercised entry points. Mark which parts of a diagnosis are proven and which are hypotheses.
Enforced by: `report`.
Why: releases were called safe from unit tests and mocked `fetch`, and a "most likely cause" was reported as found.

**V21. Clean up leftovers, and keep evidence private.** Name run-created Saleor objects (apps, webhooks, products, channels) and provider objects with the run id, and remove them in `down`. `doctor` lists installations and webhooks pointing at dead quick tunnels. `up` removes this app's; other apps' stay for the user (V2). Mask secrets and the user's name and email in every artifact.
Enforced by: `doctor`, `up`, `down`, `capture()`.
Why: dead-tunnel subscriptions used up the provider limit, an expired-tunnel installation blocked the next install, and screenshots showed the verifier's name.
