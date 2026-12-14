import { SaleorAsyncWebhook } from "@saleor/app-sdk/handlers/next-app-router";

import { TranslationUpdatedDocument } from "../../../generated/graphql";
import { saleorApp } from "../../../saleor-app";
import { type TranslationUpdated } from "../../lib/webhook-event-types";

/** Needs MANAGE_TRANSLATIONS: registered only for installations that granted it. */
export const webhookTranslationUpdated = new SaleorAsyncWebhook<TranslationUpdated>({
  webhookPath: "api/webhooks/saleor/translation_updated",
  event: "TRANSLATION_UPDATED",
  apl: saleorApp.apl,
  query: TranslationUpdatedDocument,
  /**
   * Webhook is disabled by default. Will be enabled by the app when configuration succeeds
   */
  isActive: false,
});
