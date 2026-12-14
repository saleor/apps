/*
 * DynamoDB Local as the app's store: one PK/SK table per `DYNAMODB_*_TABLE_NAME` the app reads,
 * the layout @saleor/dynamo-config-repository apps use. Started per run in Docker, read by
 * `dynamo scan`, `snapshot` and `upgrade`.
 */
import fs from "node:fs";
import path from "node:path";

import {
  app,
  die,
  log,
  processName,
  readJson,
  type RunState,
  sh,
  type StorageHooks,
  writeJson,
} from "./context.mts";
import { poll, redactFields, redactText } from "./evidence.mts";
import { currentState, saveState } from "./run.mts";

export type DynamoTable = {
  /** The table name in the run's DynamoDB Local. */
  name: string;
  /** The app's env var holding the table name, e.g. DYNAMODB_MAIN_TABLE_NAME. */
  env: string;
  /** The TTL attribute production enables, if any. */
  ttlAttribute?: string;
};

export type DynamoStorageOptions = {
  port: number;
  tables: DynamoTable[];
};

export type DynamoStorage = StorageHooks & {
  /** Every item in every table; `_table` names the table's env var when there are several. */
  scan: () => Promise<Record<string, unknown>[]>;
};

/** Where `dynamo delete` keeps removed items until `put`; `down` deletes it. */
export const removedDir = (state: RunState) => path.join(state.runDir, "store-removed");

/** The record kind of an item: the SK before `#`, or the whole SK, after its table when there are several. */
export function itemKind(item: Record<string, unknown>) {
  const sk = String(item.SK ?? "");
  const kind = (sk.includes("#") ? sk.split("#")[0] : sk) || "(no SK)";

  return item._table ? `${String(item._table)}/${kind}` : kind;
}

function fieldPaths(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value))
    return value.length ? fieldPaths(value[0], `${prefix}[]`) : [`${prefix}[]`];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => {
      const next = prefix ? `${prefix}.${key}` : key;
      const nested = fieldPaths(child, next);

      return nested.length ? nested : [next];
    });
  }

  return prefix ? [prefix] : [];
}

