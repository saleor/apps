import { SaleorAsyncWebhook } from "@saleor/app-sdk/handlers/next-app-router";

import { ProductVariantStockUpdatedDocument } from "../../../generated/graphql";
import { saleorApp } from "../../../saleor-app";
import { type ProductVariantStockUpdated } from "../../lib/webhook-event-types";

export const webhookProductVariantStockUpdated = new SaleorAsyncWebhook<ProductVariantStockUpdated>(
  {
    webhookPath: "api/webhooks/saleor/product_variant_stock_updated",
    event: "PRODUCT_VARIANT_STOCK_UPDATED",
    apl: saleorApp.apl,
    query: ProductVariantStockUpdatedDocument,
    /**
     * Webhook is disabled by default. Will be enabled by the app when configuration succeeds
     */
    isActive: false,
  },
);
