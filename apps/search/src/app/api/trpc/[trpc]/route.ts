import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

import { loggerContext } from "../../../../lib/logger-context";
import { appRouter } from "../../../../modules/trpc/trpc-app-router";
import { createTrpcContext } from "../../../../modules/trpc/trpc-context";

const handler = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter((req) =>
    fetchRequestHandler({
      endpoint: "/api/trpc",
      req,
      router: appRouter,
      createContext: createTrpcContext,
    }),
  ),
  loggerContext,
);

export { handler as GET, handler as POST };
