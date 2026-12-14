# saleor-app-search

## 1.38.1

### Patch Changes

- 02fb13e: Reference attribute values are now translated in language indexes. Before, a "Related products" or "Brand" value showed the referenced product's or page's English name in every language index. Now it shows that product's or page's translation, falling back to the English name when there is none.

## 1.38.0

### Minor Changes

- f271fce: Search can now keep translated copies of your catalog in Algolia. Pick languages per channel for products, and one list for categories and pages; each language gets its own indexes (for example `shop.default-channel.fr.EUR.products`, `shop.categories.fr`) with every translatable field translated and the original text where a translation is missing. Before, all indexes held only the untranslated content. Adding a language fills its indexes with a full sync and offers to apply the recommended index settings to the new indexes only, leaving the default ones untouched. Translation edits in Saleor update them automatically. Existing installations need to grant the Manage translations permission from the app for translation edits to sync; until then, language indexes update with full syncs and product, category and page changes. Each language adds a full copy of the records to Algolia, and removing a language stops updating its indexes without deleting them.

### Patch Changes

- f271fce: Fixed the configuration page not updating after a save. Before, after saving the Algolia connection the rest of the page stayed disabled until you reloaded it. Now the page shows the saved settings right away.
- 8c45aa7: Translating a category now updates its subcategories in the language indexes too. Before, subcategory records kept the old translated parent name in their category path until the next full sync. Now they are re-indexed together with the category.

## 1.37.6

### Patch Changes

- c905153: Stock changes made with bulk stock updates (`stockBulkUpdate`, for example from an ERP or inventory sync) now reach Algolia. Before, the app only listened to "out of stock" and "back in stock" events, which Saleor does not send for bulk stock updates, so stock in the search index stayed stale until the product changed for another reason. The app now also subscribes to `PRODUCT_VARIANT_STOCK_UPDATED`.

## 1.37.5

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 1.37.4

### Patch Changes

- 4f5fa1d: Only Saleor installing this app can now set up or replace its installation in your store. Before, another app installed in the same store could send its own token to the app's install endpoint and take over the installation, so the app stopped working in that store until you reinstalled it. Installing and reinstalling the app works as before.
- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 1.37.3

### Patch Changes

- Updated dependencies [4717127]
- Updated dependencies [bbd5171]
  - @saleor/apps-ui-next@0.3.0
  - @saleor/stale-installations-cleanup@0.5.0

## 1.37.2

### Patch Changes

- 66e51de: When Algolia rejects your API key or Application ID, the app now turns off its own webhooks, so Saleor stops sending product, category and page updates that would fail anyway. Before, it tried to deactivate itself, which always failed because apps can't do that, and it kept logging errors on every sync. Save valid Algolia settings to turn the webhooks back on.
- 9fa73d0: When Saleor fails to return the list of page types, the configuration page now shows an error. Before, it showed only the page types loaded before the failure, with no sign that some were missing.
- Updated dependencies [66e51de]
- Updated dependencies [9fa73d0]
  - @saleor/apps-otel@2.5.0
  - @saleor/apps-shared@1.18.0
  - @saleor/apps-logger@1.6.11
  - @saleor/stale-installations-cleanup@0.4.2
  - @saleor/webhook-utils@0.3.8

## 1.37.1

### Patch Changes

- cd822d1: Webhooks now ask Saleor only for the IDs of changed products, variants, categories and pages. Before, every webhook delivery carried the full product with all its variants, although the app reads the current data from Saleor when it syncs. Saleor does less work per event and delivers smaller payloads. Search results don't change. Existing installations get the new webhook queries when the app is deployed.

  The live updates status check also fetches less data from Saleor. Before, it loaded up to 100 recent deliveries for each webhook, and the app didn't use them.

## 1.37.0

### Minor Changes

- 0a294ce: You can now set up and manage the Search app on one configuration page with a single save. You can also see how syncing is going: how many products, categories or pages a running full sync has written so far, when the last full sync of each type finished or failed, how many changes are waiting to be sent, and when changes last reached Algolia. You can check whether Algolia still accepts the saved keys, and if Saleor turned off the app's webhooks, you can turn them back on from the app. Before, the "turn back on" action failed. After you change which fields are sent, the app suggests a full sync so records already in Algolia get the change, but it doesn't start one on its own.

### Patch Changes

- 0a294ce: The app's background now follows the Dashboard's dark theme. Before, it stayed white, and parts of the page were hard to read.
- 0a294ce: The configuration page no longer receives your saved Algolia Write API Key. It shows only the key's last four characters. To keep the saved key, leave the key field empty when you save. To replace it, enter a new key.

## 1.36.0

### Minor Changes

- e95d876: Every store now syncs to Algolia through the background queue. Before, it was turned on store by store, and the others had each webhook write its own payload to Algolia, which could leave stale prices and out-of-order updates. The full sync from the Dashboard now always runs on the server, replacing the import that ran in the browser.

  The app now requires DynamoDB to store installations (`APL=dynamodb`, now the default), because the sync queue lives in the same table. The `file` and `upstash` options were removed: with any other `APL` value, the app doesn't start. Self-hosted installations need to set `DYNAMODB_MAIN_TABLE_NAME` and `AWS_REGION` and reinstall the app in Saleor, because installations saved in the previous storage aren't moved over.

## 1.35.0

### Minor Changes

- d28127b: On installations that sync through the queue, you can now run a full sync of products, categories or pages on the server, and you can close the app while it runs. Each channel's index gets that channel's prices, and records of items that no longer exist in Saleor are removed when the sync finishes. Before, the import ran in your browser and wrote one channel's prices into every channel's index, so stores with several channels showed wrong prices in search. If a sync keeps failing, it stops and the app reports a problem in the Dashboard, so you can start it again.

  Run a full product sync once after the queue is enabled to fix prices written by earlier imports.

- a9d7369: Products can now sync to Algolia through a queue, with the correct price in each channel's index and discounted prices from promotions kept up to date. Before, every webhook overwrote the record with an empty price, and promotions never updated it. Changes become searchable within about two minutes instead of seconds, and bulk edits no longer slow down Saleor.

  The queue is opt-in per installation and off by default, so nothing changes until it's enabled. You'll see one new webhook, for discounted price changes, which is ignored until then. Self-hosted deployments can enable it with `APL=dynamodb` (a table with the `GSI1` index and TTL on `expiresAt`), `QUEUE_SYNC_TENANTS` listing the installations (or `*`), and a call to `GET /api/cron/sync-tick` with `CRON_SECRET` every minute. Existing records get correct prices on each product's next change, or after a full product sync.

### Patch Changes

- a9d7369: The app no longer deactivates itself when Algolia is slow or briefly unavailable. Before, a timeout or server error from Algolia was reported as "Algolia Application ID does not exist" and the app was turned off until you reactivated it; now the sync is retried, and the app is deactivated only when the Application ID really doesn't exist.

## 1.34.6

### Patch Changes

- 95a9974: The app's API endpoints now run on the Next.js App Router. Webhook, manifest and registration URLs are unchanged, so existing installations keep working and you don't need to reinstall or reconfigure anything. This prepares the app for indexing products in batches instead of on every webhook.
- 51cc1a0: Products and variants are now removed from Algolia when customers can no longer see them in a channel. Before, the app only checked "visible in listings", so a product stayed in search after it was unpublished or scheduled for a later publication date. On Saleor 3.23 and later, a variant is also removed from a channel's index when its channel listing is set as not available for purchase, because Saleor hides such variants.

  Products marked as not available for purchase stay in search, as Saleor still shows them to customers. Records now have an `isAvailableForPurchase` field, which is also a facet, so storefronts can show or filter them the same way as `inStock`.

  The "Import products" action applies the same rules. It now also removes products that are already indexed but no longer visible, so running it cleans up an existing index. Before, it only added or updated records.

