<!-- cspell:ignore autonumber reindex reindexes wakeup ENOTFOUND unpublishing FANOUT -->

# How this app syncs to Algolia

> Status: **built, used by every tenant.** Webhooks only record what changed in a **queue**, and a
> worker started by a Vercel Cron Job reads the current state from Saleor and writes it to Algolia
> in batches. It replaced the direct sync, where each webhook pushed its own payload to Algolia.

## 1. Why

| Problem with the direct sync                                                                   | What the queue does                                                                         |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Webhook payloads have no channel context, so every save wipes `pricing` in Algolia             | The worker fetches products per channel (`products(channel:)`), so pricing resolves         |
| Promotions never emit `PRODUCT_*` events, so discounted prices go stale                        | Subscribes to `PRODUCT_VARIANT_DISCOUNTED_PRICE_UPDATED`                                    |
| Async webhooks arrive out of order; each one overwrites the whole record, so the last one wins | The worker reads only IDs from the payload and always writes the state fetched from Saleor  |
| Each webhook holds a Saleor worker while we call Algolia                                       | The handler does two DynamoDB writes and returns `202`                                      |
| A bulk edit fans out into thousands of parallel Algolia calls with no 429 handling             | Repeated events collapse into one row; the worker writes in batches and backs off on 429    |
| Webhook context errors return `400`, so Saleor never retries transient failures                | A failed DynamoDB write returns `500`, so Saleor retries; the worker retries Saleor/Algolia |

Facts these rest on (Saleor 3.23): no ordering guarantee for async webhooks, and retries
reorder further. `Product.updatedAt` does not change on stock or channel-listing updates, and
`issuedAt` is the payload generation time, so a payload has no reliable "newer than" signal.
`productDelete` emits only `PRODUCT_DELETED`, with no per-variant events. Order placement emits
only `OUT_OF_STOCK` and `BACK_IN_STOCK`, while `stockBulkUpdate` emits only `STOCK_UPDATED` (one per
stock), so the app needs all three. Bulk mutations emit one webhook per item. Saleor treats
any `2xx` as delivered and does not retry `3xx`/`4xx`.

## 2. System context

```mermaid
flowchart LR
    subgraph saleor["Saleor"]
        core["Saleor API"]
    end

    subgraph app["This app — Next.js App Router on Vercel"]
        queue["/api/webhooks/saleor/*<br/>queue handler, 2 writes, 202"]
        tick["/api/cron/sync-tick<br/>Vercel Cron Job, every minute"]
        worker["/api/jobs/sync-tenant<br/>one tenant, 240 s budget"]
    end

    ddb[("DynamoDB main table<br/>APL, queue rows, tenant markers")]
    algolia["Algolia"]

    core -- "webhook" --> queue
    queue -- "row + marker" --> ddb
    tick -- "claim due tenants (GSI1)" --> ddb
    tick -- "one invocation per tenant" --> worker
    worker -- "rows, release" --> ddb
    worker -- "products(channel:, ids)" --> core
    worker -- "save + delete per index" --> algolia
```

Config stays in encrypted app metadata. The queue shares the DynamoDB main table with the APL.

## 3. Requirements

The queue lives in the DynamoDB main table, so DynamoDB is the only supported APL. `APL` defaults
to `dynamodb` and any other value fails env validation, so the app doesn't start instead of
silently dropping changes.

Subscriptions still carry the full payload of the direct sync; the queue only reads the IDs in it
(section 9).

## 4. Webhooks

Routes live at the same paths as before (`/api/webhooks/saleor/product_updated`, ...).
`createSyncQueueWebhookHandler` maps each event to one row (`toEntity` in
`sync-queue-webhook-handler.ts`):

