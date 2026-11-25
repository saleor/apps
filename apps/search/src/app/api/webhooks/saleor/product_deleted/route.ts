import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import {
  createSyncQueueWebhookHandler,
  toEntity,
} from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookProductDeleted } from "../../../../../webhooks/definitions/product-deleted";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookProductDeleted.createHandler(
      createSyncQueueWebhookHandler(syncQueueRepository, toEntity.deletedProduct),
    ),
  ),
  loggerContext,
);