- c7cc47f: App screens in the Dashboard load faster. Before, every request from the app screen downloaded Saleor's signing keys again to check the Dashboard token, adding up to almost a second per request. Now the app checks the token against the keys it saved at installation, and downloads them from Saleor only when they change.
- Updated dependencies [1053c98]
  - @saleor/apps-logger@1.6.10
  - @saleor/apps-shared@1.17.5
  - @saleor/webhook-utils@0.3.7
  - @saleor/stale-installations-cleanup@0.4.1

## 1.34.5

### Patch Changes

- 783412b: Product webhooks no longer fail when Saleor rate limits the app during a burst of product changes (e.g. a bulk edit). Before, the app answered with an error and Saleor kept retrying, which made the burst worse. Now the event is acknowledged, a warning is logged, and the product is reindexed the next time it changes.

## 1.34.4

### Patch Changes

- Updated dependencies [ef64608]
  - @saleor/stale-installations-cleanup@0.4.0

## 1.34.3

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 1.34.2

### Patch Changes

- fa2a728: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.
- Updated dependencies [602b8d8]
  - @saleor/webhook-utils@0.3.6

## 1.34.1

### Patch Changes

- Updated dependencies [c1a728f]
- Updated dependencies [840a60d]
  - @saleor/apps-logger@1.6.9
  - @saleor/apps-shared@1.17.4
  - @saleor/webhook-utils@0.3.5
  - @saleor/stale-installations-cleanup@0.3.1

## 1.34.0

### Minor Changes

- cf92cf5: Stale installations cleanup now only removes data of installations on the Saleor Cloud it is configured for. Set `SALEOR_CLOUD_ROOT_DOMAINS` to that Cloud's root domains, comma separated, e.g. `saleor.cloud,eu.saleor.cloud`. Until it is set, the job doesn't run.

  Before, Saleor Cloud reported any environment it doesn't host as gone, so data of installations on another Saleor Cloud (e.g. staging), on self-hosted Saleor or on custom domains would have been removed. Now only installations at `<name>.<root domain>` are checked; everything else is kept and counted as `skipped` in the summary.

### Patch Changes

- Updated dependencies [cf92cf5]
- Updated dependencies [888f9ab]
  - @saleor/stale-installations-cleanup@0.3.0

## 1.33.1

### Patch Changes

- b08cb53: Stale installations cleanup logs now fit in Vercel's limit of 256 log lines per request. Before, it logged one line per stale installation, so with many of them the remaining installations and the final summary were dropped from the logs. Now it logs the summary (`checked`, `unknown`, `stale`, `items`) first, then lists stale installations 100 per line, then the result.
- Updated dependencies [b08cb53]
  - @saleor/stale-installations-cleanup@0.2.0

## 1.33.0

### Minor Changes

- c94bfe4: The app now cleans up after deleted Saleor Cloud environments. A daily job asks Saleor Cloud which environments the app is installed in still exist, by their Saleor Cloud or custom domain, and removes everything the app stored for those that are gone. Before, data of deleted environments stayed in the app's database indefinitely.

  The job only runs once `CRON_SECRET`, `SALEOR_CLOUD_API_URL` and `SALEOR_CLOUD_OIDC_AUDIENCE` are set. It starts in dry-run mode, logging what it would remove; set `STALE_INSTALLATIONS_CLEANUP_DRY_RUN=false` to delete.

### Patch Changes

- 88e026b: The app now refuses to start when a secret it sends in HTTP headers (`CRON_SECRET`, `UPSTASH_TOKEN`, `OTEL_ACCESS_TOKEN`) contains non-ASCII characters, and the error names the variable. Before, the app started normally and then the requests using that secret failed at runtime. If one of these secrets has accented or other non-ASCII letters, replace it.
- 88e026b: `APL=saleor-cloud` is no longer accepted, and the app now refuses to start with an error naming `APL`. That storage option was removed from the app SDK earlier. Before, most apps started anyway and then failed on the first request, and the Stripe app quietly saved auth data to a local file instead. If you still use this value, switch `APL` to `dynamodb`, `upstash` or `file`.
- Updated dependencies [c94bfe4]
  - @saleor/stale-installations-cleanup@0.1.0

## 1.32.12

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 1.32.11

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 1.32.10

### Patch Changes

- Updated dependencies [ab5a656]
  - @saleor/apps-logger@1.6.8
  - @saleor/apps-shared@1.17.3
  - @saleor/webhook-utils@0.3.4

## 1.32.9

### Patch Changes

- 3a4b70a: Fixed logging in the `APP_DELETED` webhook. Before, every uninstall logged "You cant use LoggerContext outside of the wrapped scope" warnings, and its log lines had no request path or Saleor API URL context. Now the handler runs inside the logger context, so the warnings are gone and the logs carry the same context as other webhooks.
- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.
- 0e0d0f4: When Saleor rejects the app's token while the app reads its configuration (for example after the environment was restored or the app was reinstalled), the app now logs a warning instead of an error. App behavior doesn't change: as before, the app treats it as missing configuration.

## 1.32.8

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.

## 1.32.7

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 1.32.6

### Patch Changes

- 635e29e: Upgraded Sentry SDK to v10. Previously, Sentry context (breadcrumbs, tags, user) could leak between concurrent requests handled by the same server instance. Now each request gets its own isolated Sentry scope, so error reports only contain data from the request that failed.

  Sentry no longer wraps API route handlers. Previously, this wrapper stopped OpenTelemetry from recording spans created inside handlers. Now those spans appear in traces again. Errors from API routes are still reported to Sentry.

- abdba39: Fixed OpenTelemetry spans that could go missing when a route was loaded before instrumentation was registered. Previously, tracers created at module load (e.g. DynamoDB APL) could stay silent; now they share the same OpenTelemetry instance as instrumentation and always record spans. This also prepares the apps for the Next.js 16 upgrade, where this load order happens on Vercel.
- Updated dependencies [4c5c512]
  - @saleor/apps-logger@1.6.7
  - @saleor/apps-shared@1.17.2
  - @saleor/webhook-utils@0.3.3

## 1.32.5

### Patch Changes

- 2eed75b: Webhooks received before the app is configured are now logged as warnings instead of errors. Previously each such webhook produced an "App not configured" error log, even though this is expected (e.g. right after installation). Saleor still receives a 400 response, as before.

## 1.32.4

### Patch Changes

- 1d0f24a: Fixed NUMERIC attributes without a value being indexed in Algolia as an empty array (`[]`). Before, a product with an unset numeric attribute (e.g. `width`) was sent as `"width": []`, which broke numeric filtering on that attribute. Now the attribute is left out of the Algolia record.

## 1.32.3

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1

## 1.32.2

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0

## 1.32.1

### Patch Changes

- Updated dependencies [9c585ac]
  - @saleor/apps-otel@2.4.2
  - @saleor/apps-logger@1.6.6
  - @saleor/apps-shared@1.16.2
  - @saleor/webhook-utils@0.3.2

## 1.32.0

### Minor Changes

