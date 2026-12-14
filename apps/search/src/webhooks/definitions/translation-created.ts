import { SaleorAsyncWebhook } from "@saleor/app-sdk/handlers/next-app-router";

import { TranslationCreatedDocument } from "../../../generated/graphql";
import { saleorApp } from "../../../saleor-app";
import { type TranslationCreated } from "../../lib/webhook-event-types";

/** Needs MANAGE_TRANSLATIONS: registered only for installations that granted it. */
export const webhookTranslationCreated = new SaleorAsyncWebhook<TranslationCreated>({
  webhookPath: "api/webhooks/saleor/translation_created",
  event: "TRANSLATION_CREATED",
  apl: saleorApp.apl,
  query: TranslationCreatedDocument,
  /**
   * Webhook is disabled by default. Will be enabled by the app when configuration succeeds
   */
  isActive: false,
});
