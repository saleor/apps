# saleor-app-segment

## 2.7.7

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 2.7.6

### Patch Changes

- 4f5fa1d: Only Saleor installing this app can now set up or replace its installation in your store. Before, another app installed in the same store could send its own token to the app's install endpoint and take over the installation, so the app stopped working in that store until you reinstalled it. Installing and reinstalling the app works as before.
- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 2.7.5

### Patch Changes

- Updated dependencies [4717127]
- Updated dependencies [bbd5171]
  - @saleor/apps-ui-next@0.3.0
  - @saleor/stale-installations-cleanup@0.5.0

## 2.7.4

### Patch Changes

- Updated dependencies [66e51de]
- Updated dependencies [9fa73d0]
  - @saleor/apps-otel@2.5.0
  - @saleor/apps-shared@1.18.0
  - @saleor/apps-logger@1.6.11
  - @saleor/stale-installations-cleanup@0.4.2
  - @saleor/webhook-utils@0.3.8

## 2.7.3

### Patch Changes

- c7cc47f: App screens in the Dashboard load faster. Before, every request from the app screen downloaded Saleor's signing keys again to check the Dashboard token, adding up to almost a second per request. Now the app checks the token against the keys it saved at installation, and downloads them from Saleor only when they change.
- Updated dependencies [1053c98]
  - @saleor/apps-logger@1.6.10
  - @saleor/apps-shared@1.17.5
  - @saleor/webhook-utils@0.3.7
  - @saleor/stale-installations-cleanup@0.4.1

## 2.7.2

### Patch Changes

- Updated dependencies [acb92fe]
  - @saleor/apps-ui-next@0.2.2

## 2.7.1

### Patch Changes

- Updated dependencies [ef64608]
  - @saleor/stale-installations-cleanup@0.4.0

## 2.7.0

### Minor Changes

- 8dd9756: The configuration page now matches the Saleor Dashboard and guides you through setup: until you save a Segment write key, you see what is missing and where to find the key. You can also see which order events the app sends and the event names they arrive under in Segment. When Saleor has turned off the app's webhooks, the page now says so next to the write key and explains how to fix it.

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 2.6.2

### Patch Changes

- fa2a728: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.
- Updated dependencies [602b8d8]
  - @saleor/webhook-utils@0.3.6

## 2.6.1

### Patch Changes

- Updated dependencies [c1a728f]
- Updated dependencies [840a60d]
  - @saleor/apps-logger@1.6.9
  - @saleor/apps-shared@1.17.4
  - @saleor/webhook-utils@0.3.5
  - @saleor/stale-installations-cleanup@0.3.1

## 2.6.0

### Minor Changes

- cf92cf5: Stale installations cleanup now only removes data of installations on the Saleor Cloud it is configured for. Set `SALEOR_CLOUD_ROOT_DOMAINS` to that Cloud's root domains, comma separated, e.g. `saleor.cloud,eu.saleor.cloud`. Until it is set, the job doesn't run.

  Before, Saleor Cloud reported any environment it doesn't host as gone, so data of installations on another Saleor Cloud (e.g. staging), on self-hosted Saleor or on custom domains would have been removed. Now only installations at `<name>.<root domain>` are checked; everything else is kept and counted as `skipped` in the summary.

### Patch Changes

- Updated dependencies [cf92cf5]
- Updated dependencies [888f9ab]
  - @saleor/stale-installations-cleanup@0.3.0

## 2.5.1

### Patch Changes

- b08cb53: Stale installations cleanup logs now fit in Vercel's limit of 256 log lines per request. Before, it logged one line per stale installation, so with many of them the remaining installations and the final summary were dropped from the logs. Now it logs the summary (`checked`, `unknown`, `stale`, `items`) first, then lists stale installations 100 per line, then the result.
- Updated dependencies [b08cb53]
  - @saleor/stale-installations-cleanup@0.2.0

## 2.5.0

### Minor Changes