- b7efe3b: Dropped support for Saleor 3.21. Before, these apps could be installed on Saleor 3.21 and newer. Now, the minimum supported version is 3.22 - installing on an older Saleor will be rejected by the Dashboard. Saleor 3.21 users should stay on the previous app release until they upgrade their Saleor instance.

### Patch Changes

- Updated dependencies [53fa836]
  - @saleor/apps-logger@1.6.5
  - @saleor/apps-shared@1.16.1
  - @saleor/webhook-utils@0.3.1

## 1.31.4

### Patch Changes

- 40321e5: Apps now identify themselves when they call the Saleor GraphQL API. Before, requests
  went out with the runtime's default `User-Agent`, so it was impossible to tell from
  Saleor's access logs which app produced them. Now every server-side request carries
  `User-Agent: <app-package-name>/<app-version>`, e.g. `saleor-app-avatax/3.1.0`.
- 030db35: Fixed `inStock` still being indexed as `false` in Algolia after stock was restored in Saleor.

  Before: the previous fix fetched stock availability per channel, but only when `inStock` was listed among the app's enabled fields. `inStock` is always indexed and cannot be turned off in the app UI, so it never appeared on that list - the extra fetch was skipped on every webhook and the app fell back to the channel-less value from the webhook payload, which Saleor always resolves to 0. Setting stock to 0 looked correct, but restoring it left the product marked as out of stock until the next full index.

  After: stock availability is always fetched per channel when a webhook arrives, so restoring stock in Saleor marks the product as in stock in Algolia straight away.

- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0

## 1.31.3

### Patch Changes

- 69a3253: Fixed `inStock` being indexed as `false` for almost every product in Algolia when records were updated by webhooks.

  Before: Saleor resolves stock availability per channel, but webhook payloads carry no channel context, so the app always read a quantity of 0 and wrote `inStock: false`. Because each webhook replaces the whole Algolia record, any product edit - including a "back in stock" event - overwrote the correct value. The only way to get correct data was to re-run a full index import, until the next webhook arrived.

  After: the app fetches stock availability for each channel the variant is listed in, and writes the correct `inStock` value into each channel's index. Variants with inventory tracking turned off are now indexed as in stock, instead of out of stock.

## 1.31.2

### Patch Changes

- Updated dependencies [d78dcb0]
- Updated dependencies [d78dcb0]
  - @saleor/apps-shared@1.15.0
  - @saleor/apps-ui@1.4.0

## 1.31.1

### Patch Changes

- 44e9d25: Search app no longer raises an error alert when Algolia rejects an indexing request. Errors returned by the Algolia API — for example exceeding the index limit of the Algolia plan — are caused by the merchant's Algolia account, not by a bug in the app, so they are now logged as warnings. Additionally, the Algolia status code is now passed back to Saleor: permanent failures (4xx) are no longer retried, while temporary Algolia outages (5xx) still are.

## 1.31.0

### Minor Changes

- f7f0e74: Minimum Saleor version required is now 3.21 (Saleor 3.20 is EOL)

## 1.30.0

### Minor Changes

- 164454d: Implemented APP_DELETED handler. On Saleor 3.23+ app will react to its own removal and prune APL data

### Patch Changes

- c8a4efe: When environment variables fail validation at startup, the app now prints a readable error message and the offending fields, then exits with code 1 — instead of dumping a long stack trace. Before: a wall of webpack stack frames around `Invalid environment variables`. After: e.g. `Validation error: Required at "SECRET_KEY"` followed by a JSON list of the failing fields.
- Updated dependencies [6683590]
  - @saleor/webhook-utils@0.3.0

## 1.29.5

### Patch Changes

- 9044c32: Upgraded protobufjs to v7.5.8 to fix the following CVEs: CVE-2026-41242,
  CVE-2026-44290, CVE-2026-44291, CVE-2026-44292, CVE-2026-44293,
  CVE-2026-44294, CVE-2026-44295, CVE-2026-45740.

  This is only relevant for you if you use & enabled OpenTelemetry.

## 1.29.4

### Patch Changes

- 2865a4f: Upgraded next.js to v15.5.18, more info: https://vercel.com/changelog/next-js-may-2026-security-release

## 1.29.3

### Patch Changes

- 4af78c1: Failed JWT verification in tRPC procedures no longer reports to Sentry as an error. Before, an expired or invalid token raised a 500 (or 403) and produced an error in monitoring even though it was a normal client-side auth failure. Now it logs a warning and returns 401, so dashboards stay clean and the client can react to the auth state correctly.
- 82fc741: Fixed NUMERIC product/variant attributes (e.g. `width`, etc) being indexed in Algolia as strings, which prevented using `numericFilters` against them. They are now indexed as numbers.

  Added `productTypeName` to every indexed product record alongside the existing `productTypeId`, so storefronts can filter by product type name in Algolia without an extra round trip to the Saleor API.

  **After upgrading, run a full re-import via the in-app "Import products to Algolia" button — existing records will retain their old (string) attribute values and missing `productTypeName` until re-indexed.**

## 1.29.2

### Patch Changes

- 0744721: Added support for changing `SECRET_KEY` in production environment.

  In order to use new secret key add `NEW_SECRET_KEY` env variable.
  App will use `NEW_SECRET_KEY` for saving new configurations, and will use existing `SECRET_KEY` as a fallback for decryption.

  To update all configurations in all app instances, use rotation script in each app: `pnpm rotate-secret-key`.

  For more details read `packages/shared/src/key-rotation/README.md` documentation

- Updated dependencies [0744721]
  - @saleor/apps-shared@1.14.5

## 1.29.1

### Patch Changes

- 91f6d5f: Added support for OIDC between AWS and Vercel (using `@vercel/oidc-aws-credentials-provider`). Now, when `AWS_ARN` env variable is provided, it will take precedence over IAM secrets. This is more secure way to authenticate and is preferred. IAM secrets stay supported, e.g. for local DynamoDB setup.

## 1.29.0

### Minor Changes

- 30bb035: When application config is removed on Algolia side, app was still running and reporting issues. Now if Algolia reports that ID no longer exists, Search App will report a Problem and disable itself.

  Additionally, when app Admin API key is not working, app will disable itself.

### Patch Changes

- ff4174e: Added more logs when fetching data from Saleor on failure to improve debugging.
- Updated dependencies [ff4174e]
  - @saleor/apps-shared@1.14.4

## 1.28.1

### Patch Changes

- 622d13c: Updated GraphQL schema to 3.23
- Updated dependencies [622d13c]
  - @saleor/webhook-utils@0.2.10

## 1.28.0

### Minor Changes

- 233f044: Added Saleor Pages indexing. Now user can select which page types are going to be synced with Algolia. Additionally some larger attributes can be marked not to be synced

## 1.27.0

### Minor Changes

- 9e703e6: Added category indexing to Algolia. Categories are now synced via `CATEGORY_CREATED`, `CATEGORY_UPDATED`, and `CATEGORY_DELETED` webhooks, and included in the bulk import flow.

  Each category object in Algolia contains: `name`, `slug`, `level`, `ancestors` (flat array of `{id, name, slug}`), `metadata`, and `_type: "category"`. Categories are stored in a dedicated `<prefix>.categories` index with faceting on `level`, `ancestors`, and `metadata`.

  Also enriched product objects with `productTypeId`, `categoryId`, and `categorySlug` fields, and added corresponding faceting/search attributes to product indices.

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

## 1.26.0

### Minor Changes

