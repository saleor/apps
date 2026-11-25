import { createProtectedHandler } from "@saleor/app-sdk/handlers/next-app-router";
import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";

import { saleorApp } from "../../../../saleor-app";
import { createInstrumentedGraphqlClient } from "../../../lib/create-instrumented-graphql-client";
import { loggerContext } from "../../../lib/logger-context";
import { webhooksStatusHandlerFactory } from "./handler";

export const GET = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(
    createProtectedHandler(
      webhooksStatusHandlerFactory({
        graphqlClientFactory(saleorApiUrl: string, token: string) {
          return createInstrumentedGraphqlClient({
            saleorApiUrl,
            token,
          });
        },
      }),
      saleorApp.apl,
      ["MANAGE_APPS"],
    ),
  ),
  loggerContext,
);
