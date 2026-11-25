import { type Client } from "urql";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  type IWebhooksActivityClient,
  WebhookActivityTogglerService,
} from "./WebhookActivityToggler.service";

describe("WebhookActivityTogglerService", function () {
  let mockWebhooksClient: IWebhooksActivityClient;
  let service: WebhookActivityTogglerService;

  beforeEach(() => {
    mockWebhooksClient = {
      enableSingleWebhook: vi.fn(),
      disableSingleWebhook: vi.fn(),
      fetchAppWebhooksIDs: vi.fn(),
    };

    service = new WebhookActivityTogglerService("ID", {} as Client, {
      WebhooksClient: mockWebhooksClient,
    });
  });

  describe("enableOwnWebhooks", () => {
    it("Calls enable single webhooks procedures for each webhook fetched from API client", async () => {
      vi.mocked(mockWebhooksClient.fetchAppWebhooksIDs).mockImplementationOnce(async () => [
        "w1",
        "w2",
        "w3",
      ]);

      await service.enableOwnWebhooks();

      expect(mockWebhooksClient.fetchAppWebhooksIDs).toHaveBeenCalled();
      expect(mockWebhooksClient.enableSingleWebhook).toHaveBeenCalledTimes(3);
      expect(mockWebhooksClient.enableSingleWebhook).toHaveBeenNthCalledWith(1, "w1");
      expect(mockWebhooksClient.enableSingleWebhook).toHaveBeenNthCalledWith(2, "w2");
      expect(mockWebhooksClient.enableSingleWebhook).toHaveBeenNthCalledWith(3, "w3");
    });
  });

  describe("disableOwnWebhooks", () => {
    it("disables each webhook fetched from API client", async () => {
      vi.mocked(mockWebhooksClient.fetchAppWebhooksIDs).mockResolvedValueOnce(["w1", "w2"]);

      await service.disableOwnWebhooks();

      expect(mockWebhooksClient.disableSingleWebhook).toHaveBeenCalledTimes(2);
      expect(mockWebhooksClient.disableSingleWebhook).toHaveBeenNthCalledWith(1, "w1");
      expect(mockWebhooksClient.disableSingleWebhook).toHaveBeenNthCalledWith(2, "w2");
      expect(mockWebhooksClient.enableSingleWebhook).not.toHaveBeenCalled();
    });
  });
});
