import { randomUUID } from "node:crypto";

import { DynamoDBDocumentClient, GetCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { describe, expect, it } from "vitest";

import {
  createIntegrationDynamoClient,
  INTEGRATION_TABLE_NAME,
} from "../../__tests__/integration/global-setup";
import { DynamoMainTable } from "../dynamodb/dynamo-main-table";
import {
  SYNC_QUEUE_GSI1PK,
  SYNC_QUEUE_MARKER_SK,
  SyncQueueRepository,
  SyncQueueWriteError,
} from "./sync-queue-repository";

const documentClient = DynamoDBDocumentClient.from(createIntegrationDynamoClient());
const repository = new SyncQueueRepository(
  DynamoMainTable.create({ documentClient, tableName: INTEGRATION_TABLE_NAME }),
);

const SEVEN_DAYS_SECONDS = 7 * 24 * 60 * 60;

const createTenant = () => ({
  saleorApiUrl: `https://${randomUUID()}.saleor.cloud/graphql/`,
  appId: "app-id",
});

const getItem = async (PK: string, SK: string) =>
  (
    await documentClient.send(
      new GetCommand({ TableName: INTEGRATION_TABLE_NAME, Key: { PK, SK } }),
    )
  ).Item;

const pkOf = (tenant: ReturnType<typeof createTenant>) =>
  DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant);

