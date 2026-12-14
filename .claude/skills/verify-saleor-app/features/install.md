# Install

A merchant installs the app from its manifest URL in Extensions. Saleor calls the app's `/api/register`, the app saves the installation in its APL, and the Dashboard shows the app page and its extensions.

## Sub-features

- `install-dashboard`: Extensions → Installed → `Add Extension` → `Install from manifest` → paste the manifest URL → review → `Install`.
- `install-first-run`: every app page and home widget on an installation with nothing configured.
- `install-reinstall`: uninstall and install again. Check what is keyed by the installation and should not survive, and what should (V8).
- `install-permissions`: when the app requests more permissions after install, the Dashboard's permission review.

## How to get to it (user POV)

Dashboard → Extensions → Installed → `Add Extension` ▾ → `Install from manifest`. After install, Extensions → Installed → the app opens the app page.

## Driving it with verify-saleor-app

- Install from the manifest → `verify-saleor-app <app> up` → `install-review-*.png` shows the permission review with the manifest's permissions, and `install-done-*.png` shows the app active.
- First run → `up` captures `first-run-<view>` for every app page and home widget → each view renders with nothing configured.
- First run as a non-admin (when the app sets `limitedStaff`) → `verify-saleor-app <app> view <page> --as limited` → pages marked `hiddenForLimited` show no control for them.
- Installed list → `verify-saleor-app <app> view extensions-installed` → the app is listed with its icon.
- Reinstall → `verify-saleor-app <app> reinstall` → `reinstall-confirm-*.png` and `reinstall-removed-*.png`, then a new installation id is printed.
- **Proof:** `verify-saleor-app <app> gql '{apps(first:100){edges{node{id identifier isActive permissions{code} extensions{identifier mountName}}}}}'` shows exactly one installation of the app's identifier, active, with the manifest's permissions and extensions; the store holds the APL record for the sandbox's API URL.

## Gotchas

- `ALLOWED_DOMAIN_PATTERN` matches only the sandbox's API URL. Installing on any other Saleor fails with `SALEOR_URL_PROHIBITED`, as production does for non-Cloud hosts.
- `up` removes every other installation of the app's identifier (V2, V21). Other apps' installations stay, whatever their tunnel's state.
- The Dashboard caches extensions in `localStorage` (`dashboard-extensions-snapshot:*`). After a reinstall, a widget may need one Dashboard reload.