- fab1f78: Webhook responses now return plain text response to Saleor, so it should be properly displayed in dashboard "webhook errors". Previously app was returning `{"message": "..."}` which is not recognized shape officially by Saleor nor Dashboard - it was rendered like text anyway.

### Patch Changes

- 0484f64: Add error cause for verifyJwt failures on tRPC
- 8cc005b: Updated aws-sdk packages and dynamodb-toolbox to latest versions
- Updated dependencies [8cc005b]
  - @saleor/app-problems@1.0.1

## 1.25.0

### Minor Changes

- 5b055b15: Added support for App Problems API. Now App will report problems that occur during its operations. These problems will be visible on the Dashboard.

### Patch Changes

- ddfa9593: Changed how generated graphql->typescript types work. Now only types that are directly or indirectly connected to written documents (mutations, queries) are generated
- Updated dependencies [ddfa9593]
  - @saleor/webhook-utils@0.2.8

## 1.24.13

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

## 1.24.12

### Patch Changes

- d7ce7f67: Added client-side error capturing so client exceptions are reported to Sentry.

## 1.24.11

### Patch Changes

- e7f70688: Fixed Search app crashes, due to accessing env variable previously marked as server side only on frontend (`ALGOLIA_TIMEOUT_MS`)

## 1.24.10

### Patch Changes

- 07057788: Update DynamoDB/AWS & Toolbox dependencies

## 1.24.9

### Patch Changes

- d5d7a4fe: Introduced lib t3-oss/env, which adds build-time env variables validation. Now all env variables are statically declared and exposed type-safe way
- 6eb71d91: Removed legacy SaleorCloudAPL initialization. This APL is deprecated and will be removed in app-sdk. Apps can no longer use it. This is not marked as a major change, because this API is private to Saleor Cloud
- 6e5f69c5: Added max DynamoDB connection and request limits (2s for connection, 5s for request), so in case of downtime, app will terminate earlier

## 1.24.8

### Patch Changes

- 560c3de4: Added logging to DynamoDB APL for better debugging and error visibility.

## 1.24.7

### Patch Changes

- 2a4f27ad: Fixed how AWS sdk is initialized by explicitly passing credentials. This is caused by Vercel issue, which started to implicitly override some of our credentials by injecting their own.

## 1.24.6

### Patch Changes

- 9e17703c: Updated tTRPC to 10.45.3

## 1.24.5

### Patch Changes

- 1e880d4e: Increased available memory (for Vercel deployments), which should leave more margin in case of loading large products

## 1.24.4

### Patch Changes

- 37b91c88: Added logs and spans for tracing time of external API calls. When making API request, app will start timer and produce `debug` logs:

  - on start
  - on finish

  App will additionally send `warning` logs when expected time for API request is exceeded:

  - Algolia API calls - 10s
  - Saleor API calls - 5s
  - DynamoDB API calls - 1s

- Updated dependencies [37b91c88]
  - @saleor/apps-otel@2.4.0
  - @saleor/apps-logger@1.6.3

## 1.24.3

### Patch Changes

- d0340d6b: Increased memory limits in Vercel by 1.5x, now app can use up to 384 MB for handling Saleor webhooks.

## 1.24.2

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

## 1.24.1

### Patch Changes

- 848e170e: Improved error handling for Algolia record size limit errors.
  When a product variant exceeds Algolia's 10KB limit, the webhook now returns a HTTP 413 error with clear error message (can be seen in Saleor Dashboard).
  These expected errors are now logged as warnings instead of errors.
- 4b6effba: Added 5s timeout for write operations. Now Algolia will fail faster allowing us to catch error.

## 1.24.0

### Minor Changes

- 16c6448f: After this change required Saleor version for running the app will be **3.20**

### Patch Changes

- 86747b3c: When users open app outside of Saleor Dashboard's iframe we will now display an error message with explanation. Previously we rendered app's UI, which caused frontend to make requests to the app without any required data (tokens, saleorApiUrl, etc.) which resulted in error logs.

## 1.23.18

### Patch Changes

- Updated dependencies [6b9305d3]
  - @saleor/apps-shared@1.14.0

## 1.23.17

### Patch Changes

- f430bdcf: Map multi-value attributes as arrays instead of comma-separated strings in Algolia indexing. They should be properly represented in Algolia now

## 1.23.16

### Patch Changes

- 16b87f53: Update MacawUI to 1.3.0
- a7c1cedf: Updated @saleor/app-sdk to 1.3.0
- Updated dependencies [16b87f53]
  - @saleor/react-hook-form-macaw@0.2.15
  - @saleor/apps-shared@1.13.1
  - @saleor/apps-ui@1.3.1

## 1.23.15

### Patch Changes

- 51b4d859: Installed DynamoDB APL (controlled via env variable).

## 1.23.14

### Patch Changes

- Updated dependencies [7a834f53]
- Updated dependencies [b1c0139a]
- Updated dependencies [7a834f53]
- Updated dependencies [674b4fa0]
  - @saleor/apps-ui@1.3.0

## 1.23.13

### Patch Changes

- @saleor/apps-logger@1.6.1

## 1.23.12

### Patch Changes

- Updated dependencies [00070dc3]
  - @saleor/apps-shared@1.13.0

## 1.23.11

### Patch Changes

- c490ca75: Fixed link to Saleor docs. After this change links should point to the newest version of docs without redirects.
- Updated dependencies [d3702072]
- Updated dependencies [c68f1e9f]
  - @saleor/apps-logger@1.6.0
  - @saleor/apps-otel@2.3.0

## 1.23.10

### Patch Changes

- ec6949ac: Filter inactive variants from "otherVariants" in the Algolia sync.

## 1.23.9

### Patch Changes

- e3c75265: Add new `ATTR_SERVICE_INSTANCE_ID` OTEL attribute to app instrumentation.
- 4c5c63d5: Use TypeScript unions instead of enums in types generated from Graphql files.
- Updated dependencies [e3c75265]
- Updated dependencies [b4ed42c9]
- Updated dependencies [e3c75265]
- Updated dependencies [b4ed42c9]
  - @saleor/apps-otel@2.2.0
  - @saleor/apps-shared@1.12.3
  - @saleor/apps-logger@1.5.5

## 1.23.8

### Patch Changes

- 94c52129: Update to Next.js 15
  - @saleor/apps-logger@1.5.4
  - @saleor/apps-otel@2.1.5
  - @saleor/react-hook-form-macaw@0.2.14
  - @saleor/sentry-utils@0.2.4
  - @saleor/apps-shared@1.12.2
  - @saleor/apps-ui@1.2.12
  - @saleor/webhook-utils@0.2.5

## 1.23.7

### Patch Changes

- Updated dependencies [1aff5e42]
  - @saleor/apps-logger@1.5.4
  - @saleor/apps-otel@2.1.5

## 1.23.6

### Patch Changes

- a76465fb: Update `@saleor/app-sdk` to `v1.0.0`
- Updated dependencies [a76465fb]
  - @saleor/apps-logger@1.5.3
  - @saleor/apps-otel@2.1.4

## 1.23.5

### Patch Changes

- 339518c2: Fixed how we initialize Sentry SDK for API routes when runtime is Node.js. After this change we will use `NodeClient` directly from Sentry SDK to avoid interfering with our OTEL setup. We also removed not needed Sentry integration for edge runtime

## 1.23.4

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

## 1.23.3

### Patch Changes

- Updated dependencies [6e94e99c]
  - @saleor/apps-otel@2.1.2

