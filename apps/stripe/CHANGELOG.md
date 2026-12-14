# saleor-app-payment-stripe

## 2.16.9

### Patch Changes

- 1e01962: Fixed amounts for ISK, UGX and MGA payments. Before, the app used ISO 4217 decimal places, which differ from Stripe's for these currencies. A 500 ISK or 500 UGX order was charged as 5, and Saleor still recorded it as fully paid. ISK and UGX totals not divisible by 100 (for example 4,990 ISK) were rejected by Stripe. A 500 MGA order would have been charged as 50,000 MGA. Now the app sends Stripe the amounts it expects and records the amounts Stripe processed. Other currencies are not affected.

## 2.16.8

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 2.16.7

### Patch Changes

- 4f5fa1d: Only Saleor installing this app can now set up or replace its installation in your store. Before, another app installed in the same store could send its own token to the app's install endpoint and take over the installation, so the app stopped working in that store until you reinstalled it. Installing and reinstalling the app works as before.
- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 2.16.6

### Patch Changes

- Updated dependencies [4717127]
- Updated dependencies [bbd5171]
  - @saleor/apps-ui-next@0.3.0
  - @saleor/stale-installations-cleanup@0.5.0

## 2.16.5

### Patch Changes

- Updated dependencies [66e51de]
- Updated dependencies [9fa73d0]
  - @saleor/apps-otel@2.5.0
  - @saleor/apps-shared@1.18.0
  - @saleor/apps-logger@1.6.11
  - @saleor/stale-installations-cleanup@0.4.2
  - @saleor/apps-trpc@4.0.5

## 2.16.4

### Patch Changes

- c7cc47f: App screens in the Dashboard load faster. Before, every request from the app screen downloaded Saleor's signing keys again to check the Dashboard token, adding up to almost a second per request. Now the app checks the token against the keys it saved at installation, and downloads them from Saleor only when they change.
- Updated dependencies [1053c98]
  - @saleor/apps-logger@1.6.10
  - @saleor/apps-shared@1.17.5
  - @saleor/stale-installations-cleanup@0.4.1
  - @saleor/apps-trpc@4.0.5

## 2.16.3

### Patch Changes

- 4a74d0b: You can now validate the `data` your storefront sends to `transactionInitialize` against a published JSON Schema at `/.well-known/TransactionInitializeSessionRequestData.schema.json`. Before, the only way to find out a payload was wrong was a `ParseError` response from the app. The schema lists the supported payment methods and is generated from the app's own validation, so it always matches what the app accepts. The app's behavior is unchanged.
- Updated dependencies [acb92fe]
  - @saleor/apps-ui-next@0.2.2

## 2.16.2

### Patch Changes

- Updated dependencies [ef64608]
  - @saleor/stale-installations-cleanup@0.4.0

## 2.16.1

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 2.16.0

### Minor Changes

- 4babe9c: You can now have the app create Stripe customers for signed-in buyers, so their name, email, phone and addresses show on their payments in Stripe Dashboard. Before, card payments usually had no buyer name, because only wallets like Apple Pay or Google Pay send it to Stripe.

  Customer creation is off by default and is turned on per Stripe configuration. It needs the "Customers - Write" permission on the restricted key; the app checks the key when you turn it on. Signed-in buyers keep one Stripe customer across their orders. Guest payments are unchanged: Stripe groups them as guest customers, and the buyer's name comes from the billing details your storefront sends with the payment. If the key loses the permission later, payments keep working without customer details, the app turns customer creation off and reports it as an app problem.

## 2.15.1

### Patch Changes

- bea485a: A temporary Stripe problem (rate limit, network error, Stripe outage) during `transactionProcess` no longer leaves a paid checkout showing nothing charged. Before, the app reported a final charge or authorization failure, and Saleor then ignored the successful payment Stripe confirmed moments later. Now the app responds with an error, so Saleor doesn't count the failure: your storefront can call `transactionProcess` again, and the payment confirmed by Stripe is counted. On this error the response no longer includes the `data` object with Stripe error details.

## 2.15.0

### Minor Changes

