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
  ProductUpdatedDocument,
  type ProductUpdatedWebhookPayloadFragment,
} from "../../../../generated/graphql";
import { loggerContext } from "../../../logger-context";

export const config = {
  api: {
    bodyParser: false,
  },
};

export const productUpdatedWebhook = new SaleorAsyncWebhook<ProductUpdatedWebhookPayloadFragment>({
  name: "CMS App - Product Updated",
  webhookPath: "api/webhooks/product-updated",
  event: "PRODUCT_UPDATED",
  apl: saleorApp.apl,
  query: ProductUpdatedDocument,
});

const handler: NextJsWebhookHandler<ProductUpdatedWebhookPayloadFragment> = async (
  _req,
  res,
  context,
) => {
  loggerContext.setSaleorVersion(context.schemaVersion);

  const logger = createLogger("ProductUpdatedWebhook", {
    saleorApiUrl: context.authData.saleorApiUrl,
  });

  const { authData, payload } = context;

  if (!payload.product) {
    logger.warn("Product not found in payload");
    captureException("Product not found in payload");

    return res.status(500).send("Product not found in payload");
  }

  logger.info("Webhook called", {
    productId: payload.product.id,
    variantsLength: payload.product.variants?.length,
    productName: payload.product.name,
    channelsIds: payload.product.channelListings?.map((c) => c.channel.id) || [],
  });

  const configContext = await createWebhookConfigContext({ authData });
  const problemReporter = createCmsProblemReporter(authData);

  try {
    await new WebhooksProcessorsDelegator({
      context: configContext,
      problemReporter,
    }).delegateProductUpdatedOperations(payload.product);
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
  withSpanAttributes(productUpdatedWebhook.createHandler(handler)),
  loggerContext,
);
