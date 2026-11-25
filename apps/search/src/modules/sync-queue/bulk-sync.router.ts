import { z } from "zod";

import { createLogger } from "../../lib/logger";
import { protectedClientProcedure } from "../trpc/protected-client-procedure";
import { router } from "../trpc/trpc-server";
import { syncQueueRepository } from "./sync-queue";
import { BULK_SYNC_TYPES, type BulkSyncResult, type BulkSyncType } from "./sync-queue-repository";

const logger = createLogger("bulkSync.router");

type BulkSyncStatus = "idle" | "queued" | "running";

/** Above this, the UI shows "1,000+": counting a longer queue would read all of it on every poll. */
const WAITING_CHANGES_CAP = 1_000;

export type SyncTypeState = {
  status: BulkSyncStatus;
  /** Entities written by the running sync so far. */
  synced?: number;
  last?: Omit<BulkSyncResult, "type">;
};

export type SyncStatus = {
  types: Record<BulkSyncType, SyncTypeState>;
  /** Changes waiting for the next run; `more` when there are over `count` of them. */
  waiting: { count: number; more: boolean };
  /** Last time an incremental run sent changes to Algolia. */
  lastUpdateAt?: string;
};

/** Full syncs run by the worker, and the state of the live updates queue. */
export const bulkSyncRouter = router({
  status: protectedClientProcedure.query(async ({ ctx }): Promise<SyncStatus> => {
    const tenant = { saleorApiUrl: ctx.saleorApiUrl, appId: ctx.appId };
    const [bulkSyncs, results, waiting, lastUpdateAt] = await Promise.all([
      syncQueueRepository.listBulkSyncs(tenant),
      syncQueueRepository.listBulkSyncResults(tenant),
      syncQueueRepository.countDirtyRows(tenant, WAITING_CHANGES_CAP),
      syncQueueRepository.getLastLiveUpdate(tenant),
    ]);

    const types = Object.fromEntries(
      BULK_SYNC_TYPES.map((type): [BulkSyncType, SyncTypeState] => {
        const active = bulkSyncs.find((bulkSync) => bulkSync.type === type);
        const last = results.find((result) => result.type === type);

        return [
          type,
          {
            status: active ? (active.startedAt ? "running" : "queued") : "idle",
            synced: active?.synced,
            last: last && {
              outcome: last.outcome,
              finishedAt: last.finishedAt,
              synced: last.synced,
            },
          },
        ];
      }),
    ) as Record<BulkSyncType, SyncTypeState>;

    return { types, waiting, lastUpdateAt };
  }),

  start: protectedClientProcedure
    .input(z.object({ type: z.enum(BULK_SYNC_TYPES) }))
    .mutation(async ({ ctx, input }) => {
      const result = await syncQueueRepository.requestBulkSync({
        tenant: { saleorApiUrl: ctx.saleorApiUrl, appId: ctx.appId },
        type: input.type,
      });

      logger.info("Bulk sync requested", { type: input.type, result });

      return { result };
    }),
});
