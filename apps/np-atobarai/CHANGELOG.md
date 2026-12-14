# saleor-app-payment-np-atobarai

## 1.8.4

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 1.8.3

### Patch Changes

- d102566: Payment webhooks for a channel whose NP Atobarai configuration can't be read now answer that the app is not configured. Before, the webhook failed with an unhandled error.
- 4f5fa1d: Only Saleor installing this app can now set up or replace its installation in your store. Before, another app installed in the same store could send its own token to the app's install endpoint and take over the installation, so the app stopped working in that store until you reinstalled it. Installing and reinstalling the app works as before.
- Updated dependencies [d102566]
- Updated dependencies [4921b95]
  - @saleor/dynamo-config-repository@1.0.11
  - @saleor/apps-ui-next@0.4.0

## 1.8.2

### Patch Changes

- Updated dependencies [4717127]
- Updated dependencies [bbd5171]
  - @saleor/apps-ui-next@0.3.0
  - @saleor/stale-installations-cleanup@0.5.0

## 1.8.1

### Patch Changes

- Updated dependencies [66e51de]
- Updated dependencies [9fa73d0]
  - @saleor/apps-otel@2.5.0
  - @saleor/apps-shared@1.18.0
  - @saleor/apps-logger@1.6.11
  - @saleor/stale-installations-cleanup@0.4.2
  - @saleor/apps-trpc@4.0.5
  - @saleor/dynamo-config-repository@1.0.10

## 1.8.0

### Minor Changes

- 2cbc2a1: The configuration pages now match the Saleor Dashboard. A setup checklist shows what is left before checkout can offer NP Atobarai, and each configuration shows whether it uses sandbox or live and how many channels use it. Each JPY channel now shows which configuration it uses. Deleting a configuration now asks for confirmation and says how many channels it affects.

  When a new configuration fails to validate, the error now appears under the field that caused it. Before, every field showed the error from the configuration name.

## 1.7.5

### Patch Changes

- c7cc47f: App screens in the Dashboard load faster. Before, every request from the app screen downloaded Saleor's signing keys again to check the Dashboard token, adding up to almost a second per request. Now the app checks the token against the keys it saved at installation, and downloads them from Saleor only when they change.
- Updated dependencies [1053c98]
  - @saleor/apps-logger@1.6.10
  - @saleor/dynamo-config-repository@1.0.9
  - @saleor/apps-shared@1.17.5
  - @saleor/stale-installations-cleanup@0.4.1
  - @saleor/apps-trpc@4.0.5

## 1.7.4

### Patch Changes

- Updated dependencies [ef64608]
  - @saleor/stale-installations-cleanup@0.4.0

## 1.7.3

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 1.7.2

### Patch Changes

- fa2a728: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.

## 1.7.1

### Patch Changes

- Updated dependencies [c1a728f]
- Updated dependencies [840a60d]
  - @saleor/apps-logger@1.6.9
  - @saleor/apps-shared@1.17.4
  - @saleor/dynamo-config-repository@1.0.8
  - @saleor/stale-installations-cleanup@0.3.1
  - @saleor/apps-trpc@4.0.5

## 1.7.0

### Minor Changes

- cf92cf5: Stale installations cleanup now only removes data of installations on the Saleor Cloud it is configured for. Set `SALEOR_CLOUD_ROOT_DOMAINS` to that Cloud's root domains, comma separated, e.g. `saleor.cloud,eu.saleor.cloud`. Until it is set, the job doesn't run.

  Before, Saleor Cloud reported any environment it doesn't host as gone, so data of installations on another Saleor Cloud (e.g. staging), on self-hosted Saleor or on custom domains would have been removed. Now only installations at `<name>.<root domain>` are checked; everything else is kept and counted as `skipped` in the summary.

### Patch Changes

- Updated dependencies [cf92cf5]
- Updated dependencies [888f9ab]
  - @saleor/stale-installations-cleanup@0.3.0

## 1.6.1

### Patch Changes

- b08cb53: Stale installations cleanup logs now fit in Vercel's limit of 256 log lines per request. Before, it logged one line per stale installation, so with many of them the remaining installations and the final summary were dropped from the logs. Now it logs the summary (`checked`, `unknown`, `stale`, `items`) first, then lists stale installations 100 per line, then the result.
- Updated dependencies [b08cb53]
  - @saleor/stale-installations-cleanup@0.2.0

## 1.6.0

### Minor Changes

