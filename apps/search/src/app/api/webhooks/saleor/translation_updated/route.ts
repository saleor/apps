import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { loggerContext } from "../../../../../lib/logger-context";
import { syncQueueRepository } from "../../../../../modules/sync-queue/sync-queue";
import { createTranslationWebhookHandler } from "../../../../../modules/sync-queue/sync-queue-webhook-handler";
import { webhookTranslationUpdated } from "../../../../../webhooks/definitions/translation-updated";

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    webhookTranslationUpdated.createHandler(createTranslationWebhookHandler(syncQueueRepository)),
  ),
  loggerContext,
);