- f07e1f0: Stripe payments made during checkout now get the Saleor order number after the order is placed. When Saleor creates an order from a checkout, the app adds `saleor_order_id`, `saleor_order_number` and `saleor_checkout_id` metadata to the order's Stripe payment intents, and sets their description to "Saleor Order #<number>".

  Before, payments captured right away during checkout never had the order number, because the order didn't exist yet when Stripe created the payment.

  This needs the new "Manage orders" permission. New installations get it automatically. For existing installations, the configuration page shows a banner that asks a staff member with the "Manage apps" permission to grant it. After it's granted, the app turns the feature on by itself.

### Patch Changes

- fa2a728: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.

## 2.14.1

### Patch Changes

- 840a60d: Stale installations cleanup now removes data of a deleted Saleor Cloud environment even when its Stripe configuration can no longer be decrypted, for example because it was encrypted with a key that is no longer configured. Before, the cleanup failed for such an installation on every run and kept its data. The Stripe webhook of such a configuration can't be removed, because its restricted key can't be read.
- Updated dependencies [c1a728f]
- Updated dependencies [840a60d]
  - @saleor/apps-logger@1.6.9
  - @saleor/apps-shared@1.17.4
  - @saleor/stale-installations-cleanup@0.3.1
  - @saleor/apps-trpc@4.0.5

## 2.14.0

### Minor Changes

- cf92cf5: Stale installations cleanup now only removes data of installations on the Saleor Cloud it is configured for. Set `SALEOR_CLOUD_ROOT_DOMAINS` to that Cloud's root domains, comma separated, e.g. `saleor.cloud,eu.saleor.cloud`. Until it is set, the job doesn't run.

  Before, Saleor Cloud reported any environment it doesn't host as gone, so data of installations on another Saleor Cloud (e.g. staging), on self-hosted Saleor or on custom domains would have been removed. Now only installations at `<name>.<root domain>` are checked; everything else is kept and counted as `skipped` in the summary.

- 888f9ab: When the stale installations cleanup removes data of a deleted Saleor Cloud environment, the Stripe app now also deletes that environment's webhooks in the merchant's Stripe account, using each configuration's restricted key. Before, those webhooks stayed and Stripe kept sending events to the app for an environment that no longer exists.

  A webhook that is already gone, or a restricted key that was revoked, counts as done. On any other error the installation's data is kept and the next run tries again.

### Patch Changes

- Updated dependencies [cf92cf5]
- Updated dependencies [888f9ab]
  - @saleor/stale-installations-cleanup@0.3.0

## 2.13.1

### Patch Changes

- b08cb53: Stale installations cleanup logs now fit in Vercel's limit of 256 log lines per request. Before, it logged one line per stale installation, so with many of them the remaining installations and the final summary were dropped from the logs. Now it logs the summary (`checked`, `unknown`, `stale`, `items`) first, then lists stale installations 100 per line, then the result.
- Updated dependencies [b08cb53]
  - @saleor/stale-installations-cleanup@0.2.0

## 2.13.0

### Minor Changes

- c94bfe4: The app now cleans up after deleted Saleor Cloud environments. A daily job asks Saleor Cloud which environments the app is installed in still exist, by their Saleor Cloud or custom domain, and removes everything the app stored for those that are gone. Before, data of deleted environments stayed in the app's database indefinitely.

  The job only runs once `CRON_SECRET`, `SALEOR_CLOUD_API_URL` and `SALEOR_CLOUD_OIDC_AUDIENCE` are set. It starts in dry-run mode, logging what it would remove; set `STALE_INSTALLATIONS_CLEANUP_DRY_RUN=false` to delete.

### Patch Changes

- 88e026b: The app now refuses to start when a secret it sends in HTTP headers (`CRON_SECRET`, `UPSTASH_TOKEN`, `OTEL_ACCESS_TOKEN`) contains non-ASCII characters, and the error names the variable. Before, the app started normally and then the requests using that secret failed at runtime. If one of these secrets has accented or other non-ASCII letters, replace it.
- 88e026b: `APL=saleor-cloud` is no longer accepted, and the app now refuses to start with an error naming `APL`. That storage option was removed from the app SDK earlier. Before, most apps started anyway and then failed on the first request, and the Stripe app quietly saved auth data to a local file instead. If you still use this value, switch `APL` to `dynamodb`, `upstash` or `file`.
- Updated dependencies [c94bfe4]
  - @saleor/stale-installations-cleanup@0.1.0

