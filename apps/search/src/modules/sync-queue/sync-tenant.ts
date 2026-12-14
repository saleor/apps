import { type Span, SpanStatusCode } from "@opentelemetry/api";
import { type APL } from "@saleor/app-sdk/APL";
import { ObservabilityAttributes } from "@saleor/apps-otel/src/observability-attributes";

import {
  AlgoliaErrorParser,
  type RecordTooLargeEntity,
} from "../../lib/algolia/algolia-error-parser";
import {
  AlgoliaInvalidAppIdError,
  AlgoliaUnavailableError,
} from "../../lib/algolia/algolia-errors";
import { type DeletionCounter } from "../../lib/algolia/algoliaSearchProvider";
import {
  SaleorGraphQLError,
  SaleorQueryError,
  SaleorRateLimitError,
} from "../../lib/algolia/variants-availability";
import { appRootTracer } from "../../lib/app-root-tracer";
import { createLogger } from "../../lib/logger";
import { createSearchProblemReporter } from "../app-problems";
import {
  AppNotConfiguredError,
  createSyncContext,
  forBulkSync,
  type SyncContext,
} from "./sync-context";
import {
  type BulkSync,
  type DirtyEntity,
  type DirtyRow,
  type SyncQueueRepository,
  type TenantClaim,
} from "./sync-queue-repository";
import { listBulkSyncPage, SALEOR_PAGE_SIZE, syncEntities } from "./sync-rows";
import { expandFanOutPage } from "./translation-fan-out";

const logger = createLogger("syncTenant");

/** Leaves room under the function's 300 s limit to release the lease. */
const RUN_BUDGET_MS = 240_000;
/** Fairness: one tenant can't hold its slot for a huge backlog; the rest waits for its next turn. */
const MAX_ROWS_PER_RUN = 2_000;

/** A run goes around the queue again only for at least a full batch; fewer wait for the next tick. */
export const MIN_ROWS_FOR_EXTRA_PASS = SALEOR_PAGE_SIZE;
const MAX_ATTEMPTS = 3;

/** 500 entities a run: a run syncs at most 2,000 rows, so fan-outs leave room for other changes. */
export const MAX_FAN_OUT_PAGES_PER_RUN = 10;

/** Consecutive failed runs after which a bulk sync gives up and lets dirty rows sync again. */
export const MAX_BULK_SYNC_FAILURES = 5;
const MAX_BACKOFF_MS = 30 * 60_000;

const backoffMs = (failCount: number) => Math.min(2 ** failCount * 60_000, MAX_BACKOFF_MS);

/**
 * Transient failures stop the run and keep every row: the next run retries all of them. Anything
 * else is a problem with one entity, isolated per row so it can't block the queue.
 */
const isTransient = (error: unknown) =>
  error instanceof SaleorRateLimitError ||
  error instanceof SaleorQueryError ||
  error instanceof AlgoliaUnavailableError ||
  // Algolia's client retries 5xx and timeouts itself and ends in AlgoliaUnavailableError
  AlgoliaErrorParser.getStatusCode(error) === 429;

const isCredentialsError = (error: unknown) =>
  error instanceof AlgoliaInvalidAppIdError || AlgoliaErrorParser.isAuthError(error);

/**
 * Saleor or Algolia failed, not our code: warn, not error. Saleor rejecting a query also covers an
 * app that was disabled or uninstalled meanwhile. DynamoDB and unknown failures stay errors.
 */
const isExternalFailure = (error: unknown) =>
  isTransient(error) || isCredentialsError(error) || error instanceof SaleorGraphQLError;

const toRecordTooLargeEntity = (entity: DirtyEntity, error: unknown): RecordTooLargeEntity => {
  switch (entity.type) {
    case "PRODUCT": {
      const details = AlgoliaErrorParser.parseRecordSizeError(error);

      return {
        type: "product_variant",
        productId: entity.id,
        variantId:
          (details && AlgoliaErrorParser.extractVariantIdFromCompoundId(details.objectId)) ??
          "unknown",
      };
    }
    case "CATEGORY":
      return { type: "category", categoryId: entity.id };
    case "PAGE":
      return { type: "page", pageId: entity.id };
  }
};

type SyncTenantArgs = {
  claim: TenantClaim;
  apl: APL;
  repository: SyncQueueRepository;
  now?: () => Date;
};

/**
 * One span per run, active for the whole run so the Saleor, Algolia and DynamoDB spans inside hang
 * off it. Its attributes carry the run's outcome, the same values as the "Sync run finished" log.
 */
export const syncTenant = (args: SyncTenantArgs) =>
  appRootTracer.startActiveSpan(
    "Sync tenant",
    { attributes: { [ObservabilityAttributes.SALEOR_API_URL]: args.claim.saleorApiUrl } },
    async (span) => {
      try {
        await runSyncTenant(args, span);
      } catch (error) {
        if (error instanceof Error) span.recordException(error);
        span.setStatus({ code: SpanStatusCode.ERROR, message: String(error) });
        throw error;
      } finally {
        span.end();
      }
    },
  );

