import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import {
  createSyncQueueWebhookHandler,
  toEntity,
} from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookProductVariantBackInStock } from "../../../../../webhooks/definitions/product-variant-back-in-stock";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookProductVariantBackInStock.createHandler(
      createSyncQueueWebhookHandler(syncQueueRepository, toEntity.variant),
    ),
  ),
  loggerContext,
);