describe("SyncQueueRepository.markDirty", () => {
  it("creates the dirty row and puts the tenant marker in the queue index", async () => {
    const tenant = createTenant();
    const now = new Date("2026-11-17T10:00:00.000Z");

    const result = await repository.markDirty({
      ...tenant,
      entity: { type: "PRODUCT", id: "product-1" },
      now,
    });

    expect(result.isOk()).toBe(true);
    expect(await getItem(pkOf(tenant), "DIRTY#PRODUCT#product-1")).toStrictEqual({
      PK: pkOf(tenant),
      SK: "DIRTY#PRODUCT#product-1",
      version: 1,
      firstDirtyAt: "2026-11-17T10:00:00.000Z",
      expiresAt: now.getTime() / 1000 + SEVEN_DAYS_SECONDS,
    });
    expect(await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK)).toStrictEqual({
      PK: pkOf(tenant),
      SK: SYNC_QUEUE_MARKER_SK,
      GSI1PK: SYNC_QUEUE_GSI1PK,
      GSI1SK: "2026-11-17T10:00:00.000Z",
      markerVersion: 1,
      expiresAt: now.getTime() / 1000 + SEVEN_DAYS_SECONDS,
    });
  });

  it("collapses repeated events into one row, keeping the first dirty time and queue position", async () => {
    const tenant = createTenant();
    const first = new Date("2026-11-17T10:00:00.000Z");
    const second = new Date("2026-11-17T10:05:00.000Z");

    await repository.markDirty({ ...tenant, entity: { type: "PRODUCT", id: "p" }, now: first });
    await repository.markDirty({ ...tenant, entity: { type: "PRODUCT", id: "p" }, now: second });

    const row = await getItem(pkOf(tenant), "DIRTY#PRODUCT#p");
    const marker = await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK);

    expect(row?.version).toBe(2);
    expect(row?.firstDirtyAt).toBe(first.toISOString());
    expect(row?.expiresAt).toBe(second.getTime() / 1000 + SEVEN_DAYS_SECONDS);
    expect(marker?.markerVersion).toBe(2);
    expect(marker?.GSI1SK).toBe(first.toISOString());
  });

  it("accumulates deleted variant IDs across events", async () => {
    const tenant = createTenant();

    await repository.markDirty({
      ...tenant,
      entity: { type: "PRODUCT", id: "p", deletedVariantIds: ["v1", "v2"] },
    });
    await repository.markDirty({ ...tenant, entity: { type: "PRODUCT", id: "p" } });
    await repository.markDirty({
      ...tenant,
      entity: { type: "PRODUCT", id: "p", deletedVariantIds: ["v2", "v3"] },
    });

    const row = await getItem(pkOf(tenant), "DIRTY#PRODUCT#p");

    expect(row?.deletedVariantIds).toStrictEqual(new Set(["v1", "v2", "v3"]));
  });

  it("counts every concurrent event, so a mid-run change is never mistaken for an already processed one", async () => {
    const tenant = createTenant();

    await Promise.all(
      Array.from({ length: 20 }, () =>
        repository.markDirty({ ...tenant, entity: { type: "PRODUCT", id: "p" } }),
      ),
    );

    expect((await getItem(pkOf(tenant), "DIRTY#PRODUCT#p"))?.version).toBe(20);
    expect((await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK))?.markerVersion).toBe(20);
  });

  it("keeps products, categories and pages, and separate installations, in separate rows", async () => {
    const tenant = createTenant();
    const otherInstallation = { ...tenant, appId: "other-app-id" };

    await repository.markDirty({ ...tenant, entity: { type: "PRODUCT", id: "x" } });
    await repository.markDirty({ ...tenant, entity: { type: "CATEGORY", id: "x" } });
    await repository.markDirty({ ...tenant, entity: { type: "PAGE", id: "x" } });
    await repository.markDirty({ ...otherInstallation, entity: { type: "PRODUCT", id: "x" } });

    const rows = await documentClient.send(
      new QueryCommand({
        TableName: INTEGRATION_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :dirty)",
        ExpressionAttributeValues: { ":pk": pkOf(tenant), ":dirty": "DIRTY#" },
      }),
    );

    expect(rows.Items?.map((item) => item.SK).sort()).toStrictEqual([
      "DIRTY#CATEGORY#x",
      "DIRTY#PAGE#x",
      "DIRTY#PRODUCT#x",
    ]);
    expect((await getItem(pkOf(otherInstallation), "DIRTY#PRODUCT#x"))?.version).toBe(1);
  });

  it("makes the tenant visible to the due-tenants query on GSI1", async () => {
    const tenant = createTenant();

    await repository.markDirty({
      ...tenant,
      entity: { type: "PRODUCT", id: "p" },
      now: new Date("2020-01-01T00:00:00.000Z"),
    });

    const due = await documentClient.send(
      new QueryCommand({
        TableName: INTEGRATION_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND GSI1SK <= :now",
        ExpressionAttributeValues: { ":pk": SYNC_QUEUE_GSI1PK, ":now": new Date().toISOString() },
      }),
    );

    expect(due.Items?.map((item) => item.PK)).toContain(pkOf(tenant));
  });

  it("returns an error instead of throwing when DynamoDB rejects the write", async () => {
    const brokenRepository = new SyncQueueRepository(
      DynamoMainTable.create({ documentClient, tableName: "table-that-does-not-exist" }),
    );

    const result = await brokenRepository.markDirty({
      ...createTenant(),
      entity: { type: "PRODUCT", id: "p" },
    });

    expect(result._unsafeUnwrapErr()).toBeInstanceOf(SyncQueueWriteError);
  });
});