export function dynamodbStorage(options: DynamoStorageOptions): DynamoStorage {
  const { port, tables } = options;
  const sdk = () => ({
    client: app().appRequire(
      "@aws-sdk/client-dynamodb",
    ) as typeof import("@aws-sdk/client-dynamodb"),
    lib: app().appRequire("@aws-sdk/lib-dynamodb") as typeof import("@aws-sdk/lib-dynamodb"),
  });
  const clients = () => {
    const { client: clientSdk, lib } = sdk();
    const client = new clientSdk.DynamoDBClient({
      region: "localhost",
      endpoint: `http://localhost:${port}`,
      credentials: { accessKeyId: "local", secretAccessKey: "local" },
    });

    return { client, doc: lib.DynamoDBDocumentClient.from(client) };
  };

  const scan = async () => {
    const { ScanCommand } = sdk().lib;
    const { doc, client } = clients();
    const items: Record<string, unknown>[] = [];

    try {
      for (const table of tables) {
        let start: Record<string, unknown> | undefined;

        do {
          const page = await doc.send(
            new ScanCommand({ TableName: table.name, ExclusiveStartKey: start }),
          );

          for (const item of (page.Items ?? []) as Record<string, unknown>[])
            items.push(tables.length > 1 ? { _table: table.env, ...item } : item);
          start = page.LastEvaluatedKey;
        } while (start);
      }
    } finally {
      client.destroy();
    }

    return items;
  };

  const createTable = async ({ name: table, ttlAttribute }: DynamoTable) => {
    const { CreateTableCommand, UpdateTimeToLiveCommand, waitUntilTableExists } = sdk().client;
    const { client } = clients();

    try {
      await poll(
        "DynamoDB Local to accept connections",
        async () => {
          await client.send(
            new CreateTableCommand({
              TableName: table,
              BillingMode: "PAY_PER_REQUEST",
              KeySchema: [
                { AttributeName: "PK", KeyType: "HASH" },
                { AttributeName: "SK", KeyType: "RANGE" },
              ],
              AttributeDefinitions: [
                { AttributeName: "PK", AttributeType: "S" },
                { AttributeName: "SK", AttributeType: "S" },
              ],
            }),
          );

          return true;
        },
        { timeoutMs: 60_000, intervalMs: 1_000 },
      );
      await waitUntilTableExists({ client, maxWaitTime: 30 }, { TableName: table });
      if (ttlAttribute)
        await client.send(
          new UpdateTimeToLiveCommand({
            TableName: table,
            TimeToLiveSpecification: { AttributeName: ttlAttribute, Enabled: true },
          }),
        );
    } finally {
      client.destroy();
    }
  };

  const tableFor = (env: unknown): DynamoTable => {
    if (!env && tables.length === 1) return tables[0];
    const table = tables.find((candidate) => candidate.env === env);

    if (!table) die(`Pass --table with one of: ${tables.map((t) => t.env).join(", ")}.`);

    return table;
  };

  /** Removes one item and keeps it as stored, mode 600, in the run directory for `put`. */
  const deleteItem = async (state: RunState, values: Record<string, unknown>) => {
    if (typeof values.pk !== "string" || typeof values.sk !== "string")
      die("dynamo delete needs --pk and --sk (see `dynamo scan`).");
    const table = tableFor(values.table);
    const { GetCommand, DeleteCommand } = sdk().lib;
    const { doc, client } = clients();
    const Key = { PK: values.pk, SK: values.sk };

    try {
      const { Item } = await doc.send(new GetCommand({ TableName: table.name, Key }));

      if (!Item) die(`No item ${values.pk} / ${values.sk} in ${table.env}.`);
      const file = path.join(
        removedDir(state),
        `${new Date().toISOString().replace(/[:.]/g, "-")}-${values.sk.replace(
          /[^a-z0-9]+/gi,
          "_",
        )}.json`,
      );

      writeJson(file, { table: table.env, item: Item }, 0o600);
      await doc.send(new DeleteCommand({ TableName: table.name, Key }));
      log(`removed ${itemKind(Item)} from ${table.env}; restore with: dynamo put --file ${file}`);
    } finally {
      client.destroy();
    }
  };

  /** Puts back an item `delete` saved, then deletes the saved copy. */
  const putItem = async (values: Record<string, unknown>) => {
    if (typeof values.file !== "string") die("dynamo put needs --file <saved item>.");
    const saved = readJson<{ table: string; item: Record<string, unknown> }>(values.file);
    const table = tableFor(saved.table);
    const { PutCommand } = sdk().lib;
    const { doc, client } = clients();

    try {
      await doc.send(new PutCommand({ TableName: table.name, Item: saved.item }));
      fs.rmSync(values.file);
      log(`restored ${itemKind(saved.item)} in ${table.env}`);
    } finally {
      client.destroy();
    }
  };

  return {
    label: "DynamoDB Local",
    ports: [port],
    env: () => ({
      APL: "dynamodb",
      ...Object.fromEntries(tables.map((table) => [table.env, table.name])),
      AWS_REGION: "localhost",
      AWS_ENDPOINT_URL: `http://localhost:${port}`,
      AWS_ACCESS_KEY_ID: "local",
      AWS_SECRET_ACCESS_KEY: "local",
    }),
    start: async (state: RunState) => {
      const name = processName(state.runId, "dynamodb");

      log(`starting DynamoDB Local on ${port}`);
      sh("docker", [
        "run",
        "-d",
        "--rm",
        "--name",
        name,
        "-p",
        `${port}:8000`,
        "amazon/dynamodb-local:latest",
        "-jar",
        "DynamoDBLocal.jar",
        "-sharedDb",
        "-inMemory",
      ]);
      state.created.push({ kind: "container", id: name, label: "DynamoDB Local" });
      saveState(state);
      for (const table of tables) await createTable(table);
    },
    doctor: (state, say) => {
      const running = sh(
        "docker",
        ["inspect", "-f", "{{.State.Running}}", processName(state.runId, "dynamodb")],
        { allowFail: true },
      ).out;

      say(running === "true" ? "ok" : "fail", `DynamoDB Local container on ${port}`);
    },
    deviation: `DynamoDB Local instead of AWS DynamoDB (PK/SK tables ${tables
      .map((table) => table.env + (table.ttlAttribute ? ` with TTL on ${table.ttlAttribute}` : ""))
      .join(", ")}; no secondary indexes)`,
    shapes: async () => {
      const shapes: Record<string, { count: number; fields: string[] }> = {};

      for (const item of await scan()) {
        const entry = (shapes[itemKind(item)] ??= { count: 0, fields: [] });

        entry.count += 1;
        entry.fields = [...new Set([...entry.fields, ...fieldPaths(item)])].sort();
      }

      return shapes;
    },
    commands: {
      dynamo: {
        usage: [
          "dynamo scan [--kind <SK prefix>]     the app's DynamoDB items, secrets redacted",
          "dynamo delete --pk <pk> --sk <sk> [--table <env>]",
          "                                     setup only (V10): remove an item, saved for `put`",
          "dynamo put --file <saved item>       setup only (V10): restore what `delete` removed",
        ],
        options: {
          kind: { type: "string" },
          pk: { type: "string" },
          sk: { type: "string" },
          table: { type: "string" },
          file: { type: "string" },
        },
        run: async ({ values, positionals }) => {
          const state = currentState();
          const action = positionals[0] ?? "scan";

          if (action === "scan") {
            const items = (await scan()).filter(
              (item) => !values.kind || itemKind(item) === values.kind,
            );

            console.log(redactText(JSON.stringify(redactFields(items), null, 2), state));
          } else if (action === "delete") {
            await deleteItem(state, values);
          } else if (action === "put") {
            await putItem(values);
          } else die(`dynamo needs scan, delete or put, not ${action}.`);
        },
      },
    },
    scan,
  };
}