## 2.12.0

### Minor Changes

- d87f0b4: You can now find Saleor orders and checkouts from the Stripe Dashboard. Payment intents and refunds now include `saleor_order_id`, `saleor_order_number` and `saleor_checkout_id` metadata when the app knows them. Payments started for an existing order also get the description "Saleor Order #<number>".

  Before, payment intents only had the ID of the Saleor checkout or order they were started for. Payments created from a checkout get the order details when the payment is captured or refunded. Payments captured right away during checkout still don't have the order number, because the order doesn't exist yet when Stripe creates the payment. Order details are added after the app's webhooks are migrated, which happens on the app's deployment.

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.
- 7e746f3: If the app can't report a problem to your Saleor Dashboard, it now logs a warning instead of an error. Before, this case was logged as an error even though payment processing was not affected. One example is when the Saleor environment that a Stripe webhook points to was deleted.

## 2.11.5

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 2.11.4

### Patch Changes

- Updated dependencies [ab5a656]
  - @saleor/apps-logger@1.6.8
  - @saleor/apps-shared@1.17.3
  - @saleor/apps-trpc@4.0.5

## 2.11.3

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.
- 8a86989: Fixed Stripe reporting failed webhook deliveries for events the app should ignore. Stripe sends events for every payment in the account to each webhook endpoint, so the app also receives events for payments it didn't create:

  - payments created outside of Saleor, for example Payment Links or other integrations
  - payments created by a different Saleor environment connected to the same Stripe account in the same mode

  Before: the app answered these events with HTTP 400. Stripe kept retrying them for up to 3 days, sent "having trouble delivering webhooks" emails, and could eventually disable the endpoint.

  After: the app acknowledges these events with HTTP 200 and ignores them. Payments created by the environment itself are processed as before.

  When events come from a different Saleor environment, the app also shows an App Problem in the Dashboard for the affected configuration. It recommends using a separate Stripe account or sandbox for each environment. The problem is cleared when the configuration is updated or removed.

## 2.11.2

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.
- c5db97f: You now see an App Problem when Stripe keeps sending webhook events from a previous installation of the app whose configuration no longer exists. This happens when the app is reinstalled while the old webhook endpoint is still active in Stripe. The app can't remove that webhook without the old configuration, so the problem asks you to delete it in your Stripe Dashboard. Repeated events are grouped into one problem per day. Before, this was only logged as an internal error.

## 2.11.1

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27
- d3e9a93: Fixed payment method details (e.g. card brand and last digits) missing on transactions for Saleor 3.23 and newer. Before, the Stripe webhook sent payment method details only on Saleor 3.22. If the Stripe webhook arrived before the shopper returned to the storefront, or Saleor completed the checkout itself, the transaction had no payment method. Now the details are always sent from the Stripe webhook.

## 2.11.0

### Minor Changes

- 649ea54: Added support for Pay by Bank (`pay_by_bank`), MobilePay (`mobilepay`) and Revolut Pay (`revolut_pay`) payment methods. Previously, sending any of these as `paymentMethod` in `transactionInitializeSession` returned an `UnsupportedPaymentMethodError`. Now a PaymentIntent is created for them. MobilePay and Revolut Pay support both AUTHORIZATION and CHARGE flows. Pay by Bank is always charged immediately.

## 2.10.1

### Patch Changes

- 635e29e: Upgraded Sentry SDK to v10. Previously, Sentry context (breadcrumbs, tags, user) could leak between concurrent requests handled by the same server instance. Now each request gets its own isolated Sentry scope, so error reports only contain data from the request that failed.

  Sentry no longer wraps API route handlers. Previously, this wrapper stopped OpenTelemetry from recording spans created inside handlers. Now those spans appear in traces again. Errors from API routes are still reported to Sentry.