- c94bfe4: The app now cleans up after deleted Saleor Cloud environments. A daily job asks Saleor Cloud which environments the app is installed in still exist, by their Saleor Cloud or custom domain, and removes everything the app stored for those that are gone. Before, data of deleted environments stayed in the app's database indefinitely.

  The job only runs once `CRON_SECRET`, `SALEOR_CLOUD_API_URL` and `SALEOR_CLOUD_OIDC_AUDIENCE` are set. It starts in dry-run mode, logging what it would remove; set `STALE_INSTALLATIONS_CLEANUP_DRY_RUN=false` to delete.

### Patch Changes

- 88e026b: The app now refuses to start when a secret it sends in HTTP headers (`CRON_SECRET`, `UPSTASH_TOKEN`, `OTEL_ACCESS_TOKEN`) contains non-ASCII characters, and the error names the variable. Before, the app started normally and then the requests using that secret failed at runtime. If one of these secrets has accented or other non-ASCII letters, replace it.
- Updated dependencies [c94bfe4]
  - @saleor/stale-installations-cleanup@0.1.0

## 1.5.10

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 1.5.9

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 1.5.8

### Patch Changes

- Updated dependencies [ab5a656]
  - @saleor/apps-logger@1.6.8
  - @saleor/dynamo-config-repository@1.0.7
  - @saleor/apps-shared@1.17.3
  - @saleor/apps-trpc@4.0.5

## 1.5.7

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.

## 1.5.6

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.
- ca6d84d: Invalid webhook requests (wrong event, unregistered Saleor instance, bad signature) are now logged as warnings instead of errors. Before, any malformed request sent to the app was logged as an error and could trigger false alerts. The app still rejects these requests with the same 4xx response, and unexpected failures are still logged as errors.

## 1.5.5

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 1.5.4

### Patch Changes

- 635e29e: Upgraded Sentry SDK to v10. Previously, Sentry context (breadcrumbs, tags, user) could leak between concurrent requests handled by the same server instance. Now each request gets its own isolated Sentry scope, so error reports only contain data from the request that failed.

  Sentry no longer wraps API route handlers. Previously, this wrapper stopped OpenTelemetry from recording spans created inside handlers. Now those spans appear in traces again. Errors from API routes are still reported to Sentry.

- abdba39: Fixed OpenTelemetry spans that could go missing when a route was loaded before instrumentation was registered. Previously, tracers created at module load (e.g. DynamoDB APL) could stay silent; now they share the same OpenTelemetry instance as instrumentation and always record spans. This also prepares the apps for the Next.js 16 upgrade, where this load order happens on Vercel.
- Updated dependencies [4c5c512]
  - @saleor/apps-logger@1.6.7
  - @saleor/dynamo-config-repository@1.0.6
  - @saleor/apps-shared@1.17.2
  - @saleor/apps-trpc@4.0.5

## 1.5.3

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1
  - @saleor/apps-trpc@4.0.5

## 1.5.2

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0
  - @saleor/apps-trpc@4.0.5

## 1.5.1

### Patch Changes

- Updated dependencies [9c585ac]
  - @saleor/apps-otel@2.4.2
  - @saleor/apps-logger@1.6.6
  - @saleor/apps-shared@1.16.2
  - @saleor/dynamo-config-repository@1.0.5
  - @saleor/apps-trpc@4.0.5

## 1.5.0

### Minor Changes

- b7efe3b: Dropped support for Saleor 3.21. Before, these apps could be installed on Saleor 3.21 and newer. Now, the minimum supported version is 3.22 - installing on an older Saleor will be rejected by the Dashboard. Saleor 3.21 users should stay on the previous app release until they upgrade their Saleor instance.

### Patch Changes

- Updated dependencies [53fa836]
  - @saleor/apps-logger@1.6.5
  - @saleor/dynamo-config-repository@1.0.4
  - @saleor/apps-shared@1.16.1
  - @saleor/apps-trpc@4.0.5

## 1.4.13

### Patch Changes

- 40321e5: Apps now identify themselves when they call the Saleor GraphQL API. Before, requests
  went out with the runtime's default `User-Agent`, so it was impossible to tell from
  Saleor's access logs which app produced them. Now every server-side request carries
  `User-Agent: <app-package-name>/<app-version>`, e.g. `saleor-app-avatax/3.1.0`.
- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0
  - @saleor/apps-trpc@4.0.5

## 1.4.12

### Patch Changes

- Updated dependencies [d78dcb0]
- Updated dependencies [d78dcb0]
  - @saleor/apps-shared@1.15.0
  - @saleor/apps-ui@1.4.0
  - @saleor/apps-trpc@4.0.5

## 1.4.11

### Patch Changes

