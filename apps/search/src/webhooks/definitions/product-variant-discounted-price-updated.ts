import { SaleorAsyncWebhook } from "@saleor/app-sdk/handlers/next-app-router";
import { type AsyncWebhookEventType } from "@saleor/app-sdk/types";

import { ProductVariantDiscountedPriceUpdatedDocument } from "../../../generated/graphql";
import { saleorApp } from "../../../saleor-app";
import { type ProductVariantDiscountedPriceUpdated } from "../../lib/webhook-event-types";

export const webhookProductVariantDiscountedPriceUpdated =
  new SaleorAsyncWebhook<ProductVariantDiscountedPriceUpdated>({
    webhookPath: "api/webhooks/saleor/product_variant_discounted_price_updated",
    // TODO: drop the cast once @saleor/app-sdk lists this event (added in Saleor 3.22)
    event: "PRODUCT_VARIANT_DISCOUNTED_PRICE_UPDATED" as AsyncWebhookEventType,
    apl: saleorApp.apl,
    query: ProductVariantDiscountedPriceUpdatedDocument,
    /**
     * Webhook is disabled by default. Will be enabled by the app when configuration succeeds
     */
    isActive: false,
  });