| Event                                                                                                                   | Row                                                                 |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `PRODUCT_CREATED`, `PRODUCT_UPDATED` (also fires on channel-listing changes)                                            | `DIRTY#PRODUCT#<productId>`                                         |
| `PRODUCT_VARIANT_CREATED`, `_UPDATED`, `_OUT_OF_STOCK`, `_BACK_IN_STOCK`, `_STOCK_UPDATED`, `_DISCOUNTED_PRICE_UPDATED` | `DIRTY#PRODUCT#<parent productId>`                                  |
| `PRODUCT_VARIANT_DELETED`                                                                                               | `DIRTY#PRODUCT#<parent productId>`, `ADD deletedVariantIds`         |
| `PRODUCT_DELETED`                                                                                                       | `DIRTY#PRODUCT#<productId>`, `ADD deletedVariantIds` (all variants) |
| `CATEGORY_*`                                                                                                            | `DIRTY#CATEGORY#<id>`                                               |
| `PAGE_*`                                                                                                                | `DIRTY#PAGE#<id>`                                                   |
| `TRANSLATION_*` of a product / page                                                                                     | `DIRTY#PRODUCT#<id>` / `DIRTY#PAGE#<id>`                            |
| `TRANSLATION_*` of a category                                                                                           | `DIRTY#CATEGORY#<id>` and `FANOUT#CATEGORY#<id>`                    |
| `TRANSLATION_*` of a collection, variant, attribute, attribute value                                                    | `FANOUT#COLLECTION\|VARIANT\|ATTRIBUTE\|ATTRIBUTE_VALUE#<id>`       |
| `TRANSLATION_*` of anything else (vouchers, menus, shipping, ...)                                                       | none, answers `200`                                                 |

The handler reads no config and makes no Saleor or Algolia call. It writes even if the app is not
configured yet; the worker drops those rows.

1. `UpdateItem` row: `ADD version 1`, `SET firstDirtyAt = if_not_exists(firstDirtyAt, :now)`,
   `SET expiresAt = now + 7 d`, plus `ADD deletedVariantIds` for delete events.
2. `UpdateItem` tenant marker: `ADD markerVersion 1`, `SET GSI1PK = "SEARCH_QUEUE"`,
   `SET GSI1SK = if_not_exists(GSI1SK, :now)`, `SET expiresAt`.
3. Return `202`. If either write fails, return `500` so Saleor retries; both writes are idempotent.
   A payload without the entity returns `200`.

The row is written before the marker on purpose: in the other order a worker could take the tenant
off the queue between the two writes and strand the row.

Webhooks keep `isActive: false` until the merchant saves valid Algolia credentials, as before.

## 5. DynamoDB

The app's existing main table, with **GSI1** (`GSI1PK` hash, `GSI1SK` range, keys-only projection)
and TTL on `expiresAt`, provisioned in the infra repo (`modules/aws/apps/search`). The app role
can query `…/index/*`. APL rows have no `expiresAt`, so TTL never removes them.

| Row           | PK                       | SK                                   | Attributes                                                                                                        |
| ------------- | ------------------------ | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Queue row     | `{saleorApiUrl}#{appId}` | `DIRTY#PRODUCT\|CATEGORY\|PAGE#<id>` | `version`, `firstDirtyAt`, `deletedVariantIds` (string set), `attempts`, `expiresAt` (7 d)                        |
| Tenant marker | `{saleorApiUrl}#{appId}` | `QUEUE`                              | `GSI1PK = "SEARCH_QUEUE"`, `GSI1SK = nextRunAt` (sparse), `leaseUntil`, `markerVersion`, `failCount`, `expiresAt` |
| Bulk sync     | `{saleorApiUrl}#{appId}` | `BULK#PRODUCT\|CATEGORY\|PAGE`       | `runId`, `cursor`, `channels`, `startedAt`, `failCount`, `expiresAt` (7 d, refreshed per page); see section 12    |
| Fan-out       | `{saleorApiUrl}#{appId}` | `FANOUT#<SOURCE>#<id>`               | `version`, `cursor`, `attributeId` (attribute values only), `expiresAt` (7 d); see section 14                     |

