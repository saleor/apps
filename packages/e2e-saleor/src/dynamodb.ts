import { CreateTableCommand, DynamoDBClient, waitUntilTableExists } from "@aws-sdk/client-dynamodb";

/**
 * Creates an app's table in the stack's DynamoDB Local, in the `PK`/`SK` layout the apps'
 * repositories use. Each index `X` is keyed on `XPK`/`XSK`. DynamoDB Local runs with
 * `-sharedDb`, so the region and keys are placeholders.
 */
export const createDynamoTable = async ({
  endpoint,
  table,
  indexes = [],
}: {
  endpoint: string;
  table: string;
  indexes?: string[];
}) => {
  const client = new DynamoDBClient({
    region: "us-east-1",
    endpoint,
    credentials: { accessKeyId: "local", secretAccessKey: "local" },
  });
  const keys = (prefix: string) => [
    { AttributeName: `${prefix}PK`, KeyType: "HASH" as const },
    { AttributeName: `${prefix}SK`, KeyType: "RANGE" as const },
  ];

  try {
    await client.send(
      new CreateTableCommand({
        TableName: table,
        BillingMode: "PAY_PER_REQUEST",
        KeySchema: keys(""),
        AttributeDefinitions: ["", ...indexes].flatMap((prefix) =>
          keys(prefix).map(({ AttributeName }) => ({ AttributeName, AttributeType: "S" as const })),
        ),
        GlobalSecondaryIndexes: indexes.length
          ? indexes.map((name) => ({
              IndexName: name,
              KeySchema: keys(name),
              Projection: { ProjectionType: "ALL" as const },
            }))
          : undefined,
      }),
    );
    await waitUntilTableExists({ client, maxWaitTime: 30 }, { TableName: table });
  } finally {
    client.destroy();
  }
};
