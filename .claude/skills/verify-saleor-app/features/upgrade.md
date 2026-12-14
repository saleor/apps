# Upgrade from a release

V7: a release's saved data must keep working when the checkout serves it. Production deploys a new release over the existing store and installations, and Saleor keeps the permissions and extensions it saw at install.

## Sub-features

- `upgrade-latest`: start on the newest `<package>@*` tag (`up --from`, resolved when the run starts), configure through that release's UI, then `upgrade`.
- `upgrade-<alias>`: the oldest tag whose stored shape the checkout still reads, from the app's `releaseAliases`. Run it when the change touches that shape.
- `upgrade-shapes`: key and field names per record kind, before and after (`upgrade-shapes-before`, `upgrade-shapes-after`). Names only, never values.
- `upgrade-manifest-drift`: the installed permissions and extensions compared with the checkout's manifest.
- `upgrade-log`: the app log after the upgrade has no schema or migration errors.

## How to get to it (user POV)

Not something a merchant does directly: production deploys the new release. Merchants keep using their saved settings and connections.

## Driving it with verify-saleor-app

1. Start on the release → `verify-saleor-app <app> up --from` (newest tag) or `verify-saleor-app <app> up --from <alias>` → `doctor` reports the tag's version in the manifest.
2. Configure every stored feature through the release's UI, with the app feature files' snippets.
3. Snapshot → `verify-saleor-app <app> snapshot release` → every record kind the configuration wrote is present.
4. Upgrade → `verify-saleor-app <app> upgrade` → runs the deploy step, then the checkout serves on the same tunnel and store. It prints the manifest drift and writes the before and after shapes.
5. Drive saved data first, before creating anything new: each value saved in step 2 still reads and works.
6. Then drive every other mapped feature.

- **Proof:** `upgrade-shapes-after` keeps every kind from `upgrade-shapes-before`. `verify-saleor-app <app> logs --grep "<the app's schema error text>"` prints nothing; it reads the process on the app port, the checkout, not the exited release. `upgrade-manifest-drift` has no findings, or each one is reported.

## Gotchas

- The run's secrets (encryption keys) stay the same for the whole run. A new key would make every saved record unreadable, which looks like an app bug but isn't.
- `up --from` creates a git worktree under the run directory and runs `pnpm install` there (offline-first). The first time per tag takes a minute or two.
- Saleor keeps the extensions and permissions it saw at install. A checkout that adds one shows up in `upgrade-manifest-drift` until a reinstall or a permission review.
