import {
  BatchWriteCommand,
  type DynamoDBDocumentClient,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import { describe, expect, it, vi } from "vitest";

import { deleteInstallationData } from "./delete-installation-data";
import { type TenantKey, type TenantTable } from "./tenant-keys";

const URL = "https://store.eu.saleor.cloud/graphql/";

const TABLE_ITEMS: TenantKey[] = [
  { PK: URL, SK: "APL" },
  { PK: `${URL}#app-id`, SK: "APP_CONFIG" },
  { PK: `${URL}#app-id`, SK: "ADYEN_TRANSACTION_PSPREF#1" },
  { PK: `${URL}#app-id`, SK: "ADYEN_ORDER_PSPREF#1" },
  { PK: `${URL}#new-app-id`, SK: "APP_CONFIG" },
];

const createTable = ({ unprocessed = false } = {}) => {
  const events: string[] = [];
  const deleted: TenantKey[] = [];
  const send = vi.fn(async (command: unknown) => {
    if (command instanceof QueryCommand) {
      const items = TABLE_ITEMS.filter(
        ({ PK }) => PK === command.input.ExpressionAttributeValues![":pk"],
      );

      // Two pages, to cover pagination.
      return command.input.ExclusiveStartKey
        ? { Items: items.slice(1) }
        : { Items: items.slice(0, 1), LastEvaluatedKey: { PK: "x", SK: "x" } };
    }

    if (command instanceof BatchWriteCommand) {
      const requests = command.input.RequestItems!.main!;

      if (unprocessed) {
        return { UnprocessedItems: { main: requests } };
      }

      deleted.push(...requests.map((request) => request.DeleteRequest!.Key as TenantKey));

      events.push("table");

      return {};
    }

    throw new Error("Unexpected command");
  });
  const table: TenantTable = {
    getName: () => "main",
    getDocumentClient: () => ({ send }) as unknown as DynamoDBDocumentClient,
  };
  const apl = {
    delete: vi.fn(async () => {
      events.push("apl");
    }),
  };

  return { table, apl, deleted, events };
};

describe("deleteInstallationData", () => {
  it("Deletes every item of the deleted app, then its APL entry", async () => {
    const { table, apl, deleted, events } = createTable();

    const result = await deleteInstallationData({
      table,
      apl,
      saleorApiUrl: URL,
      appId: "app-id",
      aplAppId: "app-id",
    });

    expect(result).toStrictEqual({ items: 3, failedItems: 0, aplDeleted: true });

    expect(deleted).toStrictEqual(TABLE_ITEMS.slice(1, 4));

    expect(apl.delete).toHaveBeenCalledWith(URL);

    expect(events.at(-1)).toBe("apl");
  });

  it("Keeps the APL entry when some items could not be deleted, so the cron retries", async () => {
    vi.useFakeTimers();

    const { table, apl } = createTable({ unprocessed: true });
    const result = deleteInstallationData({
      table,
      apl,
      saleorApiUrl: URL,
      appId: "app-id",
      aplAppId: "app-id",
    });

    await vi.runAllTimersAsync();

    expect(await result).toStrictEqual({ items: 3, failedItems: 3, aplDeleted: false });

    expect(apl.delete).not.toHaveBeenCalled();
  });

  it("Keeps the APL entry and data of a newer install when an earlier install is deleted", async () => {
    const { table, apl, deleted } = createTable();

    const result = await deleteInstallationData({
      table,
      apl,
      saleorApiUrl: URL,
      appId: "app-id",
      aplAppId: "new-app-id",
    });

    expect(result).toStrictEqual({ items: 3, failedItems: 0, aplDeleted: false });

    expect(deleted).toStrictEqual(TABLE_ITEMS.slice(1, 4));

    expect(apl.delete).not.toHaveBeenCalled();
  });
});