const runSyncTenant = async (
  { claim, apl, repository, now = () => new Date() }: SyncTenantArgs,
  span: Span,
) => {
  const startedAt = now().getTime();
  const authData = await apl.get(claim.saleorApiUrl);

  if (!authData || authData.appId !== claim.appId) {
    logger.info("App is not installed anymore, dropping its sync queue", {
      saleorApiUrl: claim.saleorApiUrl,
    });
    span.setAttribute("search.sync.outcome", "uninstalled");
    await repository.deleteTenantQueue(claim);

    return;
  }

  const problemReporter = createSearchProblemReporter(authData);
  const stats = { synced: 0, dropped: 0, retried: 0, maxLagMs: 0, passes: 0 };
  // Filled by the run's Algolia clients once the sync context exists
  let deletions: DeletionCounter = { records: 0, products: 0 };
  let queuedAtStart: { count: number; more: boolean } | undefined;

  const release = async (outcome: { hasWorkLeft: boolean; failed: boolean; delayMs?: number }) => {
    await repository.releaseTenant({
      claim,
      hasWorkLeft: outcome.hasWorkLeft,
      failed: outcome.failed,
      nextRunAt: new Date(now().getTime() + (outcome.delayMs ?? 0)),
    });
    span.setAttributes({
      "search.sync.outcome": outcome.failed ? "failed" : "synced",
      "search.sync.synced": stats.synced,
      "search.sync.dropped": stats.dropped,
      "search.sync.retried": stats.retried,
      "search.sync.max_lag_ms": stats.maxLagMs,
      "search.sync.passes": stats.passes,
      "search.sync.deleted_records": deletions.records,
      "search.sync.deleted_products": deletions.products,
      "search.sync.has_work_left": outcome.hasWorkLeft,
      "search.sync.backoff_ms": outcome.delayMs ?? 0,
    });
    if (outcome.failed) span.setStatus({ code: SpanStatusCode.ERROR, message: "Sync run failed" });
    logger.info("Sync run finished", {
      saleorApiUrl: claim.saleorApiUrl,
      durationMs: now().getTime() - startedAt,
      ...stats,
      deleted: deletions.records,
      deletedProducts: deletions.products,
      queuedAtStart: queuedAtStart?.count,
      queuedAtStartOverCap: queuedAtStart?.more,
      ...outcome,
    });
  };

  /**
   * Syncs a batch. A failure that isn't transient is narrowed down to the entity causing it, so
   * one bad entity can't block the rest.
   */
  const syncIsolating = async <T>(
    ctx: SyncContext,
    items: T[],
    handlers: {
      toEntity: (item: T) => DirtyEntity;
      onSynced: (synced: T[]) => Promise<void>;
      onPoison: (item: T, error: unknown) => Promise<void>;
    },
  ): Promise<void> => {
    try {
      await syncEntities(ctx, items.map(handlers.toEntity), now());
    } catch (error) {
      if (isTransient(error) || isCredentialsError(error)) {
        throw error;
      }
      if (items.length === 1) {
        return handlers.onPoison(items[0], error);
      }
      for (const item of items) {
        await syncIsolating(ctx, [item], handlers);
      }

      return;
    }

    await handlers.onSynced(items);
  };

  const reportIfTooLarge = async (entity: DirtyEntity, error: unknown) => {
    if (AlgoliaErrorParser.isRecordSizeTooBigError(error)) {
      await problemReporter.reportRecordTooLarge(toRecordTooLargeEntity(entity, error));
    }
  };

  // Rows that failed are retried by the next run, not by another pass of this one
  const failedThisRun = new Set<string>();

  const dropPoisonRow = async (row: DirtyRow, error: unknown) => {
    const attempts = await repository.recordFailedAttempt(row);

    if (attempts < MAX_ATTEMPTS) {
      stats.retried++;
      failedThisRun.add(row.key.SK);
      logger.warn("Failed to sync an entity, will retry", { entity: row.entity, attempts, error });

      return;
    }

    stats.dropped++;
    logger.warn("Dropping an entity that failed to sync", { entity: row.entity, attempts, error });
    await reportIfTooLarge(row.entity, error);
    await repository.deleteRowIfUnchanged(row);
  };

  const syncDirtyRows = async (ctx: SyncContext) => {
    span.setAttribute("search.sync.mode", "incremental");

    let after: DirtyRow["key"] | undefined;
    let read = 0;
    let next: Awaited<ReturnType<typeof repository.listDirtyRows>> | undefined;

    /*
     * The first pass syncs whatever is queued. Changes keep arriving while a run syncs, and the
     * tick only comes every minute, so the run goes around again - but only for at least a full
     * batch: a few leftover rows wait for the next tick instead of costing a pass each.
     * Bounded by the run's row and time budgets.
     */
    while (read < MAX_ROWS_PER_RUN && now().getTime() - startedAt < RUN_BUDGET_MS) {
      const page =
        next ?? (await repository.listDirtyRows({ tenant: claim, limit: SALEOR_PAGE_SIZE, after }));
      const rows = page.rows.filter((row) => !failedThisRun.has(row.key.SK));

      next = undefined;

      if (rows.length > 0) {
        await syncIsolating(ctx, rows, {
          toEntity: (row) => row.entity,
          onSynced: async (synced) => {
            for (const row of synced) {
              stats.maxLagMs = Math.max(
                stats.maxLagMs,
                now().getTime() - Date.parse(row.firstDirtyAt),
              );
            }
            stats.synced += synced.length;
            await Promise.all(synced.map((row) => repository.deleteRowIfUnchanged(row)));
          },
          onPoison: dropPoisonRow,
        });
      }
      read += page.rows.length;
      after = page.next;

      if (!after) {
        const restart = await repository.listDirtyRows({ tenant: claim, limit: SALEOR_PAGE_SIZE });
        const waiting = restart.rows.filter((row) => !failedThisRun.has(row.key.SK)).length;

        if (waiting < MIN_ROWS_FOR_EXTRA_PASS) break;
        stats.passes++;
        next = restart;
      }
    }
  };

  /**
   * Pages through the whole catalog of one type, writing every record with the sync's run ID,
   * then sweeps what wasn't written. Saves the cursor after each page, so the next run continues
   * where this one stopped. See docs/architecture.md, "Bulk sync".
   */
  const runBulkSync = async (ctx: SyncContext, bulkSync: BulkSync) => {
    const logContext = { type: bulkSync.type, runId: bulkSync.runId };

    span.setAttributes({ "search.sync.mode": "bulk", "search.bulk.type": bulkSync.type });

    // Page indexing is off until the merchant picks page types: there's nothing to write or sweep
    if (
      bulkSync.type === "PAGE" &&
      (ctx.settings.pageTypesFilter?.pageTypeIds ?? []).length === 0
    ) {
      logger.info("Page indexing is off, skipping the page bulk sync", logContext);
      await repository.deleteBulkSync({ tenant: claim, bulkSync });

      return;
    }

    const channels = bulkSync.channels ?? ctx.channels;
    const bulkCtx = forBulkSync(ctx, { channels, syncRunId: bulkSync.runId });
    let cursor = bulkSync.cursor;
    let synced = bulkSync.synced ?? 0;
    const saveResult = (outcome: "finished" | "failed") =>
      repository.saveBulkSyncResult({
        tenant: claim,
        result: { type: bulkSync.type, outcome, finishedAt: now().toISOString(), synced },
      });

    logger.info(cursor ? "Bulk sync continues" : "Bulk sync started", logContext);

    try {
      do {
        const page = await listBulkSyncPage(bulkCtx, bulkSync.type, cursor);

        await syncIsolating(bulkCtx, page.entities, {
          toEntity: (entity) => entity,
          onSynced: async (written) => {
            stats.synced += written.length;
            synced += written.length;
          },
          onPoison: async (entity, error) => {
            stats.dropped++;
            logger.warn("Bulk sync skips an entity it can't write", { entity, error });
            await reportIfTooLarge(entity, error);
          },
        });

        if (!page.next) {
          await bulkCtx.algolia.deleteNotWrittenInRun(bulkSync.type);
          await repository.deleteBulkSync({ tenant: claim, bulkSync });
          await saveResult("finished");
          await problemReporter.clearBulkSyncFailed(bulkSync.type);
          span.setAttribute("search.bulk.outcome", "finished");
          logger.info("Bulk sync finished", logContext);

          return;
        }

        cursor = page.next;

        const owned = await repository.saveBulkSyncProgress({
          tenant: claim,
          bulkSync: {
            ...bulkSync,
            cursor,
            channels: bulkSync.type === "PRODUCT" ? channels : undefined,
            synced,
          },
          now: now(),
        });

        if (!owned) {
          span.setAttribute("search.bulk.outcome", "lost");
          logger.info("Bulk sync was dropped or requested again, stopping this one", logContext);

          return;
        }
      } while (now().getTime() - startedAt < RUN_BUDGET_MS);

      span.setAttribute("search.bulk.outcome", "paused");
    } catch (error) {
      // Credentials are reported (and webhooks disabled) by the caller; retrying can't fix them
      const failures = isCredentialsError(error)
        ? MAX_BULK_SYNC_FAILURES
        : await repository.recordBulkSyncFailure({ tenant: claim, bulkSync });

      if (failures >= MAX_BULK_SYNC_FAILURES) {
        span.setAttribute("search.bulk.outcome", "given_up");
        if (isExternalFailure(error)) {
          logger.warn("Bulk sync failed too many times, giving up", { ...logContext, error });
        } else {
          logger.error("Bulk sync failed too many times, giving up", { ...logContext, error });
        }
        await repository.deleteBulkSync({ tenant: claim, bulkSync });
        await saveResult("failed");
        if (!isCredentialsError(error)) {
          await problemReporter.reportBulkSyncFailed(bulkSync.type);
        }
      }

      throw error;
    }
  };

  /**
   * Marks the entities reached by fan-outs dirty, a page at a time, so they sync with the rest of
   * the queue in this run. Bounded per run, so a category of 20,000 products spreads over ticks;
   * the saved cursor lets the next run continue.
   */
  const expandFanOuts = async (ctx: SyncContext) => {
    let pages = 0;

    for (const row of await repository.listFanOuts(claim, MAX_FAN_OUT_PAGES_PER_RUN)) {
      let cursor = row.cursor;

      while (pages < MAX_FAN_OUT_PAGES_PER_RUN) {
        const page = await expandFanOutPage(ctx.apiClient, row.source, cursor).catch(
          (error: unknown) => {
            if (isTransient(error)) throw error;
            // Saleor rejected the query: repeating the same query can't help
            logger.warn("Dropping a fan-out Saleor can't list", { source: row.source, error });

            return null;
          },
        );

        pages++;

        if (page === null) {
          await repository.deleteFanOutIfUnchanged(row);
          break;
        }

        const written = await repository.markManyDirty({
          saleorApiUrl: claim.saleorApiUrl,
          appId: claim.appId,
          entities: page.entities,
          now: now(),
        });

        if (written.isErr()) throw written.error;

        if (!page.next) {
          await repository.deleteFanOutIfUnchanged(row);
          break;
        }

        cursor = page.next;
        // A new event restarted the row: the next run expands it from the start
        if (!(await repository.saveFanOutCursor(row, cursor))) break;
      }

      if (pages >= MAX_FAN_OUT_PAGES_PER_RUN) break;
    }
  };

  const hasWorkLeft = async () => {
    const [bulkSyncs, { rows }, fanOuts] = await Promise.all([
      repository.listBulkSyncs(claim),
      repository.listDirtyRows({ tenant: claim, limit: 1 }),
      repository.listFanOuts(claim, 1),
    ]);

    return bulkSyncs.length > 0 || rows.length > 0 || fanOuts.length > 0;
  };

  try {
    const ctx = await createSyncContext(authData);

    deletions = ctx.deletions;
    // Dirty rows wait while a bulk sync runs, and sync after it: changes made meanwhile land last
    const [bulkSync] = await repository.listBulkSyncs(claim);

    // Capped at what one run may take: "over cap" means the backlog outlasts this run
    queuedAtStart = await repository.countDirtyRows(claim, MAX_ROWS_PER_RUN);
    span.setAttributes({
      "search.sync.queued_at_start": queuedAtStart.count,
      "search.sync.queued_at_start_over_cap": queuedAtStart.more,
    });
    logger.info("Sync run started", {
      saleorApiUrl: claim.saleorApiUrl,
      queued: queuedAtStart.count,
      queuedOverCap: queuedAtStart.more,
      bulkSyncType: bulkSync?.type,
    });

    if (bulkSync) {
      await runBulkSync(ctx, bulkSync);
    } else {
      await expandFanOuts(ctx);
      await syncDirtyRows(ctx);
      if (stats.synced > 0) await repository.recordLiveUpdate({ tenant: claim, at: now() });
    }

    await release({ hasWorkLeft: await hasWorkLeft(), failed: false });
  } catch (error) {
    if (error instanceof AppNotConfiguredError) {
      logger.info("App is not configured, dropping its sync queue", {
        saleorApiUrl: claim.saleorApiUrl,
      });
      span.setAttribute("search.sync.outcome", "not_configured");
      await repository.deleteTenantQueue(claim);

      return;
    }

    if (error instanceof AlgoliaInvalidAppIdError) {
      await problemReporter.reportInvalidAppIdAndDisableWebhooks(authData.appId);
    } else if (AlgoliaErrorParser.isAuthError(error)) {
      await problemReporter.reportAuthErrorAndDisableWebhooks(authData.appId);
    }

    const logContext = { saleorApiUrl: claim.saleorApiUrl, error };

    if (isExternalFailure(error)) {
      logger.warn("Sync run failed, retrying later", logContext);
    } else {
      logger.error("Sync run failed, retrying later", logContext);
    }
    await release({
      hasWorkLeft: true,
      failed: true,
      delayMs: isCredentialsError(error) ? MAX_BACKOFF_MS : backoffMs(claim.failCount),
    });
  }
};