- abdba39: Fixed OpenTelemetry spans that could go missing when a route was loaded before instrumentation was registered. Previously, tracers created at module load (e.g. DynamoDB APL) could stay silent; now they share the same OpenTelemetry instance as instrumentation and always record spans. This also prepares the apps for the Next.js 16 upgrade, where this load order happens on Vercel.
- Updated dependencies [4c5c512]
  - @saleor/apps-logger@1.6.7
  - @saleor/apps-shared@1.17.2
  - @saleor/apps-trpc@4.0.5

## 2.10.0

### Minor Changes

- 57acbeb: Refunds, captures and cancellations are no longer performed twice when Saleor re-delivers the same request. Saleor retries a transaction action webhook up to five times when the app is slow or returns an error, and until now each retry reached Stripe as a brand new call - a retry that arrived after Stripe had already accepted a refund created a second, duplicate refund. The app now forwards the `idempotencyKey` that Saleor sends with the request, so Stripe returns the original refund instead of creating another one. Two separate refunds of the same amount are still processed independently, because Saleor assigns each requested action its own key.

  Requires Saleor 3.23 or newer, which is where `idempotencyKey` was added to the transaction action webhook payloads.

## 2.9.1

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
- Updated dependencies [c12c623]
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1
  - @saleor/apps-ui-next@0.2.1
  - @saleor/apps-trpc@4.0.5

## 2.9.0

### Minor Changes

- b5f3231: Dropped support for Saleor 3.22. Before, the app could be installed on Saleor 3.22 and newer. Now the minimum supported version is 3.23 - installing on an older Saleor will be rejected by the Dashboard. Saleor 3.22 users should stay on the previous app release until they upgrade their Saleor instance.

### Patch Changes

- Updated dependencies [831f396]
- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0
  - @saleor/apps-ui-next@0.2.0
  - @saleor/apps-trpc@4.0.5

## 2.8.1

### Patch Changes

- Updated dependencies [9c585ac]
  - @saleor/apps-otel@2.4.2
  - @saleor/apps-logger@1.6.6
  - @saleor/apps-shared@1.16.2
  - @saleor/apps-trpc@4.0.5

## 2.8.0

### Minor Changes

- b7efe3b: Dropped support for Saleor 3.21. Before, these apps could be installed on Saleor 3.21 and newer. Now, the minimum supported version is 3.22 - installing on an older Saleor will be rejected by the Dashboard. Saleor 3.21 users should stay on the previous app release until they upgrade their Saleor instance.

### Patch Changes

- Updated dependencies [53fa836]
  - @saleor/apps-logger@1.6.5
  - @saleor/apps-shared@1.16.1
  - @saleor/apps-trpc@4.0.5

## 2.7.2

### Patch Changes

- 40321e5: Apps now identify themselves when they call the Saleor GraphQL API. Before, requests
  went out with the runtime's default `User-Agent`, so it was impossible to tell from
  Saleor's access logs which app produced them. Now every server-side request carries
  `User-Agent: <app-package-name>/<app-version>`, e.g. `saleor-app-avatax/3.1.0`.
- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0
  - @saleor/apps-trpc@4.0.5

## 2.7.1

### Patch Changes

- b44a659: Opening the app from Saleor Dashboard no longer flashes unstyled bare "Loading..."
- b44a659: Reloading a Stripe configuration page no longer briefly claims you lack permission. Before: the app
  treated "Dashboard has not sent the user yet" the same as "user is missing a permission", so
  reloading or deep-linking into a configuration page flashed "You do not have permission to access
  this page" before the real page appeared. Now: the app waits until permissions are actually known
  and shows a loading skeleton in the meantime, so the message only appears for users who really are
  missing one.

## 2.7.0

### Minor Changes

- d78dcb0: Rebuilt the configuration screens to match Saleor Dashboard settings pages. Before: a single
  list of configurations with a separate channel-mapping section and no guidance. Now: each
  configuration is a card that shows the channels using it, with a Sandbox/Live badge, a
  connected-channel count, per-channel disconnect, and a fold at the bottom of the card listing
  channels that are not assigned yet. Each card’s overflow menu has Edit and Delete, instead of a
  standalone remove control. A "Finish Stripe setup" checklist walks through adding keys and
  assigning channels, and stays reachable as a compact summary row after
  being dismissed. Saving a new configuration now locks the form and save bar while it is in
  flight, so a double click can no longer create a duplicate configuration. Key fields also name
  the value they expect and the prefix it starts with, so pasting a secret key instead of a
  restricted one is easier to catch before saving. After a key is pasted, a Sandbox or Live
  pill appears in the form header so the environment is visible before save.
