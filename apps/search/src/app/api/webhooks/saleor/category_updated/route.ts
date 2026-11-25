import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import {
  createSyncQueueWebhookHandler,
  toEntity,
} from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookCategoryUpdated } from "../../../../../webhooks/definitions/category-updated";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookCategoryUpdated.createHandler(
      createSyncQueueWebhookHandler(syncQueueRepository, toEntity.category),
    ),
  ),
  loggerContext,
);
