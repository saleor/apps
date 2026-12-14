import { SpanStatusCode, trace } from "@opentelemetry/api";
import {
  BasicTracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace-base";
import { type APL } from "@saleor/app-sdk/APL";
import { ok } from "neverthrow";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  AlgoliaInvalidAppIdError,
  AlgoliaUnavailableError,
} from "../../lib/algolia/algolia-errors";
import { SaleorGraphQLError, SaleorQueryError } from "../../lib/algolia/variants-availability";
import {
  type BulkSync,
  type DirtyEntity,
  type DirtyRow,
  type FanOutRow,
  type SyncQueueRepository,
} from "./sync-queue-repository";
import { listBulkSyncPage, syncEntities } from "./sync-rows";
import {
  MAX_BULK_SYNC_FAILURES,
  MAX_FAN_OUT_PAGES_PER_RUN,
  MIN_ROWS_FOR_EXTRA_PASS,
  syncTenant,
} from "./sync-tenant";
import { expandFanOutPage } from "./translation-fan-out";

const logger = vi.hoisted(() => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }));

vi.mock("../../lib/logger", () => ({ createLogger: () => logger }));

const problemReporter = {
  reportInvalidAppIdAndDisableWebhooks: vi.fn(),
  reportAuthErrorAndDisableWebhooks: vi.fn(),
  reportRecordTooLarge: vi.fn(),
  reportBulkSyncFailed: vi.fn(),
  clearBulkSyncFailed: vi.fn(),
};

const deleteNotWrittenInRun = vi.fn();
const currentChannels = [{ slug: "default-channel", currencyCode: "USD" }];

vi.mock("../app-problems", () => ({ createSearchProblemReporter: () => problemReporter }));
vi.mock("./sync-context", () => ({
  AppNotConfiguredError: class extends Error {},
  createSyncContext: vi.fn(async () => ({
    deletions: { records: 0, products: 0 },
    channels: currentChannels,
    settings: { pageTypesFilter: { pageTypeIds: ["page-type-1"] } },
  })),
  forBulkSync: vi.fn((ctx, { channels, syncRunId }) => ({
    ...ctx,
    channels,
    bulkSyncRunId: syncRunId,
    algolia: { deleteNotWrittenInRun },
  })),
}));
vi.mock("./sync-rows", () => ({
  SALEOR_PAGE_SIZE: 50,
  syncEntities: vi.fn(),
  listBulkSyncPage: vi.fn(),
}));
vi.mock("./translation-fan-out", () => ({ expandFanOutPage: vi.fn() }));

const NOW = new Date("2026-01-01T00:00:00.000Z");
const tenant = { saleorApiUrl: "https://shop.example/graphql/", appId: "app-1" };
const claim = { ...tenant, leaseUntil: "2026-01-01T00:05:30.000Z", markerVersion: 1, failCount: 2 };

const row = (id: string): DirtyRow => ({
  entity: { type: "PRODUCT", id, deletedVariantIds: [] },
  version: 1,
  attempts: 0,
  firstDirtyAt: NOW.toISOString(),
  key: { PK: "pk", SK: `DIRTY#PRODUCT#${id}` },
});