- d78dcb0: Stripe configurations can now be edited. Before: a configuration was read-only once created, so
  fixing a typo in its name or rotating leaked Stripe keys meant deleting it and creating a new one,
  which also lost every channel assignment. Now: clicking a configuration name opens its own page
  where the name and keys can be changed and the configuration can be deleted, while its channels
  stay assigned. Pasting a new restricted key is optional — leaving the field empty keeps the saved
  one. Switching a configuration to another Stripe account or between sandbox and live re-creates
  its Stripe webhook automatically, and rotating keys clears any credential problems the app
  reported for that configuration.
- d78dcb0: Assigning one channel to a Stripe configuration is quicker, and taking a channel from another
  configuration is now spelled out. Before: the only way to connect a channel was to open a
  configuration card and pick channels from a multiselect, and a channel silently disappeared from
  whichever configuration held it before. Now: every channel in the "channels not assigned" list has
  its own "Assign to…" select that names each configuration together with its Sandbox or Live mode, so
  a single channel can be connected in one click. When a card's multiselect pulls channels away from
  other configurations, the card lists which channels move and where they come from before saving, and
  a move that swaps sandbox keys for live ones (or the other way round) asks for confirmation first,
  since it decides whether that channel takes real payments.

### Patch Changes

- Updated dependencies [d78dcb0]
- Updated dependencies [d78dcb0]
- Updated dependencies [d78dcb0]
  - @saleor/apps-ui-next@0.1.0
  - @saleor/apps-shared@1.15.0
  - @saleor/apps-ui@1.4.0
  - @saleor/apps-trpc@4.0.5

## 2.6.10

### Patch Changes

- 546b559: Updated Macaw UI to v2. Icons that used to come from Macaw UI (close, trash, edit, chevrons, arrows, copy, external link, and others) now come from Lucide, so a few icons look slightly different but keep the same meaning and placement.
- 0080cce: Stripe no longer raises an error alert when it receives webhook events for a configuration that no longer exists. This happens when a configuration is deleted but its webhook endpoint is still active in Stripe — something outside the app's control. The situation is now surfaced to you as an App Problem, prompting you to remove the orphaned webhook in your Stripe Dashboard.

## 2.6.9

### Patch Changes

- c8a4efe: When environment variables fail validation at startup, the app now prints a readable error message and the offending fields, then exits with code 1 — instead of dumping a long stack trace. Before: a wall of webpack stack frames around `Invalid environment variables`. After: e.g. `Validation error: Required at "SECRET_KEY"` followed by a JSON list of the failing fields.

## 2.6.8

### Patch Changes

- 9044c32: Upgraded protobufjs to v7.5.8 to fix the following CVEs: CVE-2026-41242,
  CVE-2026-44290, CVE-2026-44291, CVE-2026-44292, CVE-2026-44293,
  CVE-2026-44294, CVE-2026-44295, CVE-2026-45740.

  This is only relevant for you if you use & enabled OpenTelemetry.

## 2.6.7

### Patch Changes

- 2865a4f: Upgraded next.js to v15.5.18, more info: https://vercel.com/changelog/next-js-may-2026-security-release

## 2.6.6

### Patch Changes

- 4af78c1: Failed JWT verification in tRPC procedures no longer reports to Sentry as an error. Before, an expired or invalid token raised a 500 (or 403) and produced an error in monitoring even though it was a normal client-side auth failure. Now it logs a warning and returns 401, so dashboards stay clean and the client can react to the auth state correctly.

## 2.6.5

### Patch Changes

- 0744721: Added support for changing `SECRET_KEY` in production environment.

  In order to use new secret key add `NEW_SECRET_KEY` env variable.
  App will use `NEW_SECRET_KEY` for saving new configurations, and will use existing `SECRET_KEY` as a fallback for decryption.

  To update all configurations in all app instances, use rotation script in each app: `pnpm rotate-secret-key`.

  For more details read `packages/shared/src/key-rotation/README.md` documentation

