# @saleor/feature-flags

Turns a feature on for chosen app installations, identified by their Saleor API URL. Each flag is decided by its own env var.

For a complete app integration, follow the [integration guide](docs/usage.md). It includes dependencies, file locations, build validation, server and Dashboard usage, and checks before rollout.

## Add a flag

1. Declare its env var in the app's `env.ts`:

   ```ts
   import { featureFlagsEnv } from "@saleor/feature-flags";

   const featureFlags = featureFlagsEnv(["NEW_CHECKOUT"]);

   export const env = createEnv({
     server: { ...featureFlags.serverSchema },
     runtimeEnv: { ...featureFlags.runtimeEnv },
   });
   ```

2. Import the app's validated env in `next.config.ts`, so `next build` rejects invalid flag regexes while loading the configuration:

   ```ts
   import "./src/env";
   ```

3. Declare the flag in the app's `featureFlags`, under the same key. Type-checking fails until every key passed to `featureFlagsEnv()` has exactly one entry here:

   ```ts
   import { createFeatureFlags } from "@saleor/feature-flags";

   export const featureFlags = createFeatureFlags(env, {
     NEW_CHECKOUT: { description: "New checkout flow" },
   });
   ```

4. Read it on the server where the installation is known, e.g. in a webhook handler:

   ```ts
   if (await featureFlags.isEnabled("NEW_CHECKOUT", { saleorApiUrl })) {
     // new behavior
   }
   ```

   The Dashboard UI reads every flag through one tRPC procedure, added once per app:

   ```ts
   featureFlags: protectedClientProcedure.query(({ ctx }) =>
     featureFlags.resolveAll({ saleorApiUrl: ctx.saleorApiUrl }),
   ),
   ```

   ```tsx
   const { data: flags } = trpcClient.featureFlags.useQuery();

   if (flags?.NEW_CHECKOUT) {
     // new UI
   }
   ```

## Turn it on

Set `FEATURE_<KEY>_ENABLED_FOR` on the Vercel environment and redeploy. The value is a regex matched against the whole Saleor API URL:

| Value                                                      | Enabled for                |
| ---------------------------------------------------------- | -------------------------- |
| unset or empty                                             | nobody                     |
| `https://client-a\.eu\.saleor\.cloud/graphql/`             | one installation           |
| `https://(client-a\|client-b)\.eu\.saleor\.cloud/graphql/` | two installations          |
| `https://.+\.staging\.saleor\.cloud/graphql/`              | every staging installation |
| `.*`                                                       | everyone                   |

With the env import in `next.config.ts`, an invalid regex fails `next build` before the app can be deployed. The same validation also runs when the app's env is loaded at runtime.

## Remove it

Once the flag is on for everyone, delete the flag, the old code path, the key in `featureFlagsEnv()` and the env var.

## Move it to the Vercel dashboard

`createFeatureFlags()` decides every flag from env vars. To decide them in the Vercel Flags dashboard instead, decide with a [`@vercel/flags-core`](https://www.npmjs.com/package/@vercel/flags-core) client inside `createFeatureFlags()`:

```ts
const { value } = await client.evaluate(key, false, { installation: { saleorApiUrl } });
```

Create each flag in the dashboard with the same key and an `installation` entity with a `saleorApiUrl` attribute. Call sites don't change.
