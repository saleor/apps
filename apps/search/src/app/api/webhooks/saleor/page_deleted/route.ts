import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import {
  createSyncQueueWebhookHandler,
  toEntity,
} from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookPageDeleted } from "../../../../../webhooks/definitions/page-deleted";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookPageDeleted.createHandler(
      createSyncQueueWebhookHandler(syncQueueRepository, toEntity.page),
    ),
  ),
  loggerContext,
);