- c94bfe4: The app now cleans up after deleted Saleor Cloud environments. A daily job asks Saleor Cloud which environments the app is installed in still exist, by their Saleor Cloud or custom domain, and removes everything the app stored for those that are gone. Before, data of deleted environments stayed in the app's database indefinitely.

  The job only runs once `CRON_SECRET`, `SALEOR_CLOUD_API_URL` and `SALEOR_CLOUD_OIDC_AUDIENCE` are set. It starts in dry-run mode, logging what it would remove; set `STALE_INSTALLATIONS_CLEANUP_DRY_RUN=false` to delete.

### Patch Changes

- 88e026b: The app now refuses to start when a secret it sends in HTTP headers (`CRON_SECRET`, `UPSTASH_TOKEN`, `OTEL_ACCESS_TOKEN`) contains non-ASCII characters, and the error names the variable. Before, the app started normally and then the requests using that secret failed at runtime. If one of these secrets has accented or other non-ASCII letters, replace it.
- Updated dependencies [c94bfe4]
  - @saleor/stale-installations-cleanup@0.1.0

## 2.4.10

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 2.4.9

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 2.4.8

### Patch Changes

- Updated dependencies [ab5a656]
  - @saleor/apps-logger@1.6.8
  - @saleor/apps-shared@1.17.3
  - @saleor/webhook-utils@0.3.4

## 2.4.7

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.

