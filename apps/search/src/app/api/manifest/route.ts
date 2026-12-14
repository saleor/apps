import { createManifestHandler } from "@saleor/app-sdk/handlers/next-app-router";
import { type AppManifest } from "@saleor/app-sdk/types";
import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import packageJson from "../../../../package.json";
import { appWebhooks, translationWebhooks } from "../../../../webhooks";
import { env } from "../../../env";
import { APP_IDENTIFIER } from "../../../lib/app-identifier";
import { loggerContext } from "../../../lib/logger-context";
import { appDeletedWebhook } from "../webhooks/app-deleted/webhook-definition";

export const GET = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    createManifestHandler({
      async manifestFactory({ appBaseUrl }) {
        const iframeBaseUrl = env.APP_IFRAME_BASE_URL ?? appBaseUrl;
        const apiBaseURL = env.APP_API_BASE_URL ?? appBaseUrl;

        const manifest: AppManifest = {
          about:
            "Search App is a multi-integration app that connects your Saleor store with search engines.",
          appUrl: iframeBaseUrl,
          brand: {
            logo: {
              default: `${apiBaseURL}/logo.png`,
            },
          },
          dataPrivacyUrl: "https://saleor.io/legal/privacy/",
          extensions: [
            /**
             * Optionally, extend Dashboard with custom UIs
             * https://docs.saleor.io/developer/extending/apps/extending-dashboard-with-apps
             */
          ],
          homepageUrl: "https://github.com/saleor/apps",
          id: APP_IDENTIFIER,
          name: "Search",
          permissions: [
            /**
             * Set permissions for app if needed
             * https://docs.saleor.io/developer/permissions
             */
            "MANAGE_PRODUCTS",
            "MANAGE_PRODUCT_TYPES_AND_ATTRIBUTES",
            "MANAGE_PAGES",
            // Translation webhooks; installations from before it grant it from the app UI
            "MANAGE_TRANSLATIONS",
          ],
          supportUrl: "https://github.com/saleor/apps/discussions",
          tokenTargetUrl: `${apiBaseURL}/api/register`,
          version: packageJson.version,
          webhooks: [
            ...[...appWebhooks, ...translationWebhooks].map((w) =>
              w.getWebhookManifest(apiBaseURL),
            ),
            appDeletedWebhook.getWebhookManifest(apiBaseURL),
          ],
          author: "Saleor Commerce",
          requiredSaleorVersion: ">=3.22 <4",
        };

        return manifest;
      },
    }),
  ),
  loggerContext,
);
