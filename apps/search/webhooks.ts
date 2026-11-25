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
import { webhookProductVariantUpdated } from "./src/webhooks/definitions/product-variant-updated";

export const appWebhooks = [
  webhookProductCreated,
  webhookProductDeleted,
  webhookProductUpdated,
  webhookProductVariantCreated,
  webhookProductVariantDeleted,
  webhookProductVariantUpdated,
  webhookProductVariantOutOfStock,
  webhookProductVariantBackInStock,
  webhookProductVariantDiscountedPriceUpdated,
  webhookCategoryCreated,
  webhookCategoryUpdated,
  webhookCategoryDeleted,
  webhookPageCreated,
  webhookPageUpdated,
  webhookPageDeleted,
];