- c8a4efe: When environment variables fail validation at startup, the app now prints a readable error message and the offending fields, then exits with code 1 — instead of dumping a long stack trace. Before: a wall of webpack stack frames around `Invalid environment variables`. After: e.g. `Validation error: Required at "SECRET_KEY"` followed by a JSON list of the failing fields.

## 1.4.10

### Patch Changes

- 9044c32: Upgraded protobufjs to v7.5.8 to fix the following CVEs: CVE-2026-41242,
  CVE-2026-44290, CVE-2026-44291, CVE-2026-44292, CVE-2026-44293,
  CVE-2026-44294, CVE-2026-44295, CVE-2026-45740.

  This is only relevant for you if you use & enabled OpenTelemetry.

## 1.4.9

### Patch Changes

- 2865a4f: Upgraded next.js to v15.5.18, more info: https://vercel.com/changelog/next-js-may-2026-security-release

## 1.4.8

### Patch Changes

- 4af78c1: Failed JWT verification in tRPC procedures no longer reports to Sentry as an error. Before, an expired or invalid token raised a 500 (or 403) and produced an error in monitoring even though it was a normal client-side auth failure. Now it logs a warning and returns 401, so dashboards stay clean and the client can react to the auth state correctly.

## 1.4.7

### Patch Changes

- 0744721: Added support for changing `SECRET_KEY` in production environment.

  In order to use new secret key add `NEW_SECRET_KEY` env variable.
  App will use `NEW_SECRET_KEY` for saving new configurations, and will use existing `SECRET_KEY` as a fallback for decryption.

  To update all configurations in all app instances, use rotation script in each app: `pnpm rotate-secret-key`.

  For more details read `packages/shared/src/key-rotation/README.md` documentation

- Updated dependencies [0744721]
  - @saleor/apps-shared@1.14.5
  - @saleor/apps-trpc@4.0.5

## 1.4.6

### Patch Changes

- 91f6d5f: Added support for OIDC between AWS and Vercel (using `@vercel/oidc-aws-credentials-provider`). Now, when `AWS_ARN` env variable is provided, it will take precedence over IAM secrets. This is more secure way to authenticate and is preferred. IAM secrets stay supported, e.g. for local DynamoDB setup.

## 1.4.5

### Patch Changes

- Updated dependencies [ff4174e]
  - @saleor/apps-shared@1.14.4
  - @saleor/apps-trpc@4.0.5

## 1.4.4

### Patch Changes

- b33bd4e: Fixed fulfillment-tracking-number-updated handler and changed order of validation. Now app will quit if transactions don't include app's own transactions quietly. Previously app was reporting warning for multiple transactions, even if none of them was created by Atobarai

## 1.4.3

### Patch Changes

- 622d13c: Updated GraphQL schema to 3.23

## 1.4.2

### Patch Changes

- 77e64cb: Fixed fulfillment webhook failing for orders with "ghost" transactions. Previously, the app rejected any order with more than one Saleor transaction. Now it filters transactions by status, keeping only those with CHARGE_SUCCESS or AUTHORIZATION_SUCCESS events, and proceeds if exactly one completed transaction exists. Added order notes when fulfillment reporting is skipped due to missing or multiple completed transactions.

## 1.4.1

### Patch Changes

- 3ecde04: Updated @saleor/app-sdk to v1.7.1
- b57266c: Attach Saleor domain to Sentry events for better aggregation
- Updated dependencies [3ecde04]
  - @saleor/apps-domain@1.0.3
  - @saleor/dynamo-config-repository@1.0.3
  - @saleor/errors@1.0.2
  - @saleor/apps-logger@1.6.4
  - @saleor/apps-otel@2.4.1
  - @saleor/react-hook-form-macaw@0.2.17
  - @saleor/sentry-utils@0.2.6
  - @saleor/apps-shared@1.14.3
  - @saleor/apps-trpc@4.0.5
  - @saleor/apps-ui@1.3.3

## 1.4.0

### Minor Changes

- fab1f78: Webhook responses now return plain text response to Saleor, so it should be properly displayed in dashboard "webhook errors". Previously app was returning `{"message": "..."}` which is not recognized shape officially by Saleor nor Dashboard - it was rendered like text anyway.

### Patch Changes

- 0484f64: Add error cause for verifyJwt failures on tRPC
- 8cc005b: Updated aws-sdk packages and dynamodb-toolbox to latest versions

## 1.3.7

### Patch Changes

- ddfa9593: Changed how generated graphql->typescript types work. Now only types that are directly or indirectly connected to written documents (mutations, queries) are generated

## 1.3.6

### Patch Changes