describe("SyncQueueRepository worker operations", () => {
  const LEASE_MS = 60_000;

  const markDirtyAt = (tenant: ReturnType<typeof createTenant>, id: string, now: Date) =>
    repository.markDirty({ ...tenant, entity: { type: "PRODUCT", id }, now });

  it("lets only one of two concurrent ticks claim a tenant", async () => {
    const tenant = createTenant();
    const now = new Date("2026-11-17T10:00:00.000Z");

    await markDirtyAt(tenant, "p", now);

    const claims = await Promise.all([
      repository.claimTenant({ tenant, now, leaseMs: LEASE_MS }),
      repository.claimTenant({ tenant, now, leaseMs: LEASE_MS }),
    ]);

    expect(claims.filter(Boolean)).toHaveLength(1);
  });

  it("hides a claimed tenant from due tenants until its lease expires", async () => {
    const tenant = createTenant();
    const now = new Date("2026-11-17T10:00:00.000Z");

    await markDirtyAt(tenant, "p", now);
    await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS });

    const pkOfDue = async (at: Date) =>
      (await repository.findDueTenants({ now: at, limit: 1000 })).map(pkOf);

    expect(await pkOfDue(new Date(now.getTime() + LEASE_MS - 1))).not.toContain(pkOf(tenant));
    expect(await pkOfDue(new Date(now.getTime() + LEASE_MS + 1))).toContain(pkOf(tenant));
    expect(
      await repository.claimTenant({
        tenant,
        now: new Date(now.getTime() + LEASE_MS + 1),
        leaseMs: LEASE_MS,
      }),
    ).not.toBeNull();
  });

  it("deletes a processed row, but keeps it when a webhook changed it in the meantime", async () => {
    const tenant = createTenant();

    await markDirtyAt(tenant, "unchanged", new Date());
    await markDirtyAt(tenant, "changed", new Date());

    const { rows } = await repository.listDirtyRows({ tenant, limit: 10 });

    await markDirtyAt(tenant, "changed", new Date());
    await Promise.all(rows.map((row) => repository.deleteRowIfUnchanged(row)));

    const left = await repository.listDirtyRows({ tenant, limit: 10 });

    expect(left.rows.map((row) => row.entity.id)).toStrictEqual(["changed"]);
    expect(left.rows[0].version).toBe(2);
  });

  it("reads back the entity and deleted variant IDs from a row", async () => {
    const tenant = createTenant();

    await repository.markDirty({
      ...tenant,
      entity: { type: "PRODUCT", id: "UHJvZHVjdDox", deletedVariantIds: ["v1"] },
    });
    await repository.markDirty({ ...tenant, entity: { type: "PAGE", id: "UGFnZTox" } });

    const { rows } = await repository.listDirtyRows({ tenant, limit: 10 });

    expect(rows.map((row) => row.entity)).toStrictEqual([
      { type: "PAGE", id: "UGFnZTox" },
      { type: "PRODUCT", id: "UHJvZHVjdDox", deletedVariantIds: ["v1"] },
    ]);
  });

  it("takes an emptied tenant off the queue", async () => {
    const tenant = createTenant();
    const now = new Date("2026-11-17T10:00:00.000Z");

    await markDirtyAt(tenant, "p", now);
    const claim = await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS });

    await repository.releaseTenant({
      claim: claim!,
      hasWorkLeft: false,
      nextRunAt: now,
      failed: false,
    });

    const marker = await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK);

    expect(marker?.GSI1SK).toBeUndefined();
    expect(marker?.leaseUntil).toBeUndefined();
  });

  it("keeps the tenant due when a webhook arrived during the run, so its change is not lost", async () => {
    const tenant = createTenant();
    const now = new Date("2026-11-17T10:00:00.000Z");

    await markDirtyAt(tenant, "p", now);
    const claim = await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS });

    await markDirtyAt(tenant, "late", now);
    await repository.releaseTenant({
      claim: claim!,
      hasWorkLeft: false,
      nextRunAt: now,
      failed: false,
    });

    expect((await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK))?.GSI1SK).toBe(now.toISOString());
  });

  it("puts a tenant with work left behind tenants that waited longer", async () => {
    const busy = createTenant();
    const waiting = createTenant();
    const t0 = new Date("2000-01-01T00:00:00.000Z");
    const t1 = new Date("2000-01-01T00:01:00.000Z");
    const t2 = new Date("2000-01-01T00:02:00.000Z");

    await markDirtyAt(busy, "p", t0);
    await markDirtyAt(waiting, "p", t1);
    const claim = await repository.claimTenant({ tenant: busy, now: t1, leaseMs: LEASE_MS });

    await repository.releaseTenant({
      claim: claim!,
      hasWorkLeft: true,
      nextRunAt: t2,
      failed: false,
    });

    const order = (await repository.findDueTenants({ now: t2, limit: 1000 })).map(pkOf);

    expect(order.indexOf(pkOf(waiting))).toBeLessThan(order.indexOf(pkOf(busy)));
  });

  it("counts failures for backoff and clears them after a successful run", async () => {
    const tenant = createTenant();
    const now = new Date("2000-01-01T00:00:00.000Z");

    await markDirtyAt(tenant, "p", now);
    let claim = await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS });

    await repository.releaseTenant({
      claim: claim!,
      hasWorkLeft: true,
      nextRunAt: now,
      failed: true,
    });
    claim = await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS });

    expect(claim?.failCount).toBe(1);

    await repository.releaseTenant({
      claim: claim!,
      hasWorkLeft: true,
      nextRunAt: now,
      failed: false,
    });

    expect((await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS }))?.failCount).toBe(0);
  });

  it("ignores a release from a worker whose lease was taken over", async () => {
    const tenant = createTenant();
    const now = new Date("2000-01-01T00:00:00.000Z");
    const later = new Date(now.getTime() + LEASE_MS + 1);

    await markDirtyAt(tenant, "p", now);
    const stale = await repository.claimTenant({ tenant, now, leaseMs: LEASE_MS });
    const current = await repository.claimTenant({ tenant, now: later, leaseMs: LEASE_MS });

    await repository.releaseTenant({
      claim: stale!,
      hasWorkLeft: false,
      nextRunAt: now,
      failed: false,
    });

    expect((await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK))?.leaseUntil).toBe(
      current!.leaseUntil,
    );
  });

  it("deletes every row and the marker of a tenant", async () => {
    const tenant = createTenant();

    await Promise.all(
      Array.from({ length: 30 }, (_, i) => markDirtyAt(tenant, `p${i}`, new Date())),
    );
    await repository.deleteTenantQueue(tenant);

    expect((await repository.listDirtyRows({ tenant, limit: 100 })).rows).toHaveLength(0);
    expect(await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK)).toBeUndefined();
  });
});