## 2.4.6

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.
- 9e50c88: Fixed Saleor webhooks timing out. Before, webhook functions ran with 256 MB of memory (and proportionally little CPU), so each call took about 15 seconds and hit the 15-second limit, returning 504 and making Saleor retry. Now they run with 1024 MB (same as the app's other routes) and a 25-second limit.

## 2.4.5

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 2.4.4

### Patch Changes

- 635e29e: Upgraded Sentry SDK to v10. Previously, Sentry context (breadcrumbs, tags, user) could leak between concurrent requests handled by the same server instance. Now each request gets its own isolated Sentry scope, so error reports only contain data from the request that failed.

  Sentry no longer wraps API route handlers. Previously, this wrapper stopped OpenTelemetry from recording spans created inside handlers. Now those spans appear in traces again. Errors from API routes are still reported to Sentry.

- abdba39: Fixed OpenTelemetry spans that could go missing when a route was loaded before instrumentation was registered. Previously, tracers created at module load (e.g. DynamoDB APL) could stay silent; now they share the same OpenTelemetry instance as instrumentation and always record spans. This also prepares the apps for the Next.js 16 upgrade, where this load order happens on Vercel.
- Updated dependencies [4c5c512]
  - @saleor/apps-logger@1.6.7
  - @saleor/apps-shared@1.17.2
  - @saleor/webhook-utils@0.3.3

## 2.4.3

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1

## 2.4.2

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0

## 2.4.1

### Patch Changes

- Updated dependencies [9c585ac]
  - @saleor/apps-otel@2.4.2
  - @saleor/apps-logger@1.6.6
  - @saleor/apps-shared@1.16.2
  - @saleor/webhook-utils@0.3.2

## 2.4.0

### Minor Changes

- b7efe3b: Dropped support for Saleor 3.21. Before, these apps could be installed on Saleor 3.21 and newer. Now, the minimum supported version is 3.22 - installing on an older Saleor will be rejected by the Dashboard. Saleor 3.21 users should stay on the previous app release until they upgrade their Saleor instance.

### Patch Changes

- Updated dependencies [53fa836]
  - @saleor/apps-logger@1.6.5
  - @saleor/apps-shared@1.16.1
  - @saleor/webhook-utils@0.3.1

## 2.3.11

### Patch Changes

- 40321e5: Apps now identify themselves when they call the Saleor GraphQL API. Before, requests
  went out with the runtime's default `User-Agent`, so it was impossible to tell from
  Saleor's access logs which app produced them. Now every server-side request carries
  `User-Agent: <app-package-name>/<app-version>`, e.g. `saleor-app-avatax/3.1.0`.
- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0

## 2.3.10

### Patch Changes

- Updated dependencies [d78dcb0]
- Updated dependencies [d78dcb0]
  - @saleor/apps-shared@1.15.0
  - @saleor/apps-ui@1.4.0

## 2.3.9

### Patch Changes

- c8a4efe: When environment variables fail validation at startup, the app now prints a readable error message and the offending fields, then exits with code 1 — instead of dumping a long stack trace. Before: a wall of webpack stack frames around `Invalid environment variables`. After: e.g. `Validation error: Required at "SECRET_KEY"` followed by a JSON list of the failing fields.
- Updated dependencies [6683590]
  - @saleor/webhook-utils@0.3.0

## 2.3.8

### Patch Changes

- 9044c32: Upgraded protobufjs to v7.5.8 to fix the following CVEs: CVE-2026-41242,
  CVE-2026-44290, CVE-2026-44291, CVE-2026-44292, CVE-2026-44293,
  CVE-2026-44294, CVE-2026-44295, CVE-2026-45740.

  This is only relevant for you if you use & enabled OpenTelemetry.

## 2.3.7

### Patch Changes

- 2865a4f: Upgraded next.js to v15.5.18, more info: https://vercel.com/changelog/next-js-may-2026-security-release

## 2.3.6

### Patch Changes

- 4af78c1: Failed JWT verification in tRPC procedures no longer reports to Sentry as an error. Before, an expired or invalid token raised a 500 (or 403) and produced an error in monitoring even though it was a normal client-side auth failure. Now it logs a warning and returns 401, so dashboards stay clean and the client can react to the auth state correctly.

## 2.3.5

### Patch Changes

- 0744721: Added support for changing `SECRET_KEY` in production environment.

  In order to use new secret key add `NEW_SECRET_KEY` env variable.
  App will use `NEW_SECRET_KEY` for saving new configurations, and will use existing `SECRET_KEY` as a fallback for decryption.

  To update all configurations in all app instances, use rotation script in each app: `pnpm rotate-secret-key`.

  For more details read `packages/shared/src/key-rotation/README.md` documentation

- Updated dependencies [0744721]
  - @saleor/apps-shared@1.14.5

## 2.3.4

### Patch Changes

- 91f6d5f: Added support for OIDC between AWS and Vercel (using `@vercel/oidc-aws-credentials-provider`). Now, when `AWS_ARN` env variable is provided, it will take precedence over IAM secrets. This is more secure way to authenticate and is preferred. IAM secrets stay supported, e.g. for local DynamoDB setup.

## 2.3.3

### Patch Changes

- d91c5c1: Flushing Segment events are now wrapped with OTEL span
- Updated dependencies [ff4174e]
  - @saleor/apps-shared@1.14.4

## 2.3.2

### Patch Changes

- 622d13c: Updated GraphQL schema to 3.23
- Updated dependencies [622d13c]
  - @saleor/webhook-utils@0.2.10

## 2.3.1

### Patch Changes

- 3ecde04: Updated @saleor/app-sdk to v1.7.1
- b57266c: Attach Saleor domain to Sentry events for better aggregation
- Updated dependencies [3ecde04]
  - @saleor/app-problems@1.0.2
  - @saleor/apps-logger@1.6.4
  - @saleor/apps-otel@2.4.1
  - @saleor/react-hook-form-macaw@0.2.17
  - @saleor/sentry-utils@0.2.6
  - @saleor/apps-shared@1.14.3
  - @saleor/apps-ui@1.3.3
  - @saleor/webhook-utils@0.2.9

## 2.3.0

### Minor Changes

- fab1f78: Webhook responses now return plain text response to Saleor, so it should be properly displayed in dashboard "webhook errors". Previously app was returning `{"message": "..."}` which is not recognized shape officially by Saleor nor Dashboard - it was rendered like text anyway.

### Patch Changes

- 0484f64: Add error cause for verifyJwt failures on tRPC
- 8cc005b: Updated aws-sdk packages and dynamodb-toolbox to latest versions
- Updated dependencies [8cc005b]
  - @saleor/app-problems@1.0.1

## 2.2.10

### Patch Changes

- ddfa9593: Changed how generated graphql->typescript types work. Now only types that are directly or indirectly connected to written documents (mutations, queries) are generated
- ea4e0e27: Added Problems API integration to report configuration and tracking issues to the Saleor Dashboard. Previously, when the Segment app was misconfigured (missing write key, invalid credentials, or failed webhook activation), events were silently dropped with no visible indication. Now these issues are surfaced as problems in the Dashboard so they can be identified and resolved quickly.
- Updated dependencies [ddfa9593]
  - @saleor/webhook-utils@0.2.8

## 2.2.9

### Patch Changes

- d9bb00f5: GraphQL schema has been refreshed to use latest 3.22 (this updates schema but does not change which APIs are executed)
- c1cbffb4: Applied "consistent imports" rule from ESLint to ensure type-only imports are marked with `import type` clause. This should improve tree shaking and reduce side effects
- dec95470: Removed nested graphql.schema files for each app/package and added root schema. Now all packages have symlink pointing to the same file.
- Updated dependencies [f0d36e14]
- Updated dependencies [dec95470]
  - @saleor/webhook-utils@0.2.7
  - @saleor/apps-shared@1.14.2
  - @saleor/apps-logger@1.6.3
  - @saleor/apps-otel@2.4.0
  - @saleor/react-hook-form-macaw@0.2.16
  - @saleor/sentry-utils@0.2.5
  - @saleor/apps-ui@1.3.2

## 2.2.8

### Patch Changes

- d7ce7f67: Added client-side error capturing so client exceptions are reported to Sentry.

## 2.2.7

### Patch Changes

- 07057788: Update DynamoDB/AWS & Toolbox dependencies

## 2.2.6

### Patch Changes

- d5d7a4fe: Introduced lib t3-oss/env, which adds build-time env variables validation. Now all env variables are statically declared and exposed type-safe way
- 6eb71d91: Removed legacy SaleorCloudAPL initialization. This APL is deprecated and will be removed in app-sdk. Apps can no longer use it. This is not marked as a major change, because this API is private to Saleor Cloud
- 6e5f69c5: Added max DynamoDB connection and request limits (2s for connection, 5s for request), so in case of downtime, app will terminate earlier

## 2.2.5

### Patch Changes

- 560c3de4: Added logging to DynamoDB APL for better debugging and error visibility.

## 2.2.4

### Patch Changes

- 2a4f27ad: Fixed how AWS sdk is initialized by explicitly passing credentials. This is caused by Vercel issue, which started to implicitly override some of our credentials by injecting their own.

## 2.2.3

### Patch Changes

- 9e17703c: Updated tTRPC to 10.45.3

## 2.2.2

### Patch Changes

- Updated dependencies [37b91c88]
  - @saleor/apps-otel@2.4.0
  - @saleor/apps-logger@1.6.3

## 2.2.1

### Patch Changes

- 98459d79: Updated Next.js to 15.2.6
- b1f10da0: Added logs when app fails to install due to error in APL, or due to disallowed domain and when app installs successfully
- Updated dependencies [98459d79]
  - @saleor/apps-logger@1.6.2
  - @saleor/apps-otel@2.3.1
  - @saleor/react-hook-form-macaw@0.2.16
  - @saleor/sentry-utils@0.2.5
  - @saleor/apps-shared@1.14.1
  - @saleor/apps-ui@1.3.2
  - @saleor/webhook-utils@0.2.6

## 2.2.0

### Minor Changes

- 16c6448f: After this change required Saleor version for running the app will be **3.21**

### Patch Changes

- 86747b3c: When users open app outside of Saleor Dashboard's iframe we will now display an error message with explanation. Previously we rendered app's UI, which caused frontend to make requests to the app without any required data (tokens, saleorApiUrl, etc.) which resulted in error logs.

## 2.1.16

### Patch Changes

- Updated dependencies [6b9305d3]
  - @saleor/apps-shared@1.14.0

## 2.1.15

### Patch Changes

- 16b87f53: Update MacawUI to 1.3.0
- a7c1cedf: Updated @saleor/app-sdk to 1.3.0
- Updated dependencies [16b87f53]
  - @saleor/react-hook-form-macaw@0.2.15
  - @saleor/apps-shared@1.13.1
  - @saleor/apps-ui@1.3.1

## 2.1.14

### Patch Changes

- 4c6ab870: Used DynamoAPL from app-sdk instead local package.

## 2.1.13

### Patch Changes

- Updated dependencies [7a834f53]
- Updated dependencies [b1c0139a]
- Updated dependencies [7a834f53]
- Updated dependencies [674b4fa0]
  - @saleor/apps-ui@1.3.0

## 2.1.12

### Patch Changes

- fe605010: Update DynamoDB Toolbox to > v2, no function changes introduced
- b07a2e12: Extract DynamoDB APL to shared package
- Updated dependencies [b07a2e12]
  - @saleor/apl-dynamo@2.0.0
  - @saleor/apps-logger@1.6.1

## 2.1.11

### Patch Changes

- Updated dependencies [00070dc3]
  - @saleor/apps-shared@1.13.0

## 2.1.10

### Patch Changes

- c490ca75: Fixed link to Saleor docs. After this change links should point to the newest version of docs without redirects.
- Updated dependencies [d3702072]
- Updated dependencies [c68f1e9f]
  - @saleor/apps-logger@1.6.0
  - @saleor/apps-otel@2.3.0

## 2.1.9

### Patch Changes

- e3c75265: Add new `ATTR_SERVICE_INSTANCE_ID` OTEL attribute to app instrumentation.
- Updated dependencies [e3c75265]
- Updated dependencies [b4ed42c9]
- Updated dependencies [e3c75265]
- Updated dependencies [b4ed42c9]
  - @saleor/apps-otel@2.2.0
  - @saleor/apps-shared@1.12.3
  - @saleor/apps-logger@1.5.5

## 2.1.8

### Patch Changes

- 94c52129: Update to Next.js 15
  - @saleor/apps-logger@1.5.4
  - @saleor/apps-otel@2.1.5
  - @saleor/react-hook-form-macaw@0.2.14
  - @saleor/sentry-utils@0.2.4
  - @saleor/apps-shared@1.12.2
  - @saleor/apps-ui@1.2.12
  - @saleor/webhook-utils@0.2.5

## 2.1.7

### Patch Changes

- Updated dependencies [1aff5e42]
  - @saleor/apps-logger@1.5.4
  - @saleor/apps-otel@2.1.5

## 2.1.6

### Patch Changes

- a76465fb: Update `@saleor/app-sdk` to `v1.0.0`
- Updated dependencies [a76465fb]
  - @saleor/apps-logger@1.5.3
  - @saleor/apps-otel@2.1.4

## 2.1.5

### Patch Changes

- 339518c2: Fixed how we initialize Sentry SDK for API routes when runtime is Node.js. After this change we will use `NodeClient` directly from Sentry SDK to avoid interfering with our OTEL setup. We also removed not needed Sentry integration for edge runtime

## 2.1.4

### Patch Changes

- c8e61ac2: Updated Sentry to 9.6.1
- da9899d5: Cleanup deps, peerDeps & devDependencies for package
- Updated dependencies [da9899d5]
  - @saleor/react-hook-form-macaw@0.2.14
  - @saleor/webhook-utils@0.2.5
  - @saleor/apps-logger@1.5.2
  - @saleor/apps-shared@1.12.2
  - @saleor/apps-otel@2.1.3
  - @saleor/apps-ui@1.2.12
  - @saleor/sentry-utils@0.2.4

## 2.1.3

### Patch Changes

- Updated dependencies [6e94e99c]
  - @saleor/apps-otel@2.1.2

## 2.1.2

### Patch Changes

- 996d9be1: Use [PNPM catalogs](https://pnpm.io/catalogs) feature to ensure that dependencies are in sync between different packages in monorepo.
- aa1c7597: Added new attributes to OTEL setup - it will allow better GitHub integration with our OTEL provider
- Updated dependencies [996d9be1]
- Updated dependencies [aa1c7597]
  - @saleor/react-hook-form-macaw@0.2.13
  - @saleor/webhook-utils@0.2.4
  - @saleor/apps-logger@1.5.1
  - @saleor/apps-shared@1.12.1
  - @saleor/apps-otel@2.1.1
  - @saleor/apps-ui@1.2.11
  - @saleor/sentry-utils@0.2.4

## 2.1.1

### Patch Changes

- 8154e9e9: Use `AwsInstrumentation` to auto instrument DynamoDB calls
- Updated dependencies [8154e9e9]
  - @saleor/apps-otel@2.1.0

## 2.1.0

### Minor Changes

- 3c4358ae: Setup OTEL via instrumentation hook. After this change app will use [official way](https://nextjs.org/docs/14/app/building-your-application/optimizing/open-telemetry) of setting up OTEL. There are no visible changes to the end user.

### Patch Changes

- defa0b60: Rename `wrapWithSpanAttributes` to `withSpanAttributes`. No changes to the end user.
- e3fe0f70: Use `@vercel/otel` package to setup OTEL. After this change spans will be automatically flushed by Vercel.
- Updated dependencies [3c4358ae]
- Updated dependencies [9cfb8ace]
- Updated dependencies [e3fe0f70]
- Updated dependencies [23a31eb4]
- Updated dependencies [defa0b60]
- Updated dependencies [defa0b60]
  - @saleor/apps-otel@2.0.0
  - @saleor/apps-logger@1.5.0
  - @saleor/apps-shared@1.12.0

## 2.0.7

### Patch Changes

- b3e136b0: Add `saleor-app` prefix to `package.json` so names of npm app projects are in sync with names of Vercel projects. No visible changes to the user.

## 2.0.6

### Patch Changes

- 5cf7d541: Set Vercel function memory allocation to 256 MB and max duration to 15 seconds.
- fd3bb012: Added logger context and OTEL wrappers to tRPC API routes with Sentry support. After this change 5xx errors will be send to Sentry and we will see tRPC related endpoints in OTEL.

## 2.0.5

### Patch Changes

- 2f06b1e9: Bumping app-sdk to v0.52.0 - adding native APL support for vercel-kv and redis
- a8f63fc4: Modified vercel.json to allow multiple regions. Now Vercel will replicate function in "dub1" and "iad1"
- 99f64efc: - Fixed bug in webhook migration script that was causing app webhooks to be disabled by migration
  - Awaited Segment flush event - after this change events will be properly send to Segment
  - Added user email to properties sent to Segment.

## 2.0.4

### Patch Changes

- 0f0bff21: Move `ThemeSynchronizer` utility to shared packages.
- 989cb683: - Changed what we sent to Segment to be in sync with their [spec](https://segment.com/docs/connections/spec/ecommerce/v2/)
  - Added new Saleor event - `OrderConfirmed` that will be mapped to Segment `OrderCompleted`
  - Removed Saleor event - `OrderCreated` - it didn't have respective Segment event

## 2.0.3

### Patch Changes

- b61ce914: Added DynamoDB APL. This APL is using DynamoDB as storage.
- 820f5b90: Cleanup Segment app - rename of files or fix naming.
- 36aea8d9: Store app config in DynamoDB instead of Saleor app metadata.

## 2.0.2

### Patch Changes

- 0db174a8: Removed regex escape for `ALLOWED_DOMAINS_URL` env variable from register handler. It isn't user input and escaping regex was causing problem with apps installation.

## 2.0.1

### Patch Changes

- Updated dependencies [9bbf9ee5]
- Updated dependencies [9bbf9ee5]
  - @saleor/apps-logger@1.4.3
  - @saleor/react-hook-form-macaw@0.2.12
  - @saleor/webhook-utils@0.2.3
  - @saleor/apps-shared@1.11.4
  - @saleor/apps-otel@1.3.5
  - @saleor/apps-ui@1.2.10
