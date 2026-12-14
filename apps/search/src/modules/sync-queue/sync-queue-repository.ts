import {
  BatchWriteCommand,
  DeleteCommand,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { BaseError } from "@saleor/errors";
import { err, ok, type Result } from "neverthrow";

import { DynamoMainTable } from "../dynamodb/dynamo-main-table";

export type DirtyEntity =
  | { type: "PRODUCT"; id: string; deletedVariantIds?: string[] }
  | { type: "CATEGORY"; id: string }
  | { type: "PAGE"; id: string };

export type BulkSyncType = DirtyEntity["type"];

/**
 * A change that affects entities the webhook doesn't name, like a category translation that
 * changes every product in it. The worker lists them from Saleor and marks them dirty.
 */
export type FanOutSource =
  /** Products in the category and its subcategories. */
  | { type: "CATEGORY"; id: string }
  /** Subcategories at any depth: their records carry the category's name in `ancestors`. */
  | { type: "CATEGORY_DESCENDANTS"; id: string }
  /** Products in the collection. */
  | { type: "COLLECTION"; id: string }
  /** The variant's product. */
  | { type: "VARIANT"; id: string }
  /** Products of product types, or pages of page types, that use the attribute. */
  | { type: "ATTRIBUTE"; id: string }
  /** Products or pages with this value of the attribute. */
  | { type: "ATTRIBUTE_VALUE"; id: string; attributeId: string };

export type FanOutRow = {
  source: FanOutSource;
  /** Saleor cursor of the next page; absent before the first page. */
  cursor?: string;
  version: number;
  key: { PK: string; SK: string };
};

const FAN_OUT_PREFIX = "FANOUT#";
const FAN_OUT_TYPES = [
  "CATEGORY",
  "CATEGORY_DESCENDANTS",
  "COLLECTION",
  "VARIANT",
  "ATTRIBUTE",
  "ATTRIBUTE_VALUE",
];

const getFanOutSortKey = (source: FanOutSource) => `${FAN_OUT_PREFIX}${source.type}#${source.id}`;

const parseFanOutRow = (item: Record<string, unknown>): FanOutRow | null => {
  const [, type, ...idParts] = String(item.SK).split("#");
  const id = idParts.join("#");

  if (!FAN_OUT_TYPES.includes(type)) {
    return null;
  }

  const source = (
    type === "ATTRIBUTE_VALUE" ? { type, id, attributeId: String(item.attributeId) } : { type, id }
  ) as FanOutSource;

  return {
    source,
    cursor: item.cursor as string | undefined,
    version: Number(item.version),
    key: { PK: String(item.PK), SK: String(item.SK) },
  };
};

export const BULK_SYNC_TYPES = ["PRODUCT", "CATEGORY", "PAGE"] as const satisfies BulkSyncType[];

/**
 * A full sync of one entity type, requested by the merchant. While one exists, the tenant's runs
 * work on it instead of dirty rows. See docs/architecture.md, "Bulk sync".
 */
export type BulkSync = {
  type: BulkSyncType;
  /** Stamped on every record the sync writes; the final sweep deletes records without it. */
  runId: number;
  /** Saleor cursor of the next page. Absent until the first page is synced. */
  cursor?: string;
  /** Product channels, fixed at the first page so every page and the sweep use the same ones. */
  channels?: Array<{ slug: string; currencyCode: string }>;
  startedAt?: string;
  /** Consecutive failed runs; a synced page resets it. */
  failCount: number;
  /** Entities written so far. Absent on syncs saved before it was counted. */
  synced?: number;
};

/** How the last bulk sync of a type ended. Kept after the sync itself is deleted. */
export type BulkSyncResult = {
  type: BulkSyncType;
  outcome: "finished" | "failed";
  finishedAt: string;
  /** Entities written by the sync. */
  synced: number;
};

export const SyncQueueWriteError = BaseError.subclass("SyncQueueWriteError", {
  props: { _brand: "SyncQueueWriteError" as const },
});

type Tenant = { saleorApiUrl: string; appId: string };

/** What a claim hands to the worker: proof of ownership and the marker state it started from. */
export type TenantClaim = Tenant & { leaseUntil: string; markerVersion: number; failCount: number };

export type DirtyRow = {
  entity: DirtyEntity;
  version: number;
  attempts: number;
  firstDirtyAt: string;
  /** Opaque cursor for continuing the listing after this row. */
  key: { PK: string; SK: string };
};

export const SYNC_QUEUE_GSI1PK = "SEARCH_QUEUE";
export const SYNC_QUEUE_MARKER_SK = "QUEUE";
const SYNC_QUEUE_GSI1_NAME = "GSI1";

const ROW_TTL_SECONDS = 7 * 24 * 60 * 60;

const getBulkSyncSortKey = (type: BulkSyncType) => `BULK#${type}`;
const BULK_SYNC_RESULT_PREFIX = "LAST_BULK#";
const getBulkSyncResultSortKey = (type: BulkSyncType) => `${BULK_SYNC_RESULT_PREFIX}${type}`;
/** Time of the last incremental run that sent changes to Algolia. */
const LIVE_UPDATE_SK = "LAST_UPDATE";

const getDirtyRowSortKey = (entity: DirtyEntity) => `DIRTY#${entity.type}#${entity.id}`;

const parseDirtyRow = (item: Record<string, unknown>): DirtyRow | null => {
  const [, type, ...idParts] = String(item.SK).split("#");
  const id = idParts.join("#");
  const deletedVariantIds = item.deletedVariantIds as Set<string> | undefined;

  const entity: DirtyEntity | null =
    type === "PRODUCT"
      ? { type, id, deletedVariantIds: deletedVariantIds ? [...deletedVariantIds] : [] }
      : type === "CATEGORY" || type === "PAGE"
      ? { type, id }
      : null;

  if (!entity) {
    return null;
  }

  return {
    entity,
    version: Number(item.version),
    attempts: Number(item.attempts ?? 0),
    firstDirtyAt: String(item.firstDirtyAt),
    key: { PK: String(item.PK), SK: String(item.SK) },
  };
};

const parseBulkSync = (item: Record<string, unknown>): BulkSync => ({
  type: String(item.SK).slice("BULK#".length) as BulkSyncType,
  runId: Number(item.runId),
  cursor: item.cursor as string | undefined,
  channels: item.channels as BulkSync["channels"],
  startedAt: item.startedAt as string | undefined,
  failCount: Number(item.failCount ?? 0),
  synced: item.synced === undefined ? undefined : Number(item.synced),
});

const parseBulkSyncResult = (item: Record<string, unknown>): BulkSyncResult => ({
  type: String(item.SK).slice(BULK_SYNC_RESULT_PREFIX.length) as BulkSyncType,
  outcome: item.outcome === "failed" ? "failed" : "finished",
  finishedAt: String(item.finishedAt),
  synced: Number(item.synced ?? 0),
});

const tenantFromPK = (PK: string): Tenant => {
  const separator = PK.lastIndexOf("#");

  return { saleorApiUrl: PK.slice(0, separator), appId: PK.slice(separator + 1) };
};

const isConditionalCheckFailed = (error: unknown) =>
  error instanceof Error && error.name === "ConditionalCheckFailedException";

export class SyncQueueRepository {
  constructor(private table: DynamoMainTable) {}

  /**
   * Repeated events for one entity collapse into one row: `version` counts them, the set
   * accumulates deleted variant IDs. See docs/architecture.md, sections 3 and 4.
   */
  async markDirty({
    saleorApiUrl,
    appId,
    entity,
    now = new Date(),
  }: {
    saleorApiUrl: string;
    appId: string;
    entity: DirtyEntity;
    now?: Date;
  }): Promise<Result<void, InstanceType<typeof SyncQueueWriteError>>> {
    return this.markManyDirty({ saleorApiUrl, appId, entities: [entity], now });
  }

  /** `markDirty` for several entities, with one marker bump. Used by fan-outs. */
  async markManyDirty({
    saleorApiUrl,
    appId,
    entities,
    now = new Date(),
  }: {
    saleorApiUrl: string;
    appId: string;
    entities: DirtyEntity[];
    now?: Date;
  }): Promise<Result<void, InstanceType<typeof SyncQueueWriteError>>> {
    const PK = DynamoMainTable.getPrimaryKeyScopedToInstallation({ saleorApiUrl, appId });
    const nowIso = now.toISOString();
    const expiresAt = Math.floor(now.getTime() / 1000) + ROW_TTL_SECONDS;
    const client = this.client;
    const TableName = this.tableName;

    try {
      /*
       * The dirty row must exist before the marker is bumped. In the other order, a worker could
       * claim the tenant between the two writes, find no rows, see an unchanged markerVersion and
       * take the tenant off the queue, leaving this row unprocessed.
       */
      await Promise.all(
        entities.map((entity) => {
          const deletedVariantIds = entity.type === "PRODUCT" ? entity.deletedVariantIds ?? [] : [];

          return client.send(
            new UpdateCommand({
              TableName,
              Key: { PK, SK: getDirtyRowSortKey(entity) },
              UpdateExpression: `SET firstDirtyAt = if_not_exists(firstDirtyAt, :now), expiresAt = :expiresAt ADD version :one${
                deletedVariantIds.length > 0 ? ", deletedVariantIds :deletedVariantIds" : ""
              }`,
              ExpressionAttributeValues: {
                ":now": nowIso,
                ":expiresAt": expiresAt,
                ":one": 1,
                ...(deletedVariantIds.length > 0 && {
                  ":deletedVariantIds": new Set(deletedVariantIds),
                }),
              },
            }),
          );
        }),
      );

      if (entities.length > 0) await this.bumpMarker(PK, now);

      return ok(undefined);
    } catch (error) {
      return err(new SyncQueueWriteError("Failed to mark entity dirty", { cause: error }));
    }
  }

  /**
   * Records that every entity reached from `source` must be marked dirty; the worker expands the
   * row page by page. A repeated event restarts the expansion from the first page: entities of
   * pages already expanded may have synced before the new change.
   */
  async markFanOut({
    saleorApiUrl,
    appId,
    source,
    now = new Date(),
  }: {
    saleorApiUrl: string;
    appId: string;
    source: FanOutSource;
    now?: Date;
  }): Promise<Result<void, InstanceType<typeof SyncQueueWriteError>>> {
    const PK = DynamoMainTable.getPrimaryKeyScopedToInstallation({ saleorApiUrl, appId });

    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { PK, SK: getFanOutSortKey(source) },
          UpdateExpression: `SET expiresAt = :expiresAt${
            source.type === "ATTRIBUTE_VALUE" ? ", attributeId = :attributeId" : ""
          } REMOVE #cursor ADD version :one`,
          ExpressionAttributeNames: { "#cursor": "cursor" },
          ExpressionAttributeValues: {
            ":expiresAt": Math.floor(now.getTime() / 1000) + ROW_TTL_SECONDS,
            ":one": 1,
            ...(source.type === "ATTRIBUTE_VALUE" && { ":attributeId": source.attributeId }),
          },
        }),
      );

      await this.bumpMarker(PK, now);

      return ok(undefined);
    } catch (error) {
      return err(new SyncQueueWriteError("Failed to record the fan-out", { cause: error }));
    }
  }

  async listFanOuts(tenant: Tenant, limit: number): Promise<FanOutRow[]> {
    const response = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :prefix)",
        ExpressionAttributeValues: {
          ":pk": DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          ":prefix": FAN_OUT_PREFIX,
        },
        Limit: limit,
      }),
    );

    return (response.Items ?? []).flatMap((item) => parseFanOutRow(item) ?? []);
  }

  /**
   * Saves how far the expansion got. Returns false when the row changed since it was read (a new
   * event restarted it) or is gone, so the caller stops expanding it.
   */
  async saveFanOutCursor(row: FanOutRow, cursor: string): Promise<boolean> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: row.key,
          UpdateExpression: "SET #cursor = :cursor",
          ConditionExpression: "version = :version",
          ExpressionAttributeNames: { "#cursor": "cursor" },
          ExpressionAttributeValues: { ":cursor": cursor, ":version": row.version },
        }),
      );

      return true;
    } catch (error) {
      if (isConditionalCheckFailed(error)) return false;
      throw error;
    }
  }

  /** Keeps a row restarted by a new event since it was read: the next run expands it again. */
  async deleteFanOutIfUnchanged(row: FanOutRow): Promise<void> {
    try {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: row.key,
          ConditionExpression: "version = :version",
          ExpressionAttributeValues: { ":version": row.version },
        }),
      );
    } catch (error) {
      if (!isConditionalCheckFailed(error)) throw error;
    }
  }

  /** Puts the tenant in the queue (or keeps it there) and tells a running worker there's news. */
  private async bumpMarker(PK: string, now: Date) {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { PK, SK: SYNC_QUEUE_MARKER_SK },
        UpdateExpression:
          "SET GSI1PK = :gsi1pk, GSI1SK = if_not_exists(GSI1SK, :now), expiresAt = :expiresAt ADD markerVersion :one",
        ExpressionAttributeValues: {
          ":gsi1pk": SYNC_QUEUE_GSI1PK,
          ":now": now.toISOString(),
          ":expiresAt": Math.floor(now.getTime() / 1000) + ROW_TTL_SECONDS,
          ":one": 1,
        },
      }),
    );
  }

  /**
   * Queues a bulk sync. A second request while one of the same type is queued or running is a
   * no-op: the button is disabled then, and restarting would only lose progress.
   *
   * `restart` replaces a queued or running one instead, for when the pages it already synced are
   * incomplete (a language added since). The running one stops at its next progress save, which
   * checks `runId`.
   */
  async requestBulkSync({
    tenant,
    type,
    restart = false,
    now = new Date(),
  }: {
    tenant: Tenant;
    type: BulkSyncType;
    restart?: boolean;
    now?: Date;
  }): Promise<"requested" | "already-requested"> {
    const PK = DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant);

    try {
      await this.client.send(
        new PutCommand({
          TableName: this.tableName,
          Item: {
            PK,
            SK: getBulkSyncSortKey(type),
            runId: now.getTime(),
            failCount: 0,
            expiresAt: Math.floor(now.getTime() / 1000) + ROW_TTL_SECONDS,
          },
          ConditionExpression: restart ? undefined : "attribute_not_exists(PK)",
        }),
      );
    } catch (error) {
      if (!isConditionalCheckFailed(error)) {
        throw error;
      }

      return "already-requested";
    }

    // Same order as markDirty: the row exists before the marker announces it
    await this.bumpMarker(PK, now);

    return "requested";
  }

  /** Oldest request first: `runId` is the request time. */
  async listBulkSyncs(tenant: Tenant): Promise<BulkSync[]> {
    const response = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :bulk)",
        ExpressionAttributeValues: {
          ":pk": DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          ":bulk": "BULK#",
        },
      }),
    );

    return (response.Items ?? []).map(parseBulkSync).sort((a, b) => a.runId - b.runId);
  }

  /**
   * Records a synced page. Returns false when the sync is gone (the tenant was dropped) or was
   * requested again, so the caller stops instead of writing into a sync it doesn't own.
   */
  async saveBulkSyncProgress({
    tenant,
    bulkSync,
    now = new Date(),
  }: {
    tenant: Tenant;
    bulkSync: BulkSync & { cursor: string };
    now?: Date;
  }): Promise<boolean> {
    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: {
            PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
            SK: getBulkSyncSortKey(bulkSync.type),
          },
          UpdateExpression: `SET #cursor = :cursor, startedAt = if_not_exists(startedAt, :now), failCount = :zero, expiresAt = :expiresAt${
            bulkSync.channels ? ", channels = :channels" : ""
          }${bulkSync.synced === undefined ? "" : ", synced = :synced"}`,
          ConditionExpression: "runId = :runId",
          ExpressionAttributeNames: { "#cursor": "cursor" },
          ExpressionAttributeValues: {
            ":cursor": bulkSync.cursor,
            ":now": now.toISOString(),
            ":zero": 0,
            ":expiresAt": Math.floor(now.getTime() / 1000) + ROW_TTL_SECONDS,
            ":runId": bulkSync.runId,
            ...(bulkSync.channels && { ":channels": bulkSync.channels }),
            ...(bulkSync.synced !== undefined && { ":synced": bulkSync.synced }),
          },
        }),
      );

      return true;
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        return false;
      }

      throw error;
    }
  }

  /** Returns the number of consecutive failed runs, including this one. */
  async recordBulkSyncFailure({
    tenant,
    bulkSync,
  }: {
    tenant: Tenant;
    bulkSync: BulkSync;
  }): Promise<number> {
    try {
      const response = await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: {
            PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
            SK: getBulkSyncSortKey(bulkSync.type),
          },
          UpdateExpression: "ADD failCount :one",
          ConditionExpression: "runId = :runId",
          ExpressionAttributeValues: { ":one": 1, ":runId": bulkSync.runId },
          ReturnValues: "UPDATED_NEW",
        }),
      );

      return Number(response.Attributes?.failCount ?? 0);
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        return 0;
      }

      throw error;
    }
  }

  /** Ends a bulk sync, finished or given up. Leaves a newer request of the same type alone. */
  async deleteBulkSync({ tenant, bulkSync }: { tenant: Tenant; bulkSync: BulkSync }) {
    try {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: {
            PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
            SK: getBulkSyncSortKey(bulkSync.type),
          },
          ConditionExpression: "runId = :runId",
          ExpressionAttributeValues: { ":runId": bulkSync.runId },
        }),
      );
    } catch (error) {
      if (!isConditionalCheckFailed(error)) {
        throw error;
      }
    }
  }

  /** Replaces the previous result of the same type. No TTL: the UI shows it until the next sync. */
  async saveBulkSyncResult({ tenant, result }: { tenant: Tenant; result: BulkSyncResult }) {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          SK: getBulkSyncResultSortKey(result.type),
          outcome: result.outcome,
          finishedAt: result.finishedAt,
          synced: result.synced,
        },
      }),
    );
  }

  async listBulkSyncResults(tenant: Tenant): Promise<BulkSyncResult[]> {
    const response = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :prefix)",
        ExpressionAttributeValues: {
          ":pk": DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          ":prefix": BULK_SYNC_RESULT_PREFIX,
        },
      }),
    );

    return (response.Items ?? []).map(parseBulkSyncResult);
  }

  async recordLiveUpdate({ tenant, at }: { tenant: Tenant; at: Date }) {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: {
          PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          SK: LIVE_UPDATE_SK,
          lastUpdateAt: at.toISOString(),
        },
      }),
    );
  }

  async getLastLiveUpdate(tenant: Tenant): Promise<string | undefined> {
    const response = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant), SK: LIVE_UPDATE_SK },
      }),
    );

    return response.Item?.lastUpdateAt as string | undefined;
  }

  /**
   * Counts dirty rows, reading at most `cap` of them: `more` says the queue is longer than that.
   * An exact count of a long queue would read all of it on every status poll.
   */
  async countDirtyRows(tenant: Tenant, cap: number): Promise<{ count: number; more: boolean }> {
    const response = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :dirty)",
        ExpressionAttributeValues: {
          ":pk": DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          ":dirty": "DIRTY#",
        },
        Select: "COUNT",
        Limit: cap,
      }),
    );

    return { count: response.Count ?? 0, more: response.LastEvaluatedKey !== undefined };
  }

  private get client() {
    return this.table.getDocumentClient();
  }

  private get tableName() {
    return this.table.getName();
  }

  /** Oldest due tenants first. A claimed tenant's GSI1SK is its lease end, so it is not due. */
  async findDueTenants({ now, limit }: { now: Date; limit: number }): Promise<Tenant[]> {
    const response = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: SYNC_QUEUE_GSI1_NAME,
        KeyConditionExpression: "GSI1PK = :gsi1pk AND GSI1SK <= :now",
        ExpressionAttributeValues: { ":gsi1pk": SYNC_QUEUE_GSI1PK, ":now": now.toISOString() },
        Limit: limit,
      }),
    );

    return (response.Items ?? []).map((item) => tenantFromPK(String(item.PK)));
  }

  /**
   * The conditional write is the lock: two ticks can't both claim. Moving GSI1SK to the lease end
   * takes a running tenant out of the due range, and brings it back if the worker dies.
   */
  async claimTenant({
    tenant,
    now,
    leaseMs,
  }: {
    tenant: Tenant;
    now: Date;
    leaseMs: number;
  }): Promise<TenantClaim | null> {
    const leaseUntil = new Date(now.getTime() + leaseMs).toISOString();

    try {
      const response = await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: {
            PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
            SK: SYNC_QUEUE_MARKER_SK,
          },
          UpdateExpression: "SET leaseUntil = :leaseUntil, GSI1SK = :leaseUntil",
          ConditionExpression: "attribute_exists(GSI1SK) AND GSI1SK <= :now",
          ExpressionAttributeValues: { ":leaseUntil": leaseUntil, ":now": now.toISOString() },
          ReturnValues: "ALL_NEW",
        }),
      );

      return {
        ...tenant,
        leaseUntil,
        markerVersion: Number(response.Attributes?.markerVersion ?? 0),
        failCount: Number(response.Attributes?.failCount ?? 0),
      };
    } catch (error) {
      if (isConditionalCheckFailed(error)) {
        return null;
      }

      throw error;
    }
  }

  async listDirtyRows({
    tenant,
    limit,
    after,
  }: {
    tenant: Tenant;
    limit: number;
    after?: DirtyRow["key"];
  }): Promise<{ rows: DirtyRow[]; next?: DirtyRow["key"] }> {
    const response = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :dirty)",
        ExpressionAttributeValues: {
          ":pk": DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant),
          ":dirty": "DIRTY#",
        },
        Limit: limit,
        ExclusiveStartKey: after,
      }),
    );

    return {
      rows: (response.Items ?? []).flatMap((item) => parseDirtyRow(item) ?? []),
      next: response.LastEvaluatedKey as DirtyRow["key"] | undefined,
    };
  }

  /** Keeps the row when a webhook changed it after it was read: the next run rebuilds it. */
  async deleteRowIfUnchanged(row: DirtyRow): Promise<void> {
    try {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: row.key,
          ConditionExpression: "version = :version",
          ExpressionAttributeValues: { ":version": row.version },
        }),
      );
    } catch (error) {
      if (!isConditionalCheckFailed(error)) {
        throw error;
      }
    }
  }

  async recordFailedAttempt(row: DirtyRow): Promise<number> {
    const response = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: row.key,
        UpdateExpression: "ADD attempts :one",
        ConditionExpression: "attribute_exists(PK)",
        ExpressionAttributeValues: { ":one": 1 },
        ReturnValues: "UPDATED_NEW",
      }),
    );

    return Number(response.Attributes?.attempts ?? 0);
  }

  /**
   * Ends a run. With no work left, the tenant leaves the queue only if no webhook bumped
   * `markerVersion` since the claim; otherwise it stays due. `nextRunAt` sends it to the back of
   * the queue, or later for a backoff.
   */
  async releaseTenant({
    claim,
    hasWorkLeft,
    nextRunAt,
    failed,
  }: {
    claim: TenantClaim;
    hasWorkLeft: boolean;
    nextRunAt: Date;
    failed: boolean;
  }): Promise<void> {
    const Key = {
      PK: DynamoMainTable.getPrimaryKeyScopedToInstallation(claim),
      SK: SYNC_QUEUE_MARKER_SK,
    };

    if (!hasWorkLeft && !failed) {
      try {
        await this.client.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key,
            UpdateExpression: "REMOVE GSI1SK, leaseUntil, failCount",
            ConditionExpression: "leaseUntil = :leaseUntil AND markerVersion = :markerVersion",
            ExpressionAttributeValues: {
              ":leaseUntil": claim.leaseUntil,
              ":markerVersion": claim.markerVersion,
            },
          }),
        );

        return;
      } catch (error) {
        if (!isConditionalCheckFailed(error)) {
          throw error;
        }
      }
    }

    try {
      await this.client.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key,
          UpdateExpression: failed
            ? "SET GSI1SK = :nextRunAt ADD failCount :one REMOVE leaseUntil"
            : "SET GSI1SK = :nextRunAt REMOVE leaseUntil, failCount",
          ConditionExpression: "leaseUntil = :leaseUntil",
          ExpressionAttributeValues: {
            ":nextRunAt": nextRunAt.toISOString(),
            ":leaseUntil": claim.leaseUntil,
            ...(failed && { ":one": 1 }),
          },
        }),
      );
    } catch (error) {
      // Lease lost: another worker owns the tenant now and will release it.
      if (!isConditionalCheckFailed(error)) {
        throw error;
      }
    }
  }

  /** For tenants that can't be synced anymore (uninstalled, never configured). */
  async deleteTenantQueue(tenant: Tenant): Promise<void> {
    const PK = DynamoMainTable.getPrimaryKeyScopedToInstallation(tenant);
    let after: DirtyRow["key"] | undefined;

    do {
      const page = await this.listDirtyRows({ tenant, limit: 25, after });

      if (page.rows.length > 0) {
        await this.client.send(
          new BatchWriteCommand({
            RequestItems: {
              [this.tableName]: page.rows.map((row) => ({ DeleteRequest: { Key: row.key } })),
            },
          }),
        );
      }
      after = page.next;
    } while (after);

    let fanOuts: FanOutRow[];

    while ((fanOuts = await this.listFanOuts(tenant, 25)).length > 0) {
      await this.client.send(
        new BatchWriteCommand({
          RequestItems: {
            [this.tableName]: fanOuts.map((row) => ({ DeleteRequest: { Key: row.key } })),
          },
        }),
      );
    }

    for (const bulkSync of await this.listBulkSyncs(tenant)) {
      await this.client.send(
        new DeleteCommand({
          TableName: this.tableName,
          Key: { PK, SK: getBulkSyncSortKey(bulkSync.type) },
        }),
      );
    }

    for (const SK of [...BULK_SYNC_TYPES.map(getBulkSyncResultSortKey), LIVE_UPDATE_SK]) {
      await this.client.send(new DeleteCommand({ TableName: this.tableName, Key: { PK, SK } }));
    }

    await this.client.send(
      new DeleteCommand({ TableName: this.tableName, Key: { PK, SK: SYNC_QUEUE_MARKER_SK } }),
    );
  }
}