- d9bb00f5: GraphQL schema has been refreshed to use latest 3.22 (this updates schema but does not change which APIs are executed)
- c1cbffb4: Applied "consistent imports" rule from ESLint to ensure type-only imports are marked with `import type` clause. This should improve tree shaking and reduce side effects
- dec95470: Removed nested graphql.schema files for each app/package and added root schema. Now all packages have symlink pointing to the same file.
- Updated dependencies [f0d36e14]
  - @saleor/apps-shared@1.14.2
  - @saleor/apps-trpc@4.0.4
  - @saleor/apps-domain@1.0.2
  - @saleor/dynamo-config-repository@1.0.2
  - @saleor/errors@1.0.1
  - @saleor/apps-logger@1.6.3
  - @saleor/apps-otel@2.4.0
  - @saleor/react-hook-form-macaw@0.2.16
  - @saleor/apps-ui@1.3.2

## 1.3.5

### Patch Changes

- d7ce7f67: Added client-side error capturing so client exceptions are reported to Sentry.

## 1.3.4

### Patch Changes

- 07057788: Update DynamoDB/AWS & Toolbox dependencies

## 1.3.3

### Patch Changes

- d5d7a4fe: Introduced lib t3-oss/env, which adds build-time env variables validation. Now all env variables are statically declared and exposed type-safe way
- 6e5f69c5: Added max DynamoDB connection and request limits (2s for connection, 5s for request), so in case of downtime, app will terminate earlier

## 1.3.2

### Patch Changes

- 9c46f935: Changed refund logic that improperly matched refunds - now it uses transaction total instead order total to decide if refund is full

## 1.3.1

### Patch Changes

- 560c3de4: Added logging to DynamoDB APL for better debugging and error visibility.

## 1.3.0

### Minor Changes

- 0c477d55: Added granular error handling, which will return more precise error messages in cases of errors. Also many errors were handled, meaning "status 200" will be returned in case of valid event, that misses necessary data like payload required to process the request. Previously it was not handled and caused "status 500" reported to Saleor.

### Patch Changes

- 1577f747: Added more verbose error for sdk webhook execution, this should help debugging early request validation
- 2a4f27ad: Fixed how AWS sdk is initialized by explicitly passing credentials. This is caused by Vercel issue, which started to implicitly override some of our credentials by injecting their own.

## 1.2.9

### Patch Changes

- 214974b2: Fixed Zod validation errors raising exceptions. Validation errors in customer data, delivery destination, and money fields now return warnings instead of throwing exceptions, preventing HTTP 500 responses to Saleor webhooks.
- 214974b2: Renamed `MalformedRequestResponse` to `InvalidEventDataResponse` to better reflect its purpose. This response is used for validation errors in event data, not malformed payloads.

## 1.2.8

### Patch Changes

- 204d4889: Fixed HTTP 500 errors when customer data (email, phone, billing address) is missing.
  These validation errors now return HTTP 202 instead, preventing Saleor webhook circuit breaker from disabling payment webhooks.
- c5850b91: Zod validation errors will no longer cause app to throw unexpected exception, and instead will be properly handled.
  Previously they were not caught and caused app to send `logger.error`

## 1.2.7

### Patch Changes

- e2eb32bb: Additionally print warning logs for raw Atobarai responses

## 1.2.6

### Patch Changes

- 9e17703c: Updated tTRPC to 10.45.3

## 1.2.5

### Patch Changes

- c0533509: Removed unnecessary error log (duplicated) for trpc

## 1.2.4

### Patch Changes

- f25d5c2c: Loosen validation of Atobarai error response. Now app will accept shape of errors containing arbitrary strings, without expecting their specific literal value.
- Updated dependencies [37b91c88]
  - @saleor/apps-otel@2.4.0
  - @saleor/apps-logger@1.6.3
  - @saleor/dynamo-config-repository@1.0.2

## 1.2.3

### Patch Changes

- 7c891443: App will now return `apiError` field that (if available) comes from Atobarai API. It will be returned in TransactionInitializeSession and TransactionProcessSession webhook responses, together with existing errors. Error codes are internal to Atobarai API and can be verified in relevant API docs

## 1.2.2

### Patch Changes

- 8687dd7d: Accept zipcode with format "xxx-xxxx" (dash). Previously app was throwing internally, because address library was expecting different format.

## 1.2.1

### Patch Changes

- 985bcfaa: Fallback to original address city and city area if zip code can't be resolved

## 1.2.0

### Minor Changes

- 9fda34e8: App is now using official Japanese post database to resolve city and neighbourhood from the provided zipcode

### Patch Changes