const createRepository = (
  rows: DirtyRow[],
  bulkSyncs: BulkSync[] = [],
  initialFanOuts: FanOutRow[] = [],
) => {
  const remaining = new Set(rows.map((r) => r.entity.id));
  const activeBulkSyncs = [...bulkSyncs];
  const fanOuts = new Map(initialFanOuts.map((fanOut) => [fanOut.key.SK, { ...fanOut }]));

  return {
    fanOuts,
    listFanOuts: vi.fn(async (_tenant: unknown, limit: number) =>
      [...fanOuts.values()].slice(0, limit).map((fanOut) => ({ ...fanOut })),
    ),
    markManyDirty: vi.fn(async ({ entities }: { entities: DirtyEntity[] }) => {
      entities.forEach((entity) => {
        if (!rows.some((r) => r.entity.id === entity.id)) rows.push(row(entity.id));
        remaining.add(entity.id);
      });

      return ok(undefined);
    }),
    saveFanOutCursor: vi.fn(async (fanOut: FanOutRow, cursor: string) => {
      const stored = fanOuts.get(fanOut.key.SK);

      if (stored?.version !== fanOut.version) return false;
      stored.cursor = cursor;

      return true;
    }),
    deleteFanOutIfUnchanged: vi.fn(async (fanOut: FanOutRow) => {
      if (fanOuts.get(fanOut.key.SK)?.version === fanOut.version) fanOuts.delete(fanOut.key.SK);
    }),
    listBulkSyncs: vi.fn(async () => [...activeBulkSyncs]),
    saveBulkSyncProgress: vi.fn(async () => true),
    recordBulkSyncFailure: vi.fn(async () => 1),
    saveBulkSyncResult: vi.fn(),
    countDirtyRows: vi.fn(async () => ({ count: remaining.size, more: false })),
    recordLiveUpdate: vi.fn(),
    deleteBulkSync: vi.fn(async ({ bulkSync }: { bulkSync: BulkSync }) => {
      activeBulkSyncs.splice(activeBulkSyncs.indexOf(bulkSync), 1);
    }),
    listDirtyRows: vi.fn(async ({ limit }: { limit: number }) => ({
      rows: rows.filter((r) => remaining.has(r.entity.id)).slice(0, limit),
    })),
    deleteRowIfUnchanged: vi.fn(async (r: DirtyRow) => {
      remaining.delete(r.entity.id);
    }),
    addRow: (r: DirtyRow) => remaining.add(r.entity.id),
    recordFailedAttempt: vi.fn(async () => 1),
    releaseTenant: vi.fn(),
    deleteTenantQueue: vi.fn(),
  };
};

const apl = { get: async () => ({ ...tenant, token: "token" }) } as unknown as APL;

const run = (repository: ReturnType<typeof createRepository>) =>
  syncTenant({
    claim,
    apl,
    repository: repository as unknown as SyncQueueRepository,
    now: () => NOW,
  });

const failFor = (failingId: string, error: Error) =>
  vi.mocked(syncEntities).mockImplementation(async (_ctx, entities: DirtyEntity[]) => {
    if (entities.some((entity) => entity.id === failingId)) throw error;
  });

const syncedIds = (repository: ReturnType<typeof createRepository>) =>
  repository.deleteRowIfUnchanged.mock.calls.map(([r]) => r.entity.id);

