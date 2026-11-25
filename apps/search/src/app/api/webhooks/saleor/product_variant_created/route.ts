import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import {
  createSyncQueueWebhookHandler,
  toEntity,
} from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookProductVariantCreated } from "../../../../../webhooks/definitions/product-variant-created";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookProductVariantCreated.createHandler(
      createSyncQueueWebhookHandler(syncQueueRepository, toEntity.variant),
    ),
  ),
  loggerContext,
);
