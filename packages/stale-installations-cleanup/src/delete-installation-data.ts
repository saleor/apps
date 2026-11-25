import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { type APL } from "@saleor/app-sdk/APL";

import { deleteTenantKeys, type TenantKey, type TenantTable } from "./tenant-keys";

const queryPartitionKeys = async (table: TenantTable, pk: string): Promise<TenantKey[]> => {
  const keys: TenantKey[] = [];
  let exclusiveStartKey: Record<string, unknown> | undefined;

  do {
    const page = await table.getDocumentClient().send(
      new QueryCommand({
        TableName: table.getName(),
        KeyConditionExpression: "#pk = :pk",
        ProjectionExpression: "#pk, #sk",
        ExpressionAttributeNames: { "#pk": "PK", "#sk": "SK" },
        ExpressionAttributeValues: { ":pk": pk },
        ExclusiveStartKey: exclusiveStartKey,
      }),
    );

    keys.push(...((page.Items ?? []) as TenantKey[]));

    exclusiveStartKey = page.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return keys;
};

/**
 * Deletes everything a deleted app stored under `PK = saleorApiUrl#appId`, then its APL entry.
 * Shared body of every app's APP_DELETED webhook. The APL entry goes only once nothing is left, so the
 * stale installations cron can still find the tenant and retry, and only when it belongs to the
 * deleted app: a late APP_DELETED of an earlier install must not log out the current one.
 */
export const deleteInstallationData = async ({
  table,
  apl,
  saleorApiUrl,
  appId,
  aplAppId,
}: {
  table: TenantTable;
  apl: Pick<APL, "delete">;
  saleorApiUrl: string;
  /** The deleted app, from the webhook payload. */
  appId: string;
  /** The app the APL entry belongs to. */
  aplAppId: string;
}): Promise<{ items: number; failedItems: number; aplDeleted: boolean }> => {
  const keys = await queryPartitionKeys(table, `${saleorApiUrl}#${appId}`);
  const failedItems = await deleteTenantKeys(table, saleorApiUrl, keys);
  const result = { items: keys.length, failedItems, aplDeleted: false };

  if (failedItems > 0 || aplAppId !== appId) {
    return result;
  }

  await apl.delete(saleorApiUrl);

  return { ...result, aplDeleted: true };
};