describe("syncTenant", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Backs off without disabling webhooks when Algolia is unreachable", async () => {
    const repository = createRepository([row("a"), row("b")]);

    failFor("a", new AlgoliaUnavailableError("Algolia is unreachable"));

    await run(repository);

    expect(problemReporter.reportInvalidAppIdAndDisableWebhooks).not.toHaveBeenCalled();
    expect(problemReporter.reportAuthErrorAndDisableWebhooks).not.toHaveBeenCalled();
    expect(repository.recordFailedAttempt).not.toHaveBeenCalled();
    expect(repository.deleteRowIfUnchanged).not.toHaveBeenCalled();
    expect(repository.releaseTenant).toHaveBeenCalledWith({
      claim,
      hasWorkLeft: true,
      failed: true,
      // failCount 2 -> 2^2 minutes
      nextRunAt: new Date(NOW.getTime() + 4 * 60_000),
    });
  });

  it("Disables webhooks when the Algolia Application ID doesn't exist", async () => {
    const repository = createRepository([row("a")]);

    failFor("a", new AlgoliaInvalidAppIdError("Algolia Application ID does not exist"));

    await run(repository);

    expect(problemReporter.reportInvalidAppIdAndDisableWebhooks).toHaveBeenCalledWith("app-1");
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ failed: true, nextRunAt: new Date(NOW.getTime() + 30 * 60_000) }),
    );
  });

  it("Retries a whole batch later when Saleor is unreachable, without blaming one entity", async () => {
    const repository = createRepository([row("a"), row("b")]);

    failFor("a", new SaleorQueryError("fetch failed"));

    await run(repository);

    expect(repository.recordFailedAttempt).not.toHaveBeenCalled();
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: true }),
    );
  });

  /** Webhooks that land while "a" syncs. */
  const landDuringSync = (
    repository: ReturnType<typeof createRepository>,
    rows: DirtyRow[],
    count: number,
  ) =>
    vi.mocked(syncEntities).mockImplementation(async (_ctx, entities: DirtyEntity[]) => {
      if (entities.some((entity) => entity.id === "a")) {
        for (let i = 0; i < count; i++) {
          rows.push(row(`late-${i}`));
          repository.addRow(row(`late-${i}`));
        }
      }
    });

  it("Logs how many changes were queued when the run started", async () => {
    vi.mocked(syncEntities).mockResolvedValue(undefined);
    await run(createRepository([row("a"), row("b")]));

    expect(logger.info).toHaveBeenCalledWith("Sync run started", {
      saleorApiUrl: tenant.saleorApiUrl,
      queued: 2,
      queuedOverCap: false,
      bulkSyncType: undefined,
    });
  });

  it("Records when changes last reached Algolia, only for a run that sent some", async () => {
    const withChanges = createRepository([row("a")]);
    const empty = createRepository([]);

    vi.mocked(syncEntities).mockResolvedValue(undefined);
    await run(withChanges);
    await run(empty);

    expect(withChanges.recordLiveUpdate).toHaveBeenCalledExactlyOnceWith({
      tenant: claim,
      at: NOW,
    });
    expect(empty.recordLiveUpdate).not.toHaveBeenCalled();
  });

  it("Goes around the queue again when a full batch arrived during the run", async () => {
    const rows = [row("a")];
    const repository = createRepository(rows);

    landDuringSync(repository, rows, MIN_ROWS_FOR_EXTRA_PASS);

    await run(repository);

    expect(syncedIds(repository)).toHaveLength(1 + MIN_ROWS_FOR_EXTRA_PASS);
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: false, failed: false }),
    );
  });

  it("Leaves a few changes that arrived during the run for the next tick", async () => {
    const rows = [row("a")];
    const repository = createRepository(rows);

    landDuringSync(repository, rows, 1);

    await run(repository);

    expect(syncedIds(repository)).toStrictEqual(["a"]);
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: false }),
    );
  });

  it("Retries a failed entity on the next run, not in another pass of this one", async () => {
    const repository = createRepository([row("a"), row("b")]);

    failFor("b", new SaleorGraphQLError("Saleor rejected the query"));

    await run(repository);

    expect(repository.recordFailedAttempt).toHaveBeenCalledOnce();
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true }),
    );
  });

  it("Isolates an entity Saleor rejects, so the rest of the queue still syncs", async () => {
    const repository = createRepository([row("a"), row("b"), row("c")]);

    failFor("b", new SaleorGraphQLError("Saleor rejected the query"));

    await run(repository);

    expect(syncedIds(repository)).toStrictEqual(["a", "c"]);
    expect(repository.recordFailedAttempt).toHaveBeenCalledExactlyOnceWith(row("b"));
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: false }),
    );
  });
});

