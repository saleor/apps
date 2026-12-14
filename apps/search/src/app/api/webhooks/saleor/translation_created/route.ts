import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import { createTranslationWebhookHandler } from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookTranslationCreated } from "../../../../../webhooks/definitions/translation-created";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookTranslationCreated.createHandler(createTranslationWebhookHandler(syncQueueRepository)),
  ),
  loggerContext,
);