## 1.23.2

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

## 1.23.1

### Patch Changes

- Updated dependencies [8154e9e9]
  - @saleor/apps-otel@2.1.0

## 1.23.0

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

## 1.22.22

### Patch Changes

- b3e136b0: Add `saleor-app` prefix to `package.json` so names of npm app projects are in sync with names of Vercel projects. No visible changes to the user.

## 1.22.21

### Patch Changes

- 2f06b1e9: Bumping app-sdk to v0.52.0 - adding native APL support for vercel-kv and redis
- a8f63fc4: Modified vercel.json to allow multiple regions. Now Vercel will replicate function in "dub1" and "iad1"

## 1.22.20

### Patch Changes

- 0db174a8: Removed regex escape for `ALLOWED_DOMAINS_URL` env variable from register handler. It isn't user input and escaping regex was causing problem with apps installation.

## 1.22.19

### Patch Changes

- 9bbf9ee5: Increased Vercel log limit to new value - 256KB. See [announcement](https://vercel.com/changelog/updated-logging-limits-for-vercel-functions) blog post from Vercel for more details.
- 9bbf9ee5: Added new `LoggerVercelTransport` support. It will help us send logs to our infrastructure without need of OTEL unstable logs API.
- 9bbf9ee5: Escape ALLOWED_DOMAIN_PATTERN regex. It ensures that regex constructed from env variable is sanitized and can't be used to Denial of Service attack.
- 9bbf9ee5: Fixed autofixable linting issues. No functional changes.
- Updated dependencies [9bbf9ee5]
- Updated dependencies [9bbf9ee5]
  - @saleor/apps-logger@1.4.3
  - @saleor/react-hook-form-macaw@0.2.12
  - @saleor/webhook-utils@0.2.3
  - @saleor/apps-shared@1.11.4
  - @saleor/apps-otel@1.3.5
  - @saleor/apps-ui@1.2.10

## 1.22.18

### Patch Changes

- 83ad6531: Updated Node.js to 22.11
- Updated dependencies [1e70b997]
- Updated dependencies [83ad6531]
  - @saleor/apps-logger@1.4.2
  - @saleor/apps-otel@1.3.4
  - @saleor/react-hook-form-macaw@0.2.11
  - @saleor/sentry-utils@0.2.4
  - @saleor/apps-shared@1.11.3
  - @saleor/apps-ui@1.2.9
  - @saleor/webhook-utils@0.2.2

## 1.22.17

### Patch Changes

- Updated dependencies [69992d56]
  - @saleor/webhook-utils@0.2.1
  - @saleor/apps-logger@1.4.1

## 1.22.16

### Patch Changes

- Updated dependencies [92a2a5fd]
  - @saleor/apps-logger@1.4.0

## 1.22.15

### Patch Changes

- d088ef37: Use new way of creating logger from `@saleor/apps-logger`
- Updated dependencies [2f37f075]
- Updated dependencies [2f37f075]
- Updated dependencies [d088ef37]
- Updated dependencies [6d528dc6]
  - @saleor/apps-logger@1.3.0
  - @saleor/webhook-utils@0.2.0

## 1.22.14

### Patch Changes

- Updated dependencies [6be0103c]
  - @saleor/apps-logger@1.2.10

## 1.22.13

### Patch Changes

- Updated dependencies [f1025fae]
  - @saleor/apps-otel@1.3.3

## 1.22.12

### Patch Changes

- Updated dependencies [93969b2a]
  - @saleor/apps-otel@1.3.2

## 1.22.11

### Patch Changes

- fe5d5d5e: Updated @saleor/app-sdk to 0.50.3. This version removes the limitation of body size for the webhook payloads.

## 1.22.10

### Patch Changes

- f57cd9b9: Now flag the "bundlePagesExternals" is enabled. This means cold-run can be reduced accordingly to Vercel recommendation.
- 77329589: The initial import of product to algolia is no longer stuck while processing. This means the UI now informs you when the upload is finished.
- 2c185816: Active webhooks are no longer disabling themselves when running migrations. This means when some webhook is active, migration will turn on all of them.
- 45a47156: Updated @saleor/app-sdk to 0.50.2. No functional changes are introduced

## 1.22.9

### Patch Changes

- 3e139f2f: Search app now handles Algolia's 'record is too big' error. It means that the app now returns 400s instead of 500s.
- 6fed4b19: Migrate to new newest MacawUI version. Functionally nothing has changed. UI may look a bit different but it will be on par with Dashboard UI.
- Updated dependencies [6fed4b19]
  - @saleor/react-hook-form-macaw@0.2.10
  - @saleor/apps-shared@1.11.2
  - @saleor/apps-ui@1.2.8

## 1.22.8

### Patch Changes

- 9441359a: Search app now logs warnings when authData is missing. Logged errors in webhook handlers that had the same messages have been changed, meaning that debugging is now easier.

## 1.22.7

### Patch Changes

- 3be6fa18: The feature allowing app to disable its own webhooks was removed. Initially it was designed to update webhooks after the new version of the app (with new webhooks) was released.
  Now, app contains migration script that runs on the deployment and webhooks are automatically recreated, so the feature is no longer needed.

## 1.22.6

### Patch Changes

- e38c1417: You can now find how to run and test each app in README file

## 1.22.5

### Patch Changes

- 17077505: Updated TypeScript version to 4.5.4.
- Updated dependencies [17077505]
  - @saleor/react-hook-form-macaw@0.2.9
  - @saleor/webhook-utils@0.1.4
  - @saleor/sentry-utils@0.2.3
  - @saleor/apps-logger@1.2.9
  - @saleor/apps-shared@1.11.1
  - @saleor/apps-otel@1.3.1
  - @saleor/apps-ui@1.2.7

## 1.22.4

### Patch Changes

- Updated dependencies [6f2d6abb]
  - @saleor/apps-otel@1.3.0

## 1.22.3

### Patch Changes

- fbdbaa28: Remove custom Next.js + Sentry error. It was causing non existing paths to be reported as 500 instead of 404. We catch Sentry errors in implicit anyway in api routes.
- Updated dependencies [fbdbaa28]
  - @saleor/sentry-utils@0.2.2

## 1.22.2

### Patch Changes

- 00cdf64b: Added packages optimization, via Next.js configuration. This should decrease cold starts due to smaller bundle size
- 2f59041c: Reverted shared Sentry configuration (init() part). It was not working properly - source maps were not properly assigned. Now configuration is not shared, but repeated in every app separately
- Updated dependencies [2f59041c]
  - @saleor/sentry-utils@0.2.1

## 1.22.1

### Patch Changes

- 0c4ba39f: Update next.js config after Sentry rollback.
- Updated dependencies [0c4ba39f]
- Updated dependencies [0c4ba39f]
- Updated dependencies [5c851a6c]
  - @saleor/apps-otel@1.2.2
  - @saleor/apps-logger@1.2.8

## 1.22.0

### Minor Changes

- c4dcb863: Remove Pino logger library. It was already deprecated but for non migrated apps it was causing build errors. Right now we have one logger - @saleor/app-logger pkg.
- 1a9912f5: Setup Sentry inside Next.js instrumentation file. It ensures that Sentry works properly for serverless environment.
- b9957b11: Removed the functionality that automatically disabled webhooks when Algolia responded with errors.
  This behavior was unstable, and we received reports that webhooks were being randomly disabled, even when the credentials were correct.

  To ensure apps operate reliably, webhooks are now managed as follows:

  - After installation, if the app is not configured, webhooks are disabled.
  - When the configuration is saved, the app validates Algolia credentials. Invalid credentials cannot be saved.
  - Once valid credentials are saved, webhooks are enabled.
  - Webhooks will remain enabled, even if tokens are rotated.

### Patch Changes

- b9957b11: Wrapped API routes with logger context utility. Now it will pass all attributes down to every log emitted during the request. It automatically adds attributes like saleorApiUrl or event to OTEL logs
- 37ecb246: Update pnpm to 9.2.0 version. It means that we also dropped support for Node.js less than 16.
- cc047b1d: Downgraded Sentry package to v7. Previous upgrade to 8.x cause Sentry to conflict with Open Telemetry setup and Sentry was not working
- Updated dependencies [37ecb246]
- Updated dependencies [c4dcb863]
- Updated dependencies [1a9912f5]
  - @saleor/apps-logger@1.2.7
  - @saleor/apps-otel@1.2.1
  - @saleor/react-hook-form-macaw@0.2.8
  - @saleor/sentry-utils@0.2.0
  - @saleor/apps-shared@1.11.0
  - @saleor/apps-ui@1.2.6
  - @saleor/webhook-utils@0.1.3

## 1.21.7

### Patch Changes

- e8c9d7c7: Added bunch of logs at level INFO. Now app will log much more operations. Previously majority of logs were TRACE or DEBUG level

## 1.21.6

### Patch Changes

- 64d88b24: Update packages to ESM. See node [docs](https://nodejs.org/api/esm.html) for more info.
- 5cbd3b63: Updated @saleor/app-sdk package to 0.50.1
- Updated dependencies [64d88b24]
- Updated dependencies [5cbd3b63]
- Updated dependencies [e1ea31be]
  - @saleor/react-hook-form-macaw@0.2.7
  - @saleor/webhook-utils@0.1.2
  - @saleor/apps-logger@1.2.6
  - @saleor/apps-shared@1.10.3
  - @saleor/apps-otel@1.2.0
  - @saleor/apps-ui@1.2.5

## 1.21.5

### Patch Changes

- 4ffef6be: Update `@sentry/nextjs` to 8.0.0 version. It should help us with attaching additional data to Sentry errors.
- 2792a025: Fixed problem when webhooks were disabled if _any_ error from Algolia was received. Now only 401 and 403 errors (invalid auth/credentials) will cause webhooks disabling, until app is configured again.
- 2792a025: Fixed logger execution to properly attach attributes
- 2604ce1e: Updated Next.js to 14.2.3
- Updated dependencies [4ffef6be]
- Updated dependencies [2604ce1e]
  - @saleor/apps-logger@1.2.5
  - @saleor/webhook-utils@0.1.1
  - @saleor/apps-shared@1.10.2
  - @saleor/apps-ui@1.2.4
  - @saleor/apps-otel@1.1.0
  - @saleor/react-hook-form-macaw@0.2.6

## 1.21.4

### Patch Changes

- Updated dependencies [eec25524]
- Updated dependencies [827be8c8]
  - @saleor/apps-logger@1.2.4
  - @saleor/webhook-utils@0.1.0

## 1.21.3

### Patch Changes

- Updated dependencies [528b981e]
  - @saleor/apps-logger@1.2.3

## 1.21.2

### Patch Changes

- Updated dependencies [f22f2b8a]
- Updated dependencies [df03c571]
  - @saleor/apps-logger@1.2.2
  - @saleor/apps-shared@1.10.1
  - @saleor/webhook-utils@0.0.7

## 1.21.1

### Patch Changes

- Updated dependencies [0a441ac9]
- Updated dependencies [f7ecb7bd]
  - @saleor/apps-logger@1.2.1

## 1.21.0

### Minor Changes

- b29318a2: Currently, Dashboard requires from a user to have "MANAGE_APPS" to have access to the apps tab.
  Since the release 3.20 Dashboard will allow all users to access to apps tabs without checking permission.
  This means that apps will be checking if the user has "MANAGE_APPS" internally and show message "You do not have permission to access this page" if the user does not have the permission.

### Patch Changes

- Updated dependencies [b29318a2]
  - @saleor/apps-shared@1.10.0
  - @saleor/webhook-utils@0.0.6

## 1.20.4

### Patch Changes

- 29d10d4a: Update Next.js to version 14.1.0.
- 6bd6fa69: Fixed "boolean" attribute type mapping. Now it will look for raw boolean value (attribute.value.boolean) instead trying to stringify attribute name. The rest of attribute types were not touched.
- Updated dependencies [29d10d4a]
  - @saleor/apps-shared@1.9.4
  - @saleor/apps-ui@1.2.3
  - @saleor/apps-logger@1.2.0
  - @saleor/apps-otel@1.1.0
  - @saleor/react-hook-form-macaw@0.2.6
  - @saleor/webhook-utils@0.0.5

## 1.20.3

### Patch Changes

- Updated dependencies [1e07a6ff]
  - @saleor/apps-logger@1.2.0

## 1.20.2

### Patch Changes

- 67afe8e4: Apps that use OTEL can now collect and send spans containing details about GraphQL requests.
- Updated dependencies [67afe8e4]
- Updated dependencies [67afe8e4]
  - @saleor/apps-shared@1.9.3
  - @saleor/apps-otel@1.1.0
  - @saleor/webhook-utils@0.0.4

## 1.20.1

### Patch Changes

- Updated dependencies [2683431]
  - @saleor/apps-logger@1.1.1

## 1.20.0

### Minor Changes

- 93848f2: Added Open Telemetry setup, including tracing for api handlers and logger, connected to Sentry and Otel.

### Patch Changes

- Updated dependencies [93848f2]
- Updated dependencies [93848f2]
  - @saleor/apps-logger@1.1.0

## 1.19.3

### Patch Changes

- 5f564a0: Updated @saleor/app-sdk to 0.47.2

## 1.19.2

### Patch Changes

- 531e7c1: Disabled Sentry tracing and Replays by default

## 1.19.1

### Patch Changes

- 99f7066: Updated Macaw UI to 1.0.0-pre.7. Removed legacy Material UI dependency from older Macaw. Code was updated to work properly with some API changes
- Updated dependencies [99f7066]
  - @saleor/react-hook-form-macaw@0.2.6
  - @saleor/apps-shared@1.9.2
  - @saleor/apps-ui@1.2.2
  - @saleor/webhook-utils@0.0.3

## 1.19.0

### Minor Changes

- 563fca9: Added "sku" field to the object mapped to Algolia. If sku is defined in the product variant, it will be passed to the synchronized index.

## 1.18.0

### Minor Changes

- a50df02: Reduced Sentry traces sample rate to 0.1
- 9fc5b1a: Added new field to the index: productPricing that contains price range (start-stop). Now each variant can be displayed with pricing of cheapest and most expensive ones.

### Patch Changes

- f4c67e8: Updated TRPC version

## 1.17.2

### Patch Changes

- fdabc51: Mapped app-sdk package to root library
- Updated dependencies [fdabc51]
  - @saleor/webhook-utils@0.0.2
  - @saleor/apps-shared@1.9.1
  - @saleor/apps-ui@1.2.1

## 1.17.1

### Patch Changes

- 148a6d7: Updated Sentry to 7.77.0

## 1.17.0

### Minor Changes

- 556906a: Reduced memory limit for UPDATED\* webhooks to 256mb

## 1.16.0

### Minor Changes

- 1982d81: Added a new `pricing` field to the Algolia object representation. It now passes variant pricing representation from GraphQL:

  ```graphQL
      price {
        gross {
          amount
        }
        net {
          amount
        }
      }
      discount {
        gross {
          amount
        }
        net {
          amount
        }
      }
      onSale
      priceUndiscounted {
        gross {
          amount
        }
        net {
          amount
        }
      }
  ```

### Patch Changes

- 5d3d81d: Bumped @hookform/resolvers from 2.9.11 to 3.3.1
- 5dee65a: Updated dependencies:
  - @graphql-codegen/cli@5.0.0
- 2e29699: Updated Sentry package
- 7e0755e: Webhook migration scripts has been moved to the shared package.
- Updated dependencies [5dee65a]
- Updated dependencies [7e0755e]
  - @saleor/webhook-utils@0.0.1

## 1.15.0

### Minor Changes

- 1e3c08c: Added fields filtering form. Unused fields can be unchecked to match Algolia limits. By default every field is selected
- ed30a81: Added "Saleor Commerce" as an author in the Manifest

### Patch Changes

- e8660e8: Implemented shared getApBaseUrl
- e8660e8: Replaced GraphQL provider with shared package
- e8660e8: Replaced AppSections implementation with the shared package
- ed30a81: Refactor: Migrated private metadata of the app (used for settings) - previously each setting was saved in a dedicated metadata key. Now entire config is kept as JSON in a single field. This is non-breaking change - app will fallback to old config if needed.
- ed30a81: Refactor: Extracted shared webhook logic, like clients creation and settings fetching to a shared function that creates entire context. Webhook handlers LoC decreased by half
- e8660e8: Implemented ThemeSynchronizer from shared package
- e8660e8: Fixed broken configuration form when legacy metadata was fetched
- Updated dependencies [e8660e8]
- Updated dependencies [e8660e8]
- Updated dependencies [e8660e8]
- Updated dependencies [e8660e8]
- Updated dependencies [e8660e8]
- Updated dependencies [e8660e8]
  - @saleor/apps-shared@1.9.0
  - @saleor/apps-ui@1.2.0

## 1.14.0

### Minor Changes

- 2a1385b: Added new field to products document: descriptionPlaintext. It contains the product description converted to plaintext format which can be used to full text search.
- 2a1385b: Added Algolia index configuration helper, which sets up recommended settings: distinct results based on Product ID, faceting filters and searchable attributes.

### Patch Changes

- 2a1385b: Added script responsible for webhook migration.
- a81f061: Updated Macaw to pre-127
- 2a1385b: Fixed issue with stale product variants after product deletion or channel visibility settings change.
- fcc37e7: Remove clsx package from the projects no longer using it.
- 0f84985: Refactor: Introduced tRPC and re-implemented /api/configuration endpoint to the tRPC controller.

  _This does not affect the end-user functionality_

- Updated dependencies [2a1385b]
- Updated dependencies [a81f061]
- Updated dependencies [fcc37e7]
  - @saleor/apps-shared@1.8.1
  - @saleor/react-hook-form-macaw@0.2.5
  - @saleor/apps-ui@1.1.8

## 1.13.1

### Patch Changes

- 8b3d961: Updated Macaw UI to pre.118
- Updated dependencies [8b3d961]
- Updated dependencies [c50797e]
  - @saleor/react-hook-form-macaw@0.2.4
  - @saleor/apps-shared@1.8.0
  - @saleor/apps-ui@1.1.7

## 1.13.0

### Minor Changes

- 69fe973: Extended search model with two new fields:

  - `inStock`: returns true if stock is available. To keep this up to date, the application subscribes to `ProductVariantOutOfStock` and `ProductVariantBackInStock` events
  - `media`: array of objects containing URL and type of given file (video or image)

  To enable those features, open App configuration page and click on the `Update webhooks` button. To update existing data start a data import.

## 1.12.1

### Patch Changes

- 261957f: Updated dependencies: vite, vitest, eslint, prettier, dotenv, turbo, syncpack, changesets, lint staged
- Updated dependencies [261957f]
  - @saleor/react-hook-form-macaw@0.2.3
  - @saleor/apps-shared@1.7.6
  - @saleor/apps-ui@1.1.6

## 1.12.0

### Minor Changes

- 2cb7e5e: Improved attributes mapping. Now Algolia will receive better products data:
  - Added `otherVariants` field which is _an array of variant id strings_. It will only contain other variants, so if the array is empty, it means the variant is the only one. It can be quickly used to count alternative variants or to reference them by ID.
  - Added `variantMetadata` field. Now `metadata` contains data for product parent and `variantMetadata` for each variant.
  - Improved JSON fields mapping. Now json-like fields will be sent to Algolia as structure jsons, not strings. This include: `description`, `metadata`, `variantMetadata`, `otherVariants`.

## 1.11.2

### Patch Changes

- 2fab86b: Updated graphql package to 16.7.1 and @graphql-codegen related dependencies to the latest version.
- aa6fec1: Updated Macaw UI to pre-106
- Updated dependencies [aa6fec1]
- Updated dependencies [aa6fec1]
  - @saleor/react-hook-form-macaw@0.2.2
  - @saleor/apps-shared@1.7.5
  - @saleor/apps-ui@1.1.5

## 1.11.1

### Patch Changes

- 70cb741: Update Zod to 3.21.4
- e7c2d3a: Updated and ESLint dependencies
- 3c6cd4c: Updated the @saleor/app-sdk package to version 0.41.1.
- 6210447: Updated @tanstack/react-query 4.29.19
- Updated dependencies [70cb741]
- Updated dependencies [e7c2d3a]
- Updated dependencies [3c6cd4c]
- Updated dependencies [6210447]
  - @saleor/react-hook-form-macaw@0.2.1
  - @saleor/apps-shared@1.7.4
  - @saleor/apps-ui@1.1.4

## 1.11.0

### Minor Changes

- a1f083c: Filled "about" field in App Manifest. Dashboard will display it in app details page now.
- 47102ba: Added additional ENV variables (see each app's .env.example), that can overwrite app base URL. This change allows easy apps development using Docker

### Patch Changes

- 2d77bca: Updated Next.js to 13.4.8
- 6299e06: Update @saleor/app-sdk to 0.41.0
- Updated dependencies [2d77bca]
- Updated dependencies [6299e06]
  - @saleor/apps-shared@1.7.3
  - @saleor/apps-ui@1.1.3
  - @saleor/react-hook-form-macaw@0.2.0

## 1.10.0

### Minor Changes

- 1dead1e: Included dedicated logo and attached it to App's manifest. From Saleor 3.15 the logo will be visible in the Dashboard during and after installation.

### Patch Changes

- 860bac4: Updated @saleor/app-sdk to 0.40.1
- a1ad70e: Updated configuration and dependencies of GraphQL client - urql.
  All applications use now unified config for creating the client. Also unused related packages has been removed.
- ec68ed5: Updated Sentry package and config. Set Sentry release to match package.json version. Now Sentry will use semver version instead a commit
- cb6ee29: Updated dependencies
- cce3c1e: Regression - Fixed Algolia "index prefix" field to be optional, just like it was before the refcator.
- Updated dependencies [f96563f]
- Updated dependencies [f96563f]
- Updated dependencies [860bac4]
- Updated dependencies [a1ad70e]
- Updated dependencies [cb6ee29]
- Updated dependencies [a1ad70e]
  - @saleor/react-hook-form-macaw@0.2.0
  - @saleor/apps-ui@1.1.2
  - @saleor/apps-shared@1.7.2

## 1.9.4

### Patch Changes

- a8834a1: Unified graphql version to 16.6
- a8834a1: Unified graphql codegen packages
- a8834a1: Removed unnecessary duplicated dependencies from apps and moved them to shared and root (types, eslint rules)
- a8834a1: Updated dev dependencies - Typescript, Eslint and Turborepo
- 928c727: Updated @saleor/macaw-ui to 0.8.0-pre.95. This version introduces change in spacing scale, so there may be slight changes in spacing
- Updated dependencies [a8834a1]
- Updated dependencies [a8834a1]
- Updated dependencies [a8834a1]
- Updated dependencies [a8834a1]
- Updated dependencies [a8834a1]
- Updated dependencies [928c727]
  - @saleor/react-hook-form-macaw@0.1.2
  - @saleor/apps-shared@1.7.1
  - @saleor/apps-ui@1.1.1

## 1.9.3

### Patch Changes

- 0c2fc65: Update dev dependencies - Vite and Vitest. These changes will not affect runtime Apps, but can affect tests and builds
- Updated dependencies [0c2fc65]
- Updated dependencies [b75a664]
  - @saleor/react-hook-form-macaw@0.1.1
  - @saleor/apps-shared@1.7.0

## 1.9.2

### Patch Changes

- 6e69f4f: Update app-sdk to 0.39.1
- Updated dependencies [6e69f4f]
  - @saleor/apps-shared@1.6.1

## 1.9.1

### Patch Changes

- 590150b: Use input component from the shared package.
- Updated dependencies [23b5c70]
- Updated dependencies [8a339fc]
- Updated dependencies [b36502d]
  - @saleor/apps-shared@1.6.0
  - @saleor/react-hook-form-macaw@0.1.0

## 1.9.0

### Minor Changes

- 24615cf: Replaced custom Chip implementation with SemanticChip from shared package
- e751459: Use TextLink component from shared package

### Patch Changes

- f9ca488: Fixed how TextLink is displayed - added missing space between spans
- c406318: Updated dep @saleor/app-sdk to 0.38.0
- 403bcf8: Update @saleor/app-sdk to 0.8.0-pre.84
- Updated dependencies [24615cf]
- Updated dependencies [ba7c3de]
- Updated dependencies [c406318]
- Updated dependencies [e751459]
- Updated dependencies [f9ca488]
  - @saleor/apps-ui@1.1.0
  - @saleor/apps-shared@1.5.1

## 1.8.1

### Patch Changes

- 8b22b1c: Restored Pino logger packages to each app, to fix failing logs in development. Also updated .env.example to contain up to date APP_LOG_LEVEL variable

## 1.8.0

### Minor Changes

- 40bed99: Added webhooks optimization feature. App will validate Algolia config in several places:

  1. During config form submit
  2. During loading frontend
  3. During webhooks invocation

  If Algolia "ping" fails with 403, app will disable webhooks, assuming its misconfigured.

  Webhooks status is displayed in App configuration screen. If they are disabled, user can preview failed webhooks deliveries

- 830cfe9: Changed APP_DEBUG env to APP_LOG_LEVEL

### Patch Changes

- 830cfe9: Replaced internal logger implementation with shared logger
- Updated dependencies [830cfe9]
  - @saleor/apps-shared@1.5.0

## 1.7.1

### Patch Changes

- b33da7a: Improved helping description - added supported events and links to docs

## 1.7.0

### Minor Changes

- fc7a70f: Redesigned app to Macaw 2.0. Removed legacy code and unused libraries. Introduced Pino logger and Vitest. Bumped Macaw to 0.8.0 pre-release

## 1.6.0

### Minor Changes

- 57f6d41: Updated Manifest to contain up to date support, privacy, homepage and author fields

### Patch Changes

- 2c0df91: Added lint:fix script, so `eslint --fix` can be run deliberately
- e167e72: Update next.js to 13.3.0
- 74174c4: Updated @saleor/app-sdk to 0.37.3
- 2e51890: Update next.js to 13.3.0
- 2e51890: Update @saleor/app-sdk to 0.37.2
- 2e51890: Use useDashboardNotification hook from shared package, instead of direct AppBridge usage
- Updated dependencies [2c0df91]
- Updated dependencies [e167e72]
- Updated dependencies [74174c4]
- Updated dependencies [2e51890]
- Updated dependencies [2e51890]
- Updated dependencies [2e51890]
  - @saleor/apps-shared@1.4.0

## 1.5.0

### Minor Changes

- eca52ad: Removed search index preview page. It can be easily accessed at Algolia itself.

### Patch Changes

- eca52ad: Update Next and Sentry
- eca52ad: Replace "export default" with named exports
  - @saleor/apps-shared@1.3.0

## 1.4.0

### Minor Changes

- 7cb3b89: Added "author" field to the Manifest, set it to Saleor Commerce, so Dashboard can display it too

### Patch Changes

- 7cb3b89: Replace apps to avoid AppPermission (use Permission for client permissions) and authData.domain (use saleorApiUrl)
- 7cb3b89: Updated @saleor/app-sdk to 0.37.1

## 1.3.3

### Patch Changes

- e93a4dc: Updated GraphQL Code Generator package

## 1.3.2

### Patch Changes

- dca82bb: Update app-sdk to pre-0.34.0. Update Async Webhooks to use new API

## 1.3.1

### Patch Changes

- 2755ed2: Added extra padding on top of the app so it has some space between content and dashboard header

## 1.3.0

### Minor Changes

- 2d23480: Remove TitleBar component from apps, because it is moved to Dashboard, outside of iframe context

### Patch Changes

- Updated dependencies [2d23480]
  - @saleor/apps-shared@1.3.0

## 1.2.0

### Minor Changes

- 289b42f: Breaking change for app maintainers: VercelAPL can no longer be set for the app since it's deprecated and will be removed in app-sdk 0.30.0. As a replacement, we recommend using Upstash APL or implementing your own.
  Read more about APLs: https://docs.saleor.io/developer/extending/apps/developing-apps/app-sdk/apl

## 1.1.0

### Minor Changes

- 1c9b2c4: Change public app names to be more readable
- 5fc88ed: Add shared theme provider with color overrides and globals
- ea850d3: Remove unused preview features and make CSS better

### Patch Changes

- Updated dependencies [5fc88ed]
  - @saleor/apps-shared@1.2.0

## 1.0.3

### Patch Changes

- b874d10: Update @saleor/app-sdk to 0.29.0
- c786483: Subscription queries for webhooks has been splitted to pass a new validation
- Updated dependencies [648d99b]
  - @saleor/apps-shared@1.1.1

## 1.0.2

### Patch Changes

- ce17e45: Fix missing attribute values in products

## 1.0.1

### Patch Changes

- 9f843b2: Update imports to @saleor/apps-shared
- 9f843b2: Use TitleBar and AppIcon from shared package
- 9f843b2: Remove generated folders form git history
- Updated dependencies [9f843b2]
- Updated dependencies [9f843b2]
- Updated dependencies [9f843b2]
- Updated dependencies [9f843b2]
- Updated dependencies [9f843b2]
  - @saleor/apps-shared@1.1.0

## 1.0.0

### Major Changes

- 21f0a60: Include Search app to apps