describe("SyncQueueRepository bulk syncs", () => {
  const now = new Date("2026-11-18T10:00:00.000Z");

  it("queues a bulk sync once and puts the tenant in the queue", async () => {
    const tenant = createTenant();

    expect(await repository.requestBulkSync({ tenant, type: "PRODUCT", now })).toBe("requested");
    expect(await repository.requestBulkSync({ tenant, type: "PRODUCT", now })).toBe(
      "already-requested",
    );

    expect(await repository.listBulkSyncs(tenant)).toStrictEqual([
      {
        type: "PRODUCT",
        runId: now.getTime(),
        failCount: 0,
        cursor: undefined,
        channels: undefined,
        startedAt: undefined,
        synced: undefined,
      },
    ]);
    expect(await getItem(pkOf(tenant), SYNC_QUEUE_MARKER_SK)).toMatchObject({
      GSI1PK: SYNC_QUEUE_GSI1PK,
      GSI1SK: now.toISOString(),
    });
  });

  it("lists bulk syncs of different types oldest first", async () => {
    const tenant = createTenant();

    await repository.requestBulkSync({ tenant, type: "PAGE", now });
    await repository.requestBulkSync({
      tenant,
      type: "CATEGORY",
      now: new Date(now.getTime() + 1000),
    });

    expect((await repository.listBulkSyncs(tenant)).map((bulkSync) => bulkSync.type)).toStrictEqual(
      ["PAGE", "CATEGORY"],
    );
  });

  it("saves progress and resets the failure count", async () => {
    const tenant = createTenant();
    const channels = [{ slug: "default-channel", currencyCode: "USD" }];

    await repository.requestBulkSync({ tenant, type: "PRODUCT", now });

    const [bulkSync] = await repository.listBulkSyncs(tenant);

    expect(await repository.recordBulkSyncFailure({ tenant, bulkSync })).toBe(1);
    expect(
      await repository.saveBulkSyncProgress({
        tenant,
        bulkSync: { ...bulkSync, cursor: "cursor-1", channels },
        now,
      }),
    ).toBe(true);

    expect(await repository.listBulkSyncs(tenant)).toStrictEqual([
      { ...bulkSync, cursor: "cursor-1", channels, startedAt: now.toISOString(), failCount: 0 },
    ]);
  });

  it("refuses progress and deletes for a sync that was requested again", async () => {
    const tenant = createTenant();

    await repository.requestBulkSync({ tenant, type: "PRODUCT", now });

    const [old] = await repository.listBulkSyncs(tenant);

    await repository.deleteBulkSync({ tenant, bulkSync: old });
    await repository.requestBulkSync({ tenant, type: "PRODUCT", now: new Date(now.getTime() + 1) });

    expect(
      await repository.saveBulkSyncProgress({ tenant, bulkSync: { ...old, cursor: "c" }, now }),
    ).toBe(false);
    await repository.deleteBulkSync({ tenant, bulkSync: old });

    expect(await repository.listBulkSyncs(tenant)).toHaveLength(1);
  });

  it("restarts a running bulk sync from the first page, and the old run loses it", async () => {
    const tenant = createTenant();
    const later = new Date(now.getTime() + 1000);

    await repository.requestBulkSync({ tenant, type: "PRODUCT", now });

    const [old] = await repository.listBulkSyncs(tenant);

    await repository.saveBulkSyncProgress({ tenant, bulkSync: { ...old, cursor: "c" }, now });

    expect(
      await repository.requestBulkSync({ tenant, type: "PRODUCT", restart: true, now: later }),
    ).toBe("requested");
    expect(await repository.listBulkSyncs(tenant)).toStrictEqual([
      expect.objectContaining({ runId: later.getTime(), cursor: undefined }),
    ]);
    expect(
      await repository.saveBulkSyncProgress({ tenant, bulkSync: { ...old, cursor: "d" }, now }),
    ).toBe(false);
  });

  it("deletes bulk syncs with the rest of the tenant's queue", async () => {
    const tenant = createTenant();

    await repository.requestBulkSync({ tenant, type: "PRODUCT", now });
    await repository.requestBulkSync({ tenant, type: "PAGE", now });
    await repository.deleteTenantQueue(tenant);

    expect(await repository.listBulkSyncs(tenant)).toHaveLength(0);
  });
});

