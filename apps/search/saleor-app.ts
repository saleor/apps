import { DynamoAPL } from "@saleor/app-sdk/APL/dynamodb";
import { SaleorApp } from "@saleor/app-sdk/saleor-app";

import { getDynamoEnv } from "./src/env-dynamodb";
import { createLogger } from "./src/lib/logger";
import { createDynamoMainTable } from "./src/modules/dynamodb/dynamo-main-table";

const logger = createLogger("saleor-app");

export const dynamoMainTable = createDynamoMainTable(getDynamoEnv());

export const apl = DynamoAPL.create({
  table: dynamoMainTable,
  externalLogger: (message, level) => {
    if (level === "error") {
      logger.error(`[DynamoAPL] ${message}`);
    } else {
      logger.debug(`[DynamoAPL] ${message}`);
    }
  },
});

export const saleorApp = new SaleorApp({
  apl,
});