- c91ab827: Fixed formatting address resolved for Atobarai - it will include city & city area
- 98459d79: Updated Next.js to 15.2.6
- b1f10da0: Added logs when app fails to install due to error in APL, or due to disallowed domain and when app installs successfully
- Updated dependencies [98459d79]
  - @saleor/apps-domain@1.0.2
  - @saleor/dynamo-config-repository@1.0.1
  - @saleor/errors@1.0.1
  - @saleor/apps-logger@1.6.2
  - @saleor/apps-otel@2.3.1
  - @saleor/react-hook-form-macaw@0.2.16
  - @saleor/apps-shared@1.14.1
  - @saleor/apps-trpc@4.0.4
  - @saleor/apps-ui@1.3.2

## 1.1.3

### Patch Changes

- 3f2e2f51: Changed some of Saleor webhook response statuses.

  Previously, app either returned 5xx (if we expect Saleor to retry) or 4xx (if we can't process, for various reasons, but we don't want a retry).

  Due to upcoming Saleor Circuit Breaker mechanism, we no longer can rely on 4xx status for every case. After this change, app will sometimes return status 202 in case of error.

  For example - when app is not configured, it's expected that 4xx is returned and Saleor will disable not configured app eventually. But in case of webhooks that are not processable _sometimes_,
  app will return ACCEPTED code and exit gracefully. This way, Saleor will not disable healthy webhooks, that can't be process under certain conditions

## 1.1.2

### Patch Changes

- ac8ee7c7: Changed errors handling - now MalformedRequest returns 400 (as expected) instead of 500. This way we clearly distinguish between application failure and request that can't be processed. Additionally for async webhooks, Saleor will not retry the request. Also, errors from Atobarai API are logged as warnings, because usually they are related to incorrect business data (like addresses) - hence app should not indicate failures

## 1.1.1

### Patch Changes

- 86747b3c: When users open app outside of Saleor Dashboard's iframe we will now display an error message with explanation. Previously we rendered app's UI, which caused frontend to make requests to the app without any required data (tokens, saleorApiUrl, etc.) which resulted in error logs.

## 1.1.0

### Minor Changes

- 82acd5e2: Add support for payment method details in transaction events. The NP Atobarai app now includes payment method information when reporting transaction events to Saleor. This feature is available for Saleor 3.22+ and includes:

  - New `SaleorPaymentMethodDetails` class for formatting NP Atobarai payment method data to Saleor format
  - Payment method details included in transaction-initialize-session webhook responses
  - Payment method details included in transaction-process-session webhook responses
  - Comprehensive unit test coverage with snapshot testing to ensure correct payment method structure

### Patch Changes

- Updated dependencies [6b9305d3]
  - @saleor/apps-shared@1.14.0
  - @saleor/apps-trpc@4.0.3

## 1.0.0

### Major Changes

- a123d625: Production release of NP Atobarai App. To learn more about the app check [Saleor](https://docs.saleor.io/developer/app-store/apps/np-atobarai/overview) docs.

## 0.0.6

### Patch Changes

- 16b87f53: Update MacawUI to 1.3.0
- a7c1cedf: Updated @saleor/app-sdk to 1.3.0
- Updated dependencies [16b87f53]
  - @saleor/react-hook-form-macaw@0.2.15
  - @saleor/apps-shared@1.13.1
  - @saleor/apps-ui@1.3.1
  - @saleor/apps-trpc@4.0.3

## 0.0.5

### Patch Changes

- 4c6ab870: Used DynamoAPL from app-sdk instead local package.

## 0.0.4

### Patch Changes

- 7a834f53: Used shared EmptyConfigs component form @saleor/apps-ui
- b1c0139a: Use ConfigsList from shared package
- Updated dependencies [7a834f53]
- Updated dependencies [b1c0139a]
- Updated dependencies [7a834f53]
- Updated dependencies [674b4fa0]
  - @saleor/apps-ui@1.3.0

## 0.0.3

### Patch Changes

- Updated dependencies [b07a2e12]
- Updated dependencies [44a9bfd3]
- Updated dependencies [b07a2e12]
  - @saleor/apl-dynamo@2.0.0
  - @saleor/dynamo-config-repository@1.0.0
  - @saleor/errors@1.0.0
  - @saleor/apps-domain@1.0.1
  - @saleor/apps-logger@1.6.1

## 0.0.2

### Patch Changes

- Updated dependencies [277d3773]
- Updated dependencies [00070dc3]
  - @saleor/apps-domain@1.0.0
  - @saleor/apps-shared@1.13.0
  - @saleor/apps-trpc@4.0.3