describe("syncTenant fan-outs", () => {
  const categoryFanOut = (version = 1): FanOutRow => ({
    source: { type: "CATEGORY", id: "shirts" },
    version,
    key: { PK: "pk", SK: "FANOUT#CATEGORY#shirts" },
  });

  /** A category with `total` products, listed 50 at a time, cursors being the page number. */
  const categoryOf = (total: number) =>
    vi.mocked(expandFanOutPage).mockImplementation(async (_client, _source, after) => {
      const start = Number(after ?? 0) * 50;
      const ids = Array.from({ length: Math.min(50, total - start) }, (_, i) => `p${start + i}`);
      const hasNext = start + 50 < total;

      return {
        entities: ids.map((id) => ({ type: "PRODUCT", id })),
        next: hasNext ? String(Number(after ?? 0) + 1) : undefined,
      };
    });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(syncEntities).mockResolvedValue(undefined);
  });

  it("marks every product of the fan-out dirty and syncs them in the same run", async () => {
    const repository = createRepository([], [], [categoryFanOut()]);

    categoryOf(50);
    await run(repository);

    expect(new Set(syncedIds(repository)).size).toBe(50);
    expect(repository.fanOuts.size).toBe(0);
  });

  it("spreads a large fan-out over runs, continuing from the saved cursor", async () => {
    const repository = createRepository([], [], [categoryFanOut()]);

    categoryOf(20_000);
    await run(repository);

    expect(vi.mocked(expandFanOutPage)).toHaveBeenCalledTimes(MAX_FAN_OUT_PAGES_PER_RUN);
    expect(repository.fanOuts.get("FANOUT#CATEGORY#shirts")?.cursor).toBe(
      String(MAX_FAN_OUT_PAGES_PER_RUN),
    );
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: false }),
    );

    vi.mocked(expandFanOutPage).mockClear();
    await run(repository);

    expect(vi.mocked(expandFanOutPage).mock.calls[0][2]).toBe(String(MAX_FAN_OUT_PAGES_PER_RUN));
  });

  it("syncs a product that was already dirty once", async () => {
    const repository = createRepository([row("p0")], [], [categoryFanOut()]);

    categoryOf(1);
    await run(repository);

    expect(syncedIds(repository)).toStrictEqual(["p0"]);
  });

  it("keeps a fan-out restarted by a new event for the next run", async () => {
    const repository = createRepository([], [], [categoryFanOut()]);

    categoryOf(200);
    repository.saveFanOutCursor.mockImplementationOnce(async () => false);
    await run(repository);

    expect(repository.fanOuts.has("FANOUT#CATEGORY#shirts")).toBe(true);
    expect(vi.mocked(expandFanOutPage)).toHaveBeenCalledOnce();
  });

  it("drops a fan-out Saleor rejects, and keeps one when Saleor is unreachable", async () => {
    const rejected = createRepository([], [], [categoryFanOut()]);

    vi.mocked(expandFanOutPage).mockRejectedValue(new SaleorGraphQLError("bad query"));
    await run(rejected);
    expect(rejected.fanOuts.size).toBe(0);

    const unreachable = createRepository([], [], [categoryFanOut()]);

    vi.mocked(expandFanOutPage).mockRejectedValue(new SaleorQueryError("network"));
    await run(unreachable);
    expect(unreachable.fanOuts.size).toBe(1);
    expect(unreachable.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ failed: true }),
    );
  });
});

const bulkSync = (overrides: Partial<BulkSync> = {}): BulkSync => ({
  type: "PRODUCT",
  runId: 1_700_000_000_000,
  failCount: 0,
  ...overrides,
});

const product = (id: string): DirtyEntity => ({ type: "PRODUCT", id });

