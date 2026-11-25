import { dynamoMainTable } from "../../../saleor-app";
import { SyncQueueRepository } from "./sync-queue-repository";

export const syncQueueRepository = new SyncQueueRepository(dynamoMainTable);