- af75011: Fixed: when the dashboard session/JWT expires, the Stripe app now shows a clear "Session expired" message instead of a cryptic internal error. The backend correctly responds with HTTP 403 instead of 500, so expired sessions no longer show up as server errors in logs.
- Updated dependencies [0744721]
  - @saleor/apps-shared@1.14.5
  - @saleor/apps-trpc@4.0.5

## 2.6.4

### Patch Changes

- 91f6d5f: Added support for OIDC between AWS and Vercel (using `@vercel/oidc-aws-credentials-provider`). Now, when `AWS_ARN` env variable is provided, it will take precedence over IAM secrets. This is more secure way to authenticate and is preferred. IAM secrets stay supported, e.g. for local DynamoDB setup.

## 2.6.3

### Patch Changes

- Updated dependencies [ff4174e]
  - @saleor/apps-shared@1.14.4
  - @saleor/apps-trpc@4.0.5

## 2.6.2

### Patch Changes

- 622d13c: Updated GraphQL schema to 3.23

## 2.6.1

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
  - @saleor/apps-trpc@4.0.5
  - @saleor/apps-ui@1.3.3

## 2.6.0

### Minor Changes

- fab1f78: Webhook responses now return plain text response to Saleor, so it should be properly displayed in dashboard "webhook errors". Previously app was returning `{"message": "..."}` which is not recognized shape officially by Saleor nor Dashboard - it was rendered like text anyway.

### Patch Changes

- 0484f64: Add error cause for verifyJwt failures on tRPC
- 8cc005b: Updated aws-sdk packages and dynamodb-toolbox to latest versions
- Updated dependencies [8cc005b]
  - @saleor/app-problems@1.0.1

## 2.5.1

### Patch Changes

- ddfa9593: Changed how generated graphql->typescript types work. Now only types that are directly or indirectly connected to written documents (mutations, queries) are generated

## 2.5.0

### Minor Changes

- 9c3453dd: Added AppProblems support - now Stripe will report common issues (like invalid secrets) directly to Saleor and Dashboard will display them for the user

### Patch Changes

- cb9bd90f: Fixed issue when app was missing mapping for channel used in payment. Instead of throwing exception, app will now return responses to Saleor webhook with error message.
- d9bb00f5: GraphQL schema has been refreshed to use latest 3.22 (this updates schema but does not change which APIs are executed)
- c1cbffb4: Applied "consistent imports" rule from ESLint to ensure type-only imports are marked with `import type` clause. This should improve tree shaking and reduce side effects
- 041e6065: Verify if webhooks are connected to the original app installation that executed the payment intent
- dec95470: Removed nested graphql.schema files for each app/package and added root schema. Now all packages have symlink pointing to the same file.
- Updated dependencies [f0d36e14]
- Updated dependencies [f0d36e14]
  - @saleor/apps-shared@1.14.2
  - @saleor/app-problems@1.0.0
  - @saleor/apps-trpc@4.0.4
  - @saleor/apps-logger@1.6.3
  - @saleor/apps-otel@2.4.0
  - @saleor/react-hook-form-macaw@0.2.16
  - @saleor/apps-ui@1.3.2

## 2.4.3

### Patch Changes

- e8996bf7: Return better error message to initializeSession CHARGE_FAILURE - previously error was only returned to storefront (inside "data"), not also visible in the dashboard

## 2.4.2

### Patch Changes

- d7ce7f67: Added client-side error capturing so client exceptions are reported to Sentry.

## 2.4.1

### Patch Changes

- 07057788: Update DynamoDB/AWS & Toolbox dependencies

## 2.4.0

### Minor Changes

- cf9c50af: Added support for _Link_ payment method. Storefront should include `link` payment method in mutation `data`
- a628f53f: Now app will cancel Payment Intent (on Stripe side) when it fails to finish saving transaction on app's side (record in DynamoDB). That behavior was partially broken and webhooks couldn't be resolved. Now if DynamoDB write fails, app cleans the orphaned intent. This happens on TransactionInitializeSession

### Patch Changes