describe("syncTenant bulk sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(syncEntities).mockResolvedValue(undefined);
  });

  it("Leaves dirty rows alone while a bulk sync is active", async () => {
    const repository = createRepository([row("a")], [bulkSync()]);

    vi.mocked(listBulkSyncPage).mockResolvedValue({ entities: [product("p1")], next: "c1" });
    // Budget runs out after the first page
    let calls = 0;

    await syncTenant({
      claim,
      apl,
      repository: repository as unknown as SyncQueueRepository,
      now: () => new Date(NOW.getTime() + (calls++ > 2 ? 10 * 60_000 : 0)),
    });

    expect(repository.listDirtyRows).not.toHaveBeenCalledWith(
      expect.objectContaining({ limit: 50 }),
    );
    expect(repository.deleteRowIfUnchanged).not.toHaveBeenCalled();
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: false }),
    );
  });

  it("Saves the cursor and the channels after each page, then continues from the cursor", async () => {
    const repository = createRepository([], [bulkSync({ cursor: "c0" })]);

    vi.mocked(listBulkSyncPage)
      .mockResolvedValueOnce({ entities: [product("p1")], next: "c1" })
      .mockResolvedValueOnce({ entities: [product("p2")] });

    await run(repository);

    expect(vi.mocked(listBulkSyncPage).mock.calls.map(([, , after]) => after)).toStrictEqual([
      "c0",
      "c1",
    ]);
    expect(repository.saveBulkSyncProgress).toHaveBeenCalledExactlyOnceWith({
      tenant: claim,
      bulkSync: expect.objectContaining({ cursor: "c1", channels: currentChannels }),
      now: NOW,
    });
  });

  it("Counts written entities across runs and keeps the total as the sync's result", async () => {
    const repository = createRepository([], [bulkSync({ cursor: "c0", synced: 5 })]);

    vi.mocked(listBulkSyncPage)
      .mockResolvedValueOnce({ entities: [product("p1"), product("p2")], next: "c1" })
      .mockResolvedValueOnce({ entities: [product("p3")] });

    await run(repository);

    expect(repository.saveBulkSyncProgress).toHaveBeenCalledWith(
      expect.objectContaining({ bulkSync: expect.objectContaining({ synced: 7 }) }),
    );
    expect(repository.saveBulkSyncResult).toHaveBeenCalledExactlyOnceWith({
      tenant: claim,
      result: { type: "PRODUCT", outcome: "finished", finishedAt: NOW.toISOString(), synced: 8 },
    });
  });

  it("Writes with the channels fixed when the sync started", async () => {
    const startedWith = [{ slug: "removed-since", currencyCode: "EUR" }];
    const repository = createRepository([], [bulkSync({ cursor: "c0", channels: startedWith })]);

    vi.mocked(listBulkSyncPage).mockResolvedValue({ entities: [product("p1")] });

    await run(repository);

    expect(vi.mocked(syncEntities).mock.calls[0][0]).toMatchObject({
      channels: startedWith,
      bulkSyncRunId: 1_700_000_000_000,
    });
  });

  it("Sweeps records the sync didn't write after the last page, then ends the sync", async () => {
    const repository = createRepository([row("a")], [bulkSync()]);

    vi.mocked(listBulkSyncPage).mockResolvedValue({ entities: [product("p1")] });

    await run(repository);

    expect(deleteNotWrittenInRun).toHaveBeenCalledExactlyOnceWith("PRODUCT");
    expect(repository.deleteBulkSync).toHaveBeenCalledOnce();
    expect(problemReporter.clearBulkSyncFailed).toHaveBeenCalledWith("PRODUCT");
    // The dirty row waits for the next run
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: false }),
    );
  });

  it("Skips an entity it can't write without failing the sync", async () => {
    const repository = createRepository([], [bulkSync()]);

    vi.mocked(listBulkSyncPage).mockResolvedValue({
      entities: [product("p1"), product("p2")],
    });
    failFor("p1", new SaleorGraphQLError("Saleor rejected the query"));

    await run(repository);

    expect(deleteNotWrittenInRun).toHaveBeenCalledOnce();
    expect(repository.recordBulkSyncFailure).not.toHaveBeenCalled();
  });

  it("Counts a transient failure and keeps the sync for the next run", async () => {
    const repository = createRepository([], [bulkSync({ cursor: "c3" })]);

    vi.mocked(listBulkSyncPage).mockRejectedValue(new SaleorQueryError("fetch failed"));

    await run(repository);

    expect(repository.recordBulkSyncFailure).toHaveBeenCalledOnce();
    expect(repository.deleteBulkSync).not.toHaveBeenCalled();
    expect(deleteNotWrittenInRun).not.toHaveBeenCalled();
    expect(repository.releaseTenant).toHaveBeenCalledWith(
      expect.objectContaining({ hasWorkLeft: true, failed: true }),
    );
  });

  it("Gives up after too many failures, without sweeping, and tells the merchant", async () => {
    const repository = createRepository([], [bulkSync({ cursor: "c3" })]);

    repository.recordBulkSyncFailure.mockResolvedValue(MAX_BULK_SYNC_FAILURES);
    vi.mocked(listBulkSyncPage).mockRejectedValue(new SaleorQueryError("fetch failed"));

    await run(repository);

    expect(repository.deleteBulkSync).toHaveBeenCalledOnce();
    expect(deleteNotWrittenInRun).not.toHaveBeenCalled();
    expect(problemReporter.reportBulkSyncFailed).toHaveBeenCalledWith("PRODUCT");
    expect(repository.saveBulkSyncResult).toHaveBeenCalledWith(
      expect.objectContaining({ result: expect.objectContaining({ outcome: "failed" }) }),
    );
  });

  it("Gives up at once on invalid credentials", async () => {
    const repository = createRepository([], [bulkSync()]);

    vi.mocked(listBulkSyncPage).mockResolvedValue({ entities: [product("p1")] });
    failFor("p1", new AlgoliaInvalidAppIdError("Algolia Application ID does not exist"));

    await run(repository);

    expect(repository.recordBulkSyncFailure).not.toHaveBeenCalled();
    expect(repository.deleteBulkSync).toHaveBeenCalledOnce();
    expect(problemReporter.reportInvalidAppIdAndDisableWebhooks).toHaveBeenCalledWith("app-1");
    expect(problemReporter.reportBulkSyncFailed).not.toHaveBeenCalled();
  });

  it.each([
    ["Saleor rejects the query (app disabled or uninstalled)", new SaleorGraphQLError("denied")],
    ["Saleor is unreachable", new SaleorQueryError("fetch failed")],
  ])("Logs a warning, not an error, when %s while giving up", async (_case, error) => {
    const repository = createRepository([], [bulkSync({ cursor: "c3" })]);

    repository.recordBulkSyncFailure.mockResolvedValue(MAX_BULK_SYNC_FAILURES);
    vi.mocked(listBulkSyncPage).mockRejectedValue(error);

    await run(repository);

    expect(logger.warn).toHaveBeenCalledWith(
      "Bulk sync failed too many times, giving up",
      expect.anything(),
    );
    expect(logger.error).not.toHaveBeenCalled();
  });

  it("Logs an error when giving up for a reason that isn't Saleor or Algolia", async () => {
    const repository = createRepository([], [bulkSync({ cursor: "c3" })]);

    repository.recordBulkSyncFailure.mockResolvedValue(MAX_BULK_SYNC_FAILURES);
    vi.mocked(listBulkSyncPage).mockRejectedValue(new Error("DynamoDB unavailable"));

    await run(repository);

    expect(logger.error).toHaveBeenCalledWith(
      "Bulk sync failed too many times, giving up",
      expect.anything(),
    );
  });

  it("Stops when the sync was dropped or requested again meanwhile", async () => {
    const repository = createRepository([], [bulkSync()]);

    repository.saveBulkSyncProgress.mockResolvedValue(false);
    vi.mocked(listBulkSyncPage).mockResolvedValue({ entities: [product("p1")], next: "c1" });

    await run(repository);

    expect(listBulkSyncPage).toHaveBeenCalledOnce();
    expect(deleteNotWrittenInRun).not.toHaveBeenCalled();
  });

  it("Ends a page sync without sweeping when no page types are selected", async () => {
    const { createSyncContext } = await import("./sync-context");

    vi.mocked(createSyncContext).mockResolvedValueOnce({
      deletions: { records: 0, products: 0 },
      channels: currentChannels,
      settings: { pageTypesFilter: { pageTypeIds: [] } },
    } as never);

    const repository = createRepository([], [bulkSync({ type: "PAGE" })]);

    await run(repository);

    expect(listBulkSyncPage).not.toHaveBeenCalled();
    expect(deleteNotWrittenInRun).not.toHaveBeenCalled();
    expect(repository.deleteBulkSync).toHaveBeenCalledOnce();
    expect(repository.saveBulkSyncResult).not.toHaveBeenCalled();
  });
});

