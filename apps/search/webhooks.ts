import { webhookCategoryCreated } from "./src/webhooks/definitions/category-created";
import { webhookCategoryDeleted } from "./src/webhooks/definitions/category-deleted";
import { webhookCategoryUpdated } from "./src/webhooks/definitions/category-updated";
import { webhookPageCreated } from "./src/webhooks/definitions/page-created";
import { webhookPageDeleted } from "./src/webhooks/definitions/page-deleted";
import { webhookPageUpdated } from "./src/webhooks/definitions/page-updated";
import { webhookProductCreated } from "./src/webhooks/definitions/product-created";
import { webhookProductDeleted } from "./src/webhooks/definitions/product-deleted";
import { webhookProductUpdated } from "./src/webhooks/definitions/product-updated";
import { webhookProductVariantBackInStock } from "./src/webhooks/definitions/product-variant-back-in-stock";
import { webhookProductVariantCreated } from "./src/webhooks/definitions/product-variant-created";
import { webhookProductVariantDeleted } from "./src/webhooks/definitions/product-variant-deleted";
import { webhookProductVariantDiscountedPriceUpdated } from "./src/webhooks/definitions/product-variant-discounted-price-updated";
import { webhookProductVariantOutOfStock } from "./src/webhooks/definitions/product-variant-out-of-stock";
import { webhookProductVariantStockUpdated } from "./src/webhooks/definitions/product-variant-stock-updated";
import { webhookProductVariantUpdated } from "./src/webhooks/definitions/product-variant-updated";
import { webhookTranslationCreated } from "./src/webhooks/definitions/translation-created";
import { webhookTranslationUpdated } from "./src/webhooks/definitions/translation-updated";

/**
 * Need MANAGE_TRANSLATIONS, which installations from before language indexes don't have: those
 * get the webhooks only after staff grants it (see `translation-sync`).
 */
export const translationWebhooks = [webhookTranslationCreated, webhookTranslationUpdated];

export const appWebhooks = [
  webhookProductCreated,
  webhookProductDeleted,
  webhookProductUpdated,
  webhookProductVariantCreated,
  webhookProductVariantDeleted,
  webhookProductVariantUpdated,
  webhookProductVariantOutOfStock,
  webhookProductVariantBackInStock,
  webhookProductVariantStockUpdated,
  webhookProductVariantDiscountedPriceUpdated,
  webhookCategoryCreated,
  webhookCategoryUpdated,
  webhookCategoryDeleted,
  webhookPageCreated,
  webhookPageUpdated,
  webhookPageDeleted,
];