- d5d7a4fe: Introduced lib t3-oss/env, which adds build-time env variables validation. Now all env variables are statically declared and exposed type-safe way
- 6e5f69c5: Added max DynamoDB connection and request limits (2s for connection, 5s for request), so in case of downtime, app will terminate earlier

## 2.3.12

### Patch Changes

- 560c3de4: Added logging to DynamoDB APL for better debugging and error visibility.

## 2.3.11

### Patch Changes

- ea7fad59: Changed errors that were printed due to API rejection to be warnings, because they are usually bad payload from storefront
- 2a4f27ad: Fixed how AWS sdk is initialized by explicitly passing credentials. This is caused by Vercel issue, which started to implicitly override some of our credentials by injecting their own.

## 2.3.10

### Patch Changes

- be1fcf20: Fixed race condition in transaction recording that caused `ConditionalCheckFailedException` errors.
  Previously, when two concurrent requests with the same idempotency key arrived (e.g., user clicking pay button multiple times),
  the second request would fail with a DynamoDB error.
  Now, duplicate write attempts are treated as idempotent success since Stripe already ensures the payment intent is not charged multiple times.

## 2.3.9

### Patch Changes

- 9e17703c: Updated tTRPC to 10.45.3

## 2.3.8

### Patch Changes

- Updated dependencies [37b91c88]
  - @saleor/apps-otel@2.4.0
  - @saleor/apps-logger@1.6.3

## 2.3.7

### Patch Changes

- 98459d79: Updated Next.js to 15.2.6
- b1f10da0: Added logs when app fails to install due to error in APL, or due to disallowed domain and when app installs successfully
- Updated dependencies [98459d79]
  - @saleor/apps-logger@1.6.2
  - @saleor/apps-otel@2.3.1
  - @saleor/react-hook-form-macaw@0.2.16
  - @saleor/apps-shared@1.14.1
  - @saleor/apps-trpc@4.0.4
  - @saleor/apps-ui@1.3.2

## 2.3.6

### Patch Changes

- 2f3ca93e: Changed legacy-webhook management logic to use "warn" instead of "error" for logs.

## 2.3.5

### Patch Changes

- 27a4d622: Attach errors to trpc handlers for better debugging

## 2.3.4

### Patch Changes

- f53f6e23: Added logs when app installation fails.

## 2.3.3

### Patch Changes

- f531475b: Added additional logging to UpdateMapping handler. Previously no logs were issues when error occured which prevented proper debugging.

## 2.3.2

### Patch Changes

- baf821a9: Fix logger message when canceling payment intent.

## 2.3.1

### Patch Changes

- 86747b3c: When users open app outside of Saleor Dashboard's iframe we will now display an error message with explanation. Previously we rendered app's UI, which caused frontend to make requests to the app without any required data (tokens, saleorApiUrl, etc.) which resulted in error logs.

## 2.3.0

### Minor Changes

- 6b9305d3: Add support for payment method details in transaction events. The Stripe app now fetches and includes payment method information (card brand, last digits, expiration date, etc.) when reporting transaction events to Saleor. This feature is only available for Saleor 3.22+ and includes:

  - New `SaleorPaymentMethodDetails` class for converting Stripe payment method data to Saleor format
  - Automatic fetching of payment method details from Stripe PaymentIntent
  - Support for card payment methods (brand, last 4 digits, expiration month/year) and other payment method types
  - Payment method details included in transaction event reports sent to Saleor
  - Version compatibility check using `SaleorVersionCompatibilityValidator` to ensure the feature is only used with compatible Saleor versions

### Patch Changes

- Updated dependencies [6b9305d3]
  - @saleor/apps-shared@1.14.0
  - @saleor/apps-trpc@4.0.3

## 2.2.2

### Patch Changes

- 22c28c1f: Removed unnecessary error logs that printed all non-ok responses from tRPC in the main Procedure. That is not necessary because main tRPC config already prints errors from 500 status errors. Now only one error will be logged if necessary

## 2.2.1

### Patch Changes

- d19e88fc: Fix copy for restricted key validation. After this change error text will point to proper prefix (rk) instead of (pk).

## 2.2.0

### Minor Changes

