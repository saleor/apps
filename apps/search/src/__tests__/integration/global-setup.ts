import { execSync } from "node:child_process";
import * as path from "node:path";

import {
  CreateTableCommand,
  DynamoDBClient,
  ResourceInUseException,
  UpdateTimeToLiveCommand,
} from "@aws-sdk/client-dynamodb";

import { ports } from "../../../e2e/env";

export const INTEGRATION_TABLE_NAME = "search-main-integration";

export const createIntegrationDynamoClient = () =>
  new DynamoDBClient({
    region: "us-east-1",
    endpoint: `http://localhost:${ports.dynamodbIntegration}`,
    credentials: { accessKeyId: "local", secretAccessKey: "local" },
  });

const composeFile = path.join(__dirname, "../../../docker-compose.integration.yml");

const waitForDynamo = async (client: DynamoDBClient) => {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      await client.send(
        new CreateTableCommand({
          TableName: INTEGRATION_TABLE_NAME,
          BillingMode: "PAY_PER_REQUEST",
          AttributeDefinitions: [
            { AttributeName: "PK", AttributeType: "S" },
            { AttributeName: "SK", AttributeType: "S" },
            { AttributeName: "GSI1PK", AttributeType: "S" },
            { AttributeName: "GSI1SK", AttributeType: "S" },
          ],
          KeySchema: [
            { AttributeName: "PK", KeyType: "HASH" },
            { AttributeName: "SK", KeyType: "RANGE" },
          ],
          // Mirrors the GSI1 planned in Terraform (docs/architecture.md, section 4)
          GlobalSecondaryIndexes: [
            {
              IndexName: "GSI1",
              KeySchema: [
                { AttributeName: "GSI1PK", KeyType: "HASH" },
                { AttributeName: "GSI1SK", KeyType: "RANGE" },
              ],
              Projection: { ProjectionType: "ALL" },
            },
          ],
        }),
      );
      await client.send(
        new UpdateTimeToLiveCommand({
          TableName: INTEGRATION_TABLE_NAME,
          TimeToLiveSpecification: { AttributeName: "expiresAt", Enabled: true },
        }),
      );

      return;
    } catch (error) {
      if (error instanceof ResourceInUseException) {
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  throw new Error("DynamoDB Local did not start");
};

// eslint-disable-next-line import/no-default-export
export default async function setup() {
  execSync(`docker compose -f ${composeFile} up -d`, { stdio: "inherit" });

  await waitForDynamo(createIntegrationDynamoClient());

  return () => {
    execSync(`docker compose -f ${composeFile} down`, { stdio: "inherit" });
  };
}