A marker is in GSI1 only while its tenant has work or is running. A row always means a **full**
rebuild of that entity; a variant event rebuilds its whole product.

```mermaid
stateDiagram-v2
    [*] --> Due: webhook sets GSI1SK = now (if absent)
    Due --> Running: tick claims, GSI1SK = leaseUntil = now + 330 s
    Running --> Due: work left, GSI1SK = now (back of the queue)
    Running --> Backoff: run failed, GSI1SK = now + min(2^failCount min, 30 min)
    Backoff --> Running: tick claims
    Running --> [*]: no rows and markerVersion unchanged, REMOVE GSI1SK
    Running --> Due: no rows but markerVersion changed (webhook landed mid-run)
    Running --> Due: lease expired (worker died), next tick reclaims
```

## 6. Cron tick

`vercel.json` runs `GET /api/cron/sync-tick` every minute, guarded by `withCronAuthAppRouter`
(`CRON_SECRET`). Vercel runs cron jobs only on production deployments; elsewhere call the route
by hand with the secret.

1. Query GSI1 for `GSI1PK = "SEARCH_QUEUE"` and `GSI1SK <= now`, oldest first, limit 10.
2. Claim each marker with a conditional write (`GSI1SK <= now`). The claim sets `leaseUntil` and
   moves `GSI1SK` to it, so a running tenant leaves the due range. Two overlapping ticks can't
   claim the same tenant. A failed claim skips that tenant.
