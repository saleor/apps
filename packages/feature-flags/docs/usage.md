# App integration guide

This guide explains how to integrate `@saleor/feature-flags` into a Saleor app so a change can be tested on selected installations before being released to everyone. It covers env validation during the build, server decisions, optional Dashboard UI, and rollout checks. Merge the snippets into the target app's existing configuration and router.

The example adds a CSV export to an existing report page. The app already has access to the report data; the flag gates the new export endpoint and its button. This is an illustrative integration, not a feature implemented by this package.

Flags only choose which code runs. A feature that needs a new Saleor webhook also needs that webhook registered for existing installations, through a migration or reinstallation. Enabling a flag alone does not change webhook subscriptions or app permissions.

## 1. Add dependencies and env configuration

Add `"@saleor/feature-flags": "workspace:*"` to the app's dependencies, then run `pnpm install` from the repository root.

In `src/env.ts`, keep the app's existing validation and add the flag:

```ts
import { featureFlagsEnv } from "@saleor/feature-flags";

const flagEnv = featureFlagsEnv(["REPORT_CSV_EXPORT"]);

export const env = createEnv({
  // Keep existing client, shared, and validation options.
  server: {
    // Keep existing server schemas.
    ...flagEnv.serverSchema,
  },
  runtimeEnv: {
    // Keep existing runtime values.
    ...flagEnv.runtimeEnv,
  },
});
```

Add `FEATURE_REPORT_CSV_EXPORT_ENABLED_FOR=` to the app's `.env.example`. An empty value keeps the feature off.

Import the validated env in `next.config.ts`, alongside the existing config:

```ts
import "./src/env";
```

This makes an invalid regex fail while `next build` loads its configuration. Verify the import with the app's actual build; preserve its existing module loading conventions.

## 2. Declare the server-side flags

Create `src/modules/feature-flags/feature-flags.ts`:

```ts
import { createFeatureFlags } from "@saleor/feature-flags";

import { env } from "../../env";

export const featureFlags = createFeatureFlags(env, {
  REPORT_CSV_EXPORT: {
    description: "Enables CSV export of reports for this installation",
  },
});
```

`REPORT_CSV_EXPORT` is the flag's only name: the key passed to `featureFlagsEnv()`, the middle of its env var `FEATURE_REPORT_CSV_EXPORT_ENABLED_FOR`, the key passed to `isEnabled()` and the key returned by `resolveAll()`. It names the flag in the Vercel Flags dashboard too, so keep it stable. Type-checking fails until every key passed to `featureFlagsEnv()` has exactly one entry here. Pass the parsed `env`, so flags are decided by the validated regex. Every flag is off by default.

## 3. Gate the server behavior

Import the app's `featureFlags` module in the handler or use case, then use the installation URL from verified webhook auth data or authenticated server context:

```ts
if (!(await featureFlags.isEnabled("REPORT_CSV_EXPORT", { saleorApiUrl }))) {
  // Reject the export using the app's existing unavailable-feature error convention.
  return;
}

// Generate the CSV from the report data accessible to this authenticated user.
```

Keep the existing report page available when the result is false. Enforce the flag in the export endpoint even if its button is hidden. A feature flag controls rollout; existing authentication and permission checks still apply.

In unit tests, cover both paths by stubbing the decision on the app's `featureFlags`:

```ts
import { featureFlags } from "../feature-flags/feature-flags";

vi.spyOn(featureFlags, "isEnabled").mockResolvedValue(true);
```

## 4. Expose flags to the Dashboard when needed

Add one procedure to the app's existing tRPC router, using its existing protected procedure and router imports:

```ts
import { featureFlags } from "../feature-flags/feature-flags";

export const appRouter = router({
  // Keep existing procedures.
  featureFlags: protectedClientProcedure.query(({ ctx }) =>
    featureFlags.resolveAll({ saleorApiUrl: ctx.saleorApiUrl }),
  ),
});
```

Use the app's tRPC client in a component:

```tsx
const { data: flags } = trpcClient.featureFlags.useQuery();
const showCsvExport = flags?.REPORT_CSV_EXPORT ?? false;
```

Render the export button when `showCsvExport` is true. The initial loading state keeps the button hidden. Browser code consumes the resolved booleans; the env and flag declaration modules stay on the server. Additional flags use the same procedure.

## 5. Verify and roll out

Before considering the integration complete:

- Run the app's type check and relevant tests. Cover both the existing and enabled behavior where the flag gates business logic.
- Build with the flag unset, then with `FEATURE_REPORT_CSV_EXPORT_ENABLED_FOR='https://(broken'`. The first must pass with the app's other required env configured; the second must fail env validation during the build.
- With `FEATURE_REPORT_CSV_EXPORT_ENABLED_FOR='https://client-a\.eu\.saleor\.cloud/graphql/'`, verify the new behavior for that exact installation and the existing behavior for a different installation. Use disposable test installations and synthetic URLs in committed tests.
- If there is Dashboard UI, verify that it agrees with the server decision and stays hidden while flags load.

Configure the env var in the deployment environment and redeploy to change the rollout. Use `.*` to enable it for everyone. See the [README](../README.md#turn-it-on) for regex patterns and [cleanup](../README.md#remove-it) once the rollout is complete.