describe("syncTenant span", () => {
  const exporter = new InMemorySpanExporter();
  const provider = new BasicTracerProvider();

  provider.addSpanProcessor(new SimpleSpanProcessor(exporter));

  beforeAll(() => {
    trace.setGlobalTracerProvider(provider);
  });

  afterAll(() => {
    trace.disable();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    exporter.reset();
  });

  it("Records one span per run with its outcome", async () => {
    vi.mocked(syncEntities).mockResolvedValue(undefined);

    await run(createRepository([row("a"), row("b")]));

    const [span] = exporter.getFinishedSpans();

    expect(span.name).toBe("Sync tenant");
    expect(span.attributes).toMatchObject({
      saleorApiUrl: tenant.saleorApiUrl,
      "search.sync.outcome": "synced",
      "search.sync.synced": 2,
      "search.sync.has_work_left": false,
    });
    expect(span.status.code).not.toBe(SpanStatusCode.ERROR);
  });

  it("Marks the span as failed when the run backs off", async () => {
    failFor("a", new AlgoliaUnavailableError("Algolia is unreachable"));

    await run(createRepository([row("a")]));

    const [span] = exporter.getFinishedSpans();

    expect(span.attributes).toMatchObject({ "search.sync.outcome": "failed" });
    expect(span.status.code).toBe(SpanStatusCode.ERROR);
  });
});