describe("SyncQueueRepository sync status", () => {
  const now = new Date("2026-11-19T10:00:00.000Z");

  it("keeps the written count with the bulk sync's progress", async () => {
    const tenant = createTenant();

    await repository.requestBulkSync({ tenant, type: "PRODUCT", now });
    const [bulkSync] = await repository.listBulkSyncs(tenant);

    await repository.saveBulkSyncProgress({
      tenant,
      bulkSync: { ...bulkSync, cursor: "c1", synced: 100 },
      now,
    });

    expect((await repository.listBulkSyncs(tenant))[0].synced).toBe(100);
  });

  it("replaces the last result of a type and keeps the other types", async () => {
    const tenant = createTenant();
    const result = (type: "PRODUCT" | "PAGE", synced: number) => ({
      type,
      outcome: "finished" as const,
      finishedAt: now.toISOString(),
      synced,
    });

    await repository.saveBulkSyncResult({ tenant, result: result("PRODUCT", 1) });
    await repository.saveBulkSyncResult({ tenant, result: result("PRODUCT", 2) });
    await repository.saveBulkSyncResult({ tenant, result: result("PAGE", 3) });

    expect(await repository.listBulkSyncResults(tenant)).toStrictEqual([
      result("PAGE", 3),
      result("PRODUCT", 2),
    ]);
    // Results share the partition with queued syncs but are not mistaken for them
    expect(await repository.listBulkSyncs(tenant)).toHaveLength(0);
  });

  it("counts waiting changes up to the cap", async () => {
    const tenant = createTenant();

    for (const id of ["1", "2", "3"]) {
      await repository.markDirty({ ...tenant, entity: { type: "CATEGORY", id }, now });
    }

    expect(await repository.countDirtyRows(tenant, 10)).toStrictEqual({ count: 3, more: false });
    expect(await repository.countDirtyRows(tenant, 2)).toStrictEqual({ count: 2, more: true });
  });

  it("records the last live update, and drops status records with the tenant", async () => {
    const tenant = createTenant();

    expect(await repository.getLastLiveUpdate(tenant)).toBeUndefined();
    await repository.recordLiveUpdate({ tenant, at: now });
    await repository.saveBulkSyncResult({
      tenant,
      result: { type: "CATEGORY", outcome: "failed", finishedAt: now.toISOString(), synced: 0 },
    });
    expect(await repository.getLastLiveUpdate(tenant)).toBe(now.toISOString());

    await repository.deleteTenantQueue(tenant);

    expect(await repository.getLastLiveUpdate(tenant)).toBeUndefined();
    expect(await repository.listBulkSyncResults(tenant)).toHaveLength(0);
  });
});
