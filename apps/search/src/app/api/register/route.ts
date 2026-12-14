import { createAppRegisterHandler } from "@saleor/app-sdk/handlers/next-app-router";
import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";
import { createLogger } from "src/lib/logger";

import { saleorApp } from "../../../../saleor-app";
import { env } from "../../../env";
import { APP_IDENTIFIER } from "../../../lib/app-identifier";
import { loggerContext } from "../../../lib/logger-context";

const logger = createLogger("createAppRegisterHandler");
const allowedUrlsPattern = env.ALLOWED_DOMAIN_PATTERN;

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    createAppRegisterHandler({
      apl: saleorApp.apl,
      appIdentifier: APP_IDENTIFIER,
      /**
       * Prohibit installation from Saleor other than specified by the regex.
       * Regex source is ENV so if ENV is not set, all installations will be allowed.
       */
      allowedSaleorUrls: [
        (url) => {
          if (allowedUrlsPattern) {
            // we don't escape the pattern because it's not user input - it's an ENV variable controlled by us
            const regex = new RegExp(allowedUrlsPattern);

            const checkResult = regex.test(url);

            if (!checkResult) {
              logger.warn("Blocked installation attempt from disallowed Saleor instance", {
                saleorApiUrl: url,
              });
            }

            return checkResult;
          }

          return true;
        },
      ],
      onAplSetFailed: async (_req, context) => {
        logger.error("Failed to set APL", {
          saleorApiUrl: context.authData.saleorApiUrl,
          error: context.error,
        });
      },
      onAuthAplSaved: async (_req, context) => {
        logger.info("App configuration set up successfully", {
          saleorApiUrl: context.authData.saleorApiUrl,
        });
      },
    }),
  ),
  loggerContext,
);
