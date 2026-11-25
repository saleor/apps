import { type NextAppRouterProtectedHandler } from "@saleor/app-sdk/handlers/next-app-router";
import { type Client } from "urql";

import { FetchOwnWebhooksDocument, type OwnWebhookFragment } from "../../../../generated/graphql";
import { createLogger } from "../../../lib/logger";
import { createTraceEffect } from "../../../lib/trace-effect";

const logger = createLogger("webhooksStatusHandler");

const traceFetchWebhooks = createTraceEffect({ name: "Saleor fetchOwnWebhooks" });

/**
 * Simple dependency injection - factory injects all services, in tests everything can be configured without mocks
 */
type FactoryProps = {
  graphqlClientFactory: (saleorApiUrl: string, token: string) => Pick<Client, "query" | "mutation">;
};

export type WebhooksStatusResponse = {
  webhooks: OwnWebhookFragment[];
};

export const webhooksStatusHandlerFactory =
  ({ graphqlClientFactory }: FactoryProps): NextAppRouterProtectedHandler =>
  async (_req, { authData }) => {
    /**
     * Initialize services
     */
    const client = graphqlClientFactory(authData.saleorApiUrl, authData.token);

    logger.info("Fetched settings");

    try {
      logger.info("Will fetch Webhooks from Saleor");

      const result = await traceFetchWebhooks(
        () => client.query(FetchOwnWebhooksDocument, { id: authData.appId }).toPromise(),
        { appId: authData.appId },
      );
      const webhooks = result.data?.app?.webhooks;

      if (!webhooks) {
        // The app may have been disabled or uninstalled in Saleor meanwhile
        logger.warn("Failed to fetch webhooks from Saleor - webhooks missing", {
          error: result.error,
        });

        return new Response("Internal server error", { status: 500 });
      }

      return Response.json({ webhooks } satisfies WebhooksStatusResponse);
    } catch (e) {
      logger.warn("Failed to fetch webhooks from Saleor - unhandled", { error: e });

      return new Response("Internal server error", { status: 500 });
    }
  };
