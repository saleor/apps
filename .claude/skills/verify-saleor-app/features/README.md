# Feature files

The contract `apps/<app>/verify/features/` follows, and the shape of a scenario you drive without one.

## A feature file

An H1 naming the feature, one paragraph on what the user gets, then exactly four H2s:

- `Sub-features`: the IDs a scenario reports under (`install-dashboard`, `settings-access-keys`, …), each with the user-visible path.
- `How to get to it (user POV)`: the Dashboard path or client step a merchant, staff member or client takes.
- `Driving it with verify-saleor-app`: one bullet per step, as **user action → exact command → what you should observe**. Mark flows that change state with **repeat** (V14). The last bullet is **Proof:** an independent, polled read (V11).
- `Gotchas`: what surprises a cold reader, including a missing precondition and why the feature then fails.

An app's feature files for the shared features (`install.md`, `upgrade.md`) list only what differs from the shared ones here: extra sub-features, the app's proof reads and its gotchas.

## Baseline preconditions

- `verify-saleor-app <app> login --check` passes. Otherwise run `verify-saleor-app <app> login` (`--remote` on a machine without a display): the user signs in in the helper's Chrome window, once per sign-in the app needs.
- `verify-saleor-app <app> up` finished and `verify-saleor-app <app> doctor` has no `fail` line. `up` installs the app through the Dashboard and, when the app sets `limitedStaff`, creates the limited member `verify-<app>-<run>@example.com` in the group `verify-<app>-<run> limited`.

## Driving conventions

- Drive the user path: the Dashboard, the app iframe, a storefront or test client, or a real protocol client. `gql` and the store's read commands only seed data and read side effects (V10).
- A failed user step fails the scenario. `exec` saves `failure-*.png`, and you stop there.
- Snippets live in `apps/<app>/verify/snippets/` and run through `verify-saleor-app <app> exec <name>`.
- Repeat flows that change state twice in one session, then once more after a reload (V14).

## Proof and reporting

- Every feature ends on an independent, polled read (V11): the app's stored record or the Saleor object (`verify-saleor-app <app> gql`). A toast or a 2xx is a claim, not proof.
- Announce what you'll run with `verify-saleor-app <app> scenario announce <id…>`. Each one ends `passed`, `failed` or `blocked` with a reason, via `verify-saleor-app <app> scenario <id> <outcome> --evidence <file> --entry <entry point>`.
- `verify-saleor-app <app> report` lists outcomes, evidence classes, stale evidence and unexercised entry points. Live slots take only `sandbox-live` (Cloud) or `local-live` evidence.
- Skips: a feature whose precondition is missing fails, and the reason goes in the feature file's `Gotchas`. Never water a feature down to make it pass. A missing sign-in or credential is `blocked` with that reason (V19).

## Shared features

| Feature                                    | File                     | Entry points                                |
| ------------------------------------------ | ------------------------ | ------------------------------------------- |
| Install, first run, reinstall, permissions | [install.md](install.md) | `dashboard-install`, `extensions-installed` |
| Upgrade from a release                     | [upgrade.md](upgrade.md) | every entry point, on saved data            |