- 46ed6766: Add support for [ACH Direct Debit](https://docs.stripe.com/payments/ach-direct-debit) and [SEPA Direct Debit](https://docs.stripe.com/payments/sepa-debit) payment methods.
  Also fixed issue where app was using incorrect amount when handling processing event from Stripe (previously it was using `amount_received` and after this change it is using `amount` from Stripe event).

### Patch Changes

- 08c22078: Client error with invalid data provided from the storefront now is logged as warning (instead of error). Additionally, data with expected payment method is now printed in log.

## 2.1.3

### Patch Changes

- 45be18b8: Pass metadata to Stripe when creating PaymentIntents to fix webhook validation errors.

## 2.1.2

### Patch Changes

- 16b87f53: Update MacawUI to 1.3.0
- a7c1cedf: Updated @saleor/app-sdk to 1.3.0
- Updated dependencies [16b87f53]
  - @saleor/react-hook-form-macaw@0.2.15
  - @saleor/apps-shared@1.13.1
  - @saleor/apps-ui@1.3.1
  - @saleor/apps-trpc@4.0.3

## 2.1.1

### Patch Changes

- 4c6ab870: Used DynamoAPL from app-sdk instead local package.

## 2.1.0

### Minor Changes

- 30813d53: Events from Stripe that doesn't contain metadata are now gracefully ignored. App will not try to proceed such event, which eventually ended with TransactionNotFound error. Instead it's early returned, not DB is called and proper status is returned to Stripe.

## 2.0.7

### Patch Changes

- 7a834f53: Used shared EmptyConfigs component form @saleor/apps-ui
- 674b4fa0: Fixed issue with multiple modal rendering. Used shared modal content
- b1c0139a: Use ConfigsList from shared package
- Updated dependencies [7a834f53]
- Updated dependencies [b1c0139a]
- Updated dependencies [7a834f53]
- Updated dependencies [674b4fa0]
  - @saleor/apps-ui@1.3.0

## 2.0.6

### Patch Changes

- fe605010: Update DynamoDB Toolbox to > v2, no function changes introduced
- b07a2e12: Extract DynamoDB APL to shared package
- Updated dependencies [b07a2e12]
  - @saleor/apl-dynamo@2.0.0
  - @saleor/apps-logger@1.6.1

## 2.0.5

### Patch Changes

- 00070dc3: Move Encryptor to @saleor/apps-shared
- c9d8b68c: Move generated types from JSON schema to `generated/app-webhooks-types` folder.
- Updated dependencies [00070dc3]
  - @saleor/apps-shared@1.13.0
  - @saleor/apps-trpc@4.0.3

## 2.0.4

### Patch Changes

- 339fbd95: Fixed new config validation - now it will earlier catch mismatched PK and RK (live + test mix) and Sentry will not be called
- 799be59a: Added generated types from Saleor JSON schemas for webhooks. Fixed missing actions for TransactionInitializeSession. After this change staff user can cancel transaction even if there is no payment made but payment intent has been created.
- Updated dependencies [d3702072]
- Updated dependencies [c68f1e9f]
  - @saleor/apps-logger@1.6.0
  - @saleor/apps-otel@2.3.0

## 2.0.3

### Patch Changes

- 68425b40: Updated how app handles transaction not found in internal DB - after this change app will responds with 400 status code meaning that Stripe won't retry webhook request.
- b5420bcf: Add additional Sentry / observability attributes
- 5b4a6f36: Fixed broken validation for PK and RK on the UI side. Now prefix is validated for early feedback
- c1a04e31: Fixed Stripe webhook route handler not wrapped in app context & added saleorApiUrl to Sentry when handling tRPC errors.

## 2.0.2

### Patch Changes

- a8cd0eb5: Move building command to DynamoDB into try / catch. After this change when building command fails user will see better error message instead of generic one.
- 847f8095: Change DynamoDB transaction recorder repo log for error to debug.

## 2.0.1

### Patch Changes

- af4f38ec: App doesn't throw anymore when ID from Stripe doesn't match expected format. Previously app was checking format like "pk*live*" or "whsec\_". Now it will inform Sentry that it faced unexpected value, but continue to work.
