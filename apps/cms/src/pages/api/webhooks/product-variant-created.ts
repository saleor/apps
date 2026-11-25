import { type NextJsWebhookHandler, SaleorAsyncWebhook } from "@saleor/app-sdk/handlers/next";
import { wrapWithLoggerContext } from "@saleor/apps-logger/node";
import { withSpanAttributes } from "@saleor/apps-otel/src/with-span-attributes";
import { captureException } from "@sentry/nextjs";

import { createLogger } from "@/logger";
import { createCmsProblemReporter } from "@/modules/app-problems";
import { createWebhookConfigContext } from "@/modules/webhooks-operations/create-webhook-config-context";
import { WebhooksProcessorsDelegator } from "@/modules/webhooks-operations/webhooks-processors-delegator";
import { saleorApp } from "@/saleor-app";

import {
  ProductVariantCreatedDocument,
  type ProductVariantCreatedWebhookPayloadFragment,
} from "../../../../generated/graphql";
import { loggerContext } from "../../../logger-context";

export const config = {
  api: {
    bodyParser: false,
  },
};

export const productVariantCreatedWebhook =
  new SaleorAsyncWebhook<ProductVariantCreatedWebhookPayloadFragment>({
    name: "CMS App - Product Variant Created",
    webhookPath: "api/webhooks/product-variant-created",
    event: "PRODUCT_VARIANT_CREATED",
    apl: saleorApp.apl,
    query: ProductVariantCreatedDocument,
  });

/*
 * todo extract services, delegate to providers
 * todo document that fields in Contentful should be unique
 * todo fetch metadata end decode it with payload
 */
const handler: NextJsWebhookHandler<ProductVariantCreatedWebhookPayloadFragment> = async (
  _req,
  res,
  context,
) => {
  loggerContext.setSaleorVersion(context.schemaVersion);

  const logger = createLogger("ProductVariantCreatedWebhook", {
    saleorApiUrl: context.authData.saleorApiUrl,
  });

  const { authData, payload } = context;

  if (!payload.productVariant) {
    logger.warn("Product variant not found in payload");
    captureException("ProductVariant not found in payload");

    return res.status(500).send("Product variant not found in payload");
  }

  logger.info("Webhook called", {
    variantId: payload.productVariant.id,
    variantName: payload.productVariant.name,
    channelsIds: payload.productVariant.channelListings?.map((c) => c.channel.id) || [],
    productId: payload.productVariant.product.id,
  });

  const configContext = await createWebhookConfigContext({ authData });
  const problemReporter = createCmsProblemReporter(authData);

  try {
    await new WebhooksProcessorsDelegator({
      context: configContext,
      problemReporter,
    }).delegateVariantCreatedOperations(payload.productVariant);
  } catch (error) {
    if (error instanceof WebhooksProcessorsDelegator.SyncError) {
      logger.warn("CMS provider operation failed, Saleor will not retry", { error });

      return res.status(424).send("CMS provider operation failed");
    }

    throw error;
  }

  logger.info("Webhook processed successfully");

  return res.status(200).end();
};

export default wrapWithLoggerContext(
  withSpanAttributes(productVariantCreatedWebhook.createHandler(handler)),
  loggerContext,
);
