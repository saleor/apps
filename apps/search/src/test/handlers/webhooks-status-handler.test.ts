import { type NextAppRouterProtectedHandler } from "@saleor/app-sdk/handlers/next-app-router";
import { type SettingsManager } from "@saleor/app-sdk/settings-manager";
import { NextRequest } from "next/server";
import { type Client, type OperationResult } from "urql";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { type FetchOwnWebhooksQuery } from "../../../generated/graphql";
import { webhooksStatusHandlerFactory } from "../../app/api/webhooks-status/handler";
import { type IWebhookActivityTogglerService } from "../../domain/WebhookActivityToggler.service";
import { AppConfig } from "../../modules/configuration/configuration";

/**
 * Context provided from ProtectedApiHandler to handler body
 */
const mockWebhookContext = {
  authData: {
    appId: "app-id",
    domain: "domain.saleor.io",
    token: "token",
    saleorApiUrl: "https://domain.saleor.io/graphql",
  },
  baseUrl: "localhost:3000",
};

const appWebhooksResponseData: Pick<OperationResult<FetchOwnWebhooksQuery, any>, "data"> = {
  data: {
    app: {
      id: "appID",
      webhooks: [
        {
          id: "w1",
          isActive: true,
        },
      ],
    },
  },
};

describe("webhooksStatusHandler", () => {
  const client: Pick<Client, "query" | "mutation"> = {
    query: vi.fn(),
    mutation: vi.fn(),
  };

  const webhooksTogglerServiceMock: IWebhookActivityTogglerService = {
    enableOwnWebhooks: vi.fn(),
    disableOwnWebhooks: vi.fn(),
  };

  const settingsManagerMock: SettingsManager = {
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  };

  let handler: NextAppRouterProtectedHandler;

  beforeEach(() => {
    vi.resetAllMocks();

    handler = webhooksStatusHandlerFactory({
      graphqlClientFactory: () => client,
    });

    // @ts-expect-error mocking the request for testing
    vi.mocked(client.query).mockImplementationOnce(() => {
      return {
        async toPromise() {
          return appWebhooksResponseData;
        },
      };
    });
  });

  it("Returns webhooks if Algolia credentials are valid", async function () {
    const validConfig = new AppConfig();

    validConfig.setAlgoliaSettings({
      appId: "asd",
      secretKey: "asddsada",
      indexNamePrefix: "test",
    });

    vi.mocked(settingsManagerMock.get).mockImplementation(() => {
      return Promise.resolve(validConfig.serialize());
    });

    const req = new NextRequest("http://localhost:3000/api/webhooks-status");

    // @ts-expect-error mocking the request for testing
    const res = await handler(req, mockWebhookContext);

    expect(res.status).toBe(200);
  });
});