3. POST `/api/jobs/sync-tenant` with the claim for each claimed tenant (at `APP_API_BASE_URL`,
   or the tick's own origin when unset), waiting only for the `202`. If the worker doesn't answer
   `202`, the tenant is released as due right away.

Vercel doesn't retry a failed cron run; the next minute's tick claims the same due tenants.

**Fairness and its limit.** A tenant holds at most one run at a time, a run stops after 240 s or
2,000 rows, and a released tenant goes to the back of the due queue, which gives round-robin
service. The limit of 10 is per tick, not a concurrency cap: running tenants leave the due range,
so each tick starts up to 10 more. Throughput is therefore at most 10 tenant runs per minute,
and up to ~50 runs can overlap. Accepted for now; tune when the number of active tenants grows.

**Later: [Vercel Schedules](https://vercel.com/docs/schedules/migrate-from-cron-jobs)**, once GA
(the route carries a `TODO`). It gives a per-schedule kill switch and run history. Runs then
arrive as `POST` with `ce-*` headers (`handleSchedule` from `@vercel/schedules`), and late runs
come in a catch-up burst, so a tick scheduled more than 2 minutes ago should return without
claiming.

## 7. One tenant's run

`/api/jobs/sync-tenant` answers `202` and runs `syncTenant` in `after()`, up to `maxDuration`
(300 s).

```mermaid
sequenceDiagram
    autonumber
    participant Tick as sync-tick (cron)
    participant W as sync-tenant
    participant DDB as DynamoDB
    participant S as Saleor
    participant A as Algolia

    Tick->>W: POST {claim}
    W-->>Tick: 202, work continues in after()
    W->>DDB: APL auth data
    W->>S: app config (metadata), channels
    loop passes over the queue until 240 s, 2,000 rows or fewer than 50 rows wait
        W->>DDB: Query PK=tenant, begins_with(SK, "DIRTY#"), 50 rows
        loop each channel, one at a time
            W->>S: products(channel, where: {ids})
        end
        W->>S: shop.version (once per run)
        W->>S: variant purchasability (3.23+ only, 100 per page, one page at a time)
        W->>W: save + delete plan per index
        W->>A: saveObjects / deleteObjects per index, deleteBy for unknown deleted products
        W->>DDB: delete each row if version = read version
    end
    W->>DDB: release marker (Due / Backoff / removed)
```

The first pass of a run syncs whatever is queued. When it reaches the end, the run goes back to the
start only if at least a full batch (50 rows) has arrived meanwhile; fewer rows wait for the next
tick. A burst of edits then syncs within the run instead of a minute later, and a trickle doesn't
keep the worker busy for single rows. A row that failed is retried by the next run, not by another
pass.

The product query (`ProductsForSync`) selects the product once with `ProductVariantFields` for its
variants; the worker attaches the product to each variant in code. Nesting the product inside each
variant would repeat the whole product (and its variants) per variant.

Save and delete plan for one product (`plan-product-sync.ts`), across channel indices
`[prefix.]{channel}.{currency}.products` with objectID `{productId}_{variantId}`:

| Saleor result in channel X                   | Action in X's index                                        |
| -------------------------------------------- | ---------------------------------------------------------- |
| Variant visible to customers in X            | Save a record (existing record builder and field mapping)  |
| Variant known to the run but not visible     | Delete its objectID                                        |
| Variant in `deletedVariantIds`               | Delete its objectID                                        |
| Product missing everywhere, no variant known | `deleteBy productId` on every channel index (the fallback) |

"Visible" is `isVariantVisibleInChannel`: the variant and product are listed in the channel, the
product listing has `visibleInListings`, is published and `publishedAt` is not in the future, and
on Saleor 3.23+ the variant listing is available for purchase. The product-level
`isAvailableForPurchase` does not affect visibility: it is only copied into the record, so a
product that can't be bought stays indexed with `isAvailableForPurchase: false`. Deleting a
missing objectID is a no-op, so a plan can be applied twice.

Categories are fetched by ID and saved to `[prefix.]categories`; IDs Saleor no longer returns are
deleted. Pages are skipped entirely until the merchant picks page types; then pages of a picked
type are saved to `[prefix.]pages` and every other changed page ID is deleted.

The race with a webhook arriving mid-run: the row delete is conditional on `version`. If a webhook
bumped it, the row stays and the next run rebuilds it from fresh data.

## 8. Failures

| Failure                                                                                       | Handling                                                                                              |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Saleor network error, `5xx` or `429`; Algolia `429`, timeout, `5xx` or dropped connection     | Stop the run, keep every row, release with backoff `min(2^failCount min, 30 min)`                     |
| Algolia App ID doesn't exist (DNS fails for every Algolia host) or `401`/`403`                | Report an app problem and deactivate the app (as the direct sync did), keep the rows, back off 30 min |
| Saleor rejects the query (GraphQL error: query cost, resolver, permission) or other row error | Retry the batch one entity at a time. The failing row gets `ADD attempts`; after 3 it is dropped      |
| Record too large for Algolia                                                                  | Same per-entity path; when dropped, an app problem names the entity                                   |
| Reading the app config fails                                                                  | Stop the run, release with backoff                                                                    |
| App not configured                                                                            | Delete the tenant's rows and marker. The merchant reindexes after configuring                         |
| No APL auth data, or a different `appId` (uninstalled or reinstalled)                         | Delete the tenant's rows and marker                                                                   |
| Worker died mid-run                                                                           | The lease expires and a later tick reclaims the tenant                                                |
| Abandoned rows                                                                                | TTL removes them after 7 days                                                                         |

Algolia's client retries 5xx and timeouts itself and ends in a `RetryError`; `rethrowKnownErrors`
turns it into `AlgoliaInvalidAppIdError` only when every host failed DNS (`ENOTFOUND`), otherwise
`AlgoliaUnavailableError`. The worker gives Algolia requests 30 s; the Dashboard keeps the 5 s
`NEXT_PUBLIC_ALGOLIA_TIMEOUT_MS`.

## 9. Rollout

1. **Infra**: GSI1, TTL and index access applied to the environment's table. The tick queries GSI1
   every minute, so apply this before deploying.
2. **Deploy**. The migration (`pnpm migrate`, `WebhookMigrationRunner`) registers the
   `PRODUCT_VARIANT_DISCOUNTED_PRICE_UPDATED` webhook; other subscriptions don't change.
3. **Shrink subscriptions to IDs** (`productVariant { id product { id } }` etc.) in a later release
   than the one that removed the direct sync: the build migrates subscriptions before the new
   deployment serves traffic, so the deployment still live during the switch must already ignore
   the payload.

Existing Algolia records are not migrated: each product gets correct per-channel prices on its
next change, or after a bulk sync (section 12). The removed Dashboard import wrote one channel's
prices into every channel's index; run a bulk sync once per tenant to fix records it wrote.

## 10. Observability

Built:

- One structured log per run, `Sync run finished`, with `saleorApiUrl`, `durationMs`, `synced`,
  `dropped`, `retried`, `maxLagMs` (oldest `firstDirtyAt` processed), `hasWorkLeft`, `failed`
  and the backoff.
- Spans: the tick, worker and webhook routes get the request span (`withSpanAttributesAppRouter`).
  Each run gets a `Sync tenant` span, active for the whole run, with `saleorApiUrl` and
  `search.sync.*` attributes (outcome, synced, dropped, retried, max lag, work left, backoff); it
  is marked as an error when the run fails. The run starts a fresh trace under `ROOT_CONTEXT`, so
  `@vercel/otel` doesn't end it with the request. Inside it: Saleor queries (urql exchange),
  Algolia writes and the purchasability fetch (`createTraceEffect`), and DynamoDB operations
  (`createAwsInstrumentation`).

Gaps:

- No metrics or alerts yet. Planned: `search.sync.processed` (counter) and `search.sync.lag`
  (histogram), no tenant label; alerts on p95 lag > 10 min and any marker due for > 15 min.

## 11. Testing

- **Unit** (`vitest --project unit`): the save and delete plan, event-to-row mapping, worker
  failure handling (backoff vs per-entity isolation, Algolia unavailable vs bad App ID) and Saleor
  error classification.
- **Integration** (`vitest --project integration`, local DynamoDB): row merging, concurrent
  upserts, claims, lease expiry, the version-conditioned delete, the lost wakeup, round-robin
  order and failure counting.
- **E2E** (`vitest --project e2e`, `e2e/search-sync.e2e.test.ts`): a real local Saleor sends
  webhooks to the built app, the test ticks the cron, and a fake Algolia (`ALGOLIA_HOST_URL`)
  records the writes. Covers per-channel prices, categories, a price change in one channel,
  unpublishing in one channel, deleting a product and an empty queue at the end. Runs with
  the full webhook payloads. CI: `search-integration.yml` through the shared
  `saleor-e2e.yml` (`pnpm test:e2e build`, then `pnpm test:e2e test`), on Saleor 3.23 and `main`.

The e2e suite has one tenant. TODO: run the e2e suite against a real
Algolia app as well, so the fake Algolia can't hide a behavior difference.

## 12. Bulk sync

A full sync of one entity type (products, categories or pages), started by the merchant. It replaced the
Dashboard import.

| Step     | What happens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Start    | tRPC `bulkSync.start` writes `SK = BULK#<TYPE>` (`runId` = request time, `failCount`) if none exists for the type, then bumps the marker like a webhook. A second request while one is queued or running is a no-op; the UI disables the button (`bulkSync.status`)                                                                                                                                                                                                                                                                                                                               |
| Schedule | The existing tick and lease. While any `BULK#` row exists, a run works only on the oldest one; dirty rows keep piling up and sync after it, so changes made during the bulk sync land last                                                                                                                                                                                                                                                                                                                                                                                                        |
| Page     | Lists 50 IDs from Saleor (`products` by `CREATED_AT`, so new products come last), then syncs them through `syncEntities`, like dirty rows. Every saved record carries `syncRunId`. The cursor is saved after each page, so the next run continues there                                                                                                                                                                                                                                                                                                                                           |
| Channels | Read once, at the first product page, and stored in the row: every page and the sweep use the same channels                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Finish   | Browses each index of the type (`objectID`, `syncRunId` only) and deletes every record without this run's `syncRunId`: deleted or hidden entities, and records from before bulk syncs. Then the row is deleted. Bulk writes wait until Algolia applied them (`saveObjects().wait()`), so the browse never sees records the run just replaced. An index where every record looks stale is skipped with a warning instead of emptied. Not `deleteBy` with a filter: the recommended index settings restrict `numericAttributesForFiltering`, and Algolia then rejects a `syncRunId` filter with 400 |

Incremental writes replace whole records and drop `syncRunId`; that's harmless, because the next
bulk sync rewrites every record before it sweeps. A product listed in no channel gets no per-product
`deleteBy` during a bulk sync: the sweep removes its records.

| Failure                                                        | Handling                                                                                                                                                                                               |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| An entity can't be written (Saleor rejects it, record too big) | Skipped and logged; record-too-large reports its app problem as usual. The sweep removes its old record                                                                                                |
| Anything else (Saleor or Algolia down, `429`, query errors)    | `failCount + 1`, the run backs off as in section 8. After 5 failed runs in a row: no sweep, row deleted, app problem `algolia-bulk-sync-failed:<type>`, cleared by the next finished sync of that type |
| Invalid Algolia credentials                                    | Given up at once; the credentials problem is reported as in section 8                                                                                                                                  |
| Page indexing off (no page types selected)                     | A page bulk sync ends without writing or sweeping                                                                                                                                                      |
| Requested again or tenant dropped mid-run                      | `runId` conditions on every write: the old run stops                                                                                                                                                   |

Index settings (`distinct`, faceting) are not applied by the bulk sync; the merchant applies them
with "Update indices configuration" (tRPC `configuration.setupIndices`).

## 13. Language indexes

The merchant picks languages per channel (product indexes) and one app-wide list (category and page
indexes), stored as optional `productLanguages` and `contentLanguages` in the app config. Saleor
has no language list per shop or channel, so the picker offers all of `shop.languages`.

| Index    | Default                                  | Language index (`lang` = Saleor code lowercased) |
| -------- | ---------------------------------------- | ------------------------------------------------ |
| Products | `[prefix.]{channel}.{currency}.products` | `[prefix.]{channel}.{lang}.{currency}.products`  |
| Category | `[prefix.]categories`                    | `[prefix.]categories.{lang}`                     |
| Pages    | `[prefix.]pages`                         | `[prefix.]pages.{lang}`                          |

- **Records.** The sync queries take `$languageCode` and `$withTranslation`, and fetch each
  translatable field's `translation` only for a language index: once per channel and language.
  `apply-translation.ts` replaces each base field with its translation when it has one, then the
  default record builders run unchanged. Untranslatable fields and visibility are the same as in
  the default index. A translation deleted in Saleor falls back to the base value on the entity's
  next sync (Saleor sends no event for deleting a translation).
- **Reference values.** A reference attribute value's `name` is the referenced product's, variant's
  or page's name, so its translation is that object's. Each language batch collects the values'
  `reference` IDs and fetches their translations in one `ReferencedObjectTranslations` query (up to
  100 IDs per query). Nesting them under `assignedAttributes` would cost ~40k per product. A new
  translation of a referenced object reaches the products that reference it on their next sync:
  nothing fans out from it.
- **Writes.** The Algolia client knows every index target (default and language), so incremental
  writes, product deletes, the bulk sync's stamping and sweep, and index settings all cover
  language indexes. Settings: the default index's, plus `indexLanguages`/`queryLanguages` set to
  the base code (`EN_US` → `en`) when Algolia supports it.
- **Config changes.** Saving an added language starts the bulk sync that fills its indexes
  (products, or categories and pages). Removing one only stops writing its indexes; nothing is
  deleted in Algolia. A language added while a bulk sync of the type runs is picked up from that
  sync's next page on; earlier pages reach it with the next change or bulk sync.

## 14. Translation webhooks and fan-out

`TRANSLATION_CREATED` and `TRANSLATION_UPDATED` need `MANAGE_TRANSLATIONS`. New installations get
both from the manifest. Installations from before have neither: the app shows a callout, staff with
`MANAGE_APPS` grant the permission (`RequestPermissions`), and after the reload the app registers
the two webhooks itself (`translation-sync.ts`). The webhook migration registers them only where the
permission is granted. Without it, language indexes still fill through bulk syncs and the product,
variant, category and page webhooks; only `productVariantTranslate` also fires
`PRODUCT_VARIANT_UPDATED`.

A translation of a shared entity changes records the payload doesn't name. The handler writes one
`FANOUT#` row and answers `202`, whatever the catalog size. Each incremental run, before syncing
dirty rows, expands fan-out rows up to 10 pages of 50 IDs (a category translation writes both `CATEGORY` and `CATEGORY_DESCENDANTS`), marking each entity dirty (dirty rows
dedupe, so an already dirty product syncs once) and saving the cursor after each page:

| Source                 | Entities marked dirty                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CATEGORY`             | `products(where: {category})`, subcategories included                                                                                                                                      |
| `CATEGORY_DESCENDANTS` | subcategories at any depth, whose records carry the category's name in `ancestors`; every category is scanned, as Saleor can't filter them by parent                                       |
| `COLLECTION`           | `products(where: {collection})`                                                                                                                                                            |
| `VARIANT`              | its product                                                                                                                                                                                |
| `ATTRIBUTE_VALUE`      | products (product and variant attributes) or pages with the value: `attributes: [{slug, value}]`; a plain or rich text value has no slug to filter by, so it reaches what `ATTRIBUTE` does |
| `ATTRIBUTE`            | products of product types using it (`productTypes`, `productVariantTypes`), or pages of page types using it                                                                                |

A repeated event resets the cursor and bumps `version`, so the expansion restarts; the cursor save
and the final delete are conditional on the version read. A query Saleor rejects drops the row;
Saleor or Algolia being unavailable stops the run as in section 8. Only the first 100 product
types and page types are considered for an attribute. A single translation never starts a bulk
sync.

## 15. Later

**Phase 2**

- **Progress in the UI**: `done / total`, pending dirty rows, last run, as part of the UI redesign.
- Faster bulk syncs: a run invokes the next one directly instead of waiting for the tick (measure
  first; Vercel answers `508` past a few nested calls).
- Sweep indexes of channels deleted in Saleor: a bulk sync only knows the current channels.
- Start a bulk sync when a setting that changes records changes (field mapping, index prefix).
- Category cascade: "reindex products where category = X", using the bulk sync with a filter.
- Variant-level scope: rebuild only the variants that changed.
- Stock-only kick: trigger the worker right away on stock events.
- Scheduled publication: Saleor sends no event when `publishedAt` passes, so a scheduled product
  appears only on its next change. The worker could mark it dirty again at `publishedAt`.
- Move the tick to Vercel Schedules once GA (section 6).

**Shared-package proposals** (duplicated across apps today)

| #   | Proposal                                                               | Duplicated in            |
| --- | ---------------------------------------------------------------------- | ------------------------ |
| P1  | `dynamo-lease`: claim, renew, release, due-time GSI query              | 3 apps, including search |
| P2  | `apps-shared/async`: `chunk`, `mapWithConcurrency`, `retryWithBackoff` | 6 apps, including search |
| P3  | `invokeSelf(path, body)` with the cron secret                          | 2 apps, including search |
| P4  | Server-side GraphQL `paginate()`                                       | 5 apps, including search |
| P5  | `dynamo-main-table`, client and env, with an optional GSI              | ~15 apps                 |
| P6  | APL setup (`saleor-app.ts`)                                            | ~20 apps                 |

**Side finding**: the UI calls `/api/recreate-webhooks` (`src/lib/useWebhooksUpdate.tsx`), but no
such route exists.
