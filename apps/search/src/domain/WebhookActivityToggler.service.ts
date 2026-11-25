import { type Client, type OperationResult } from "urql";

import {
  DisableWebhookDocument,
  EnableWebhookDocument,
  FetchOwnWebhooksDocument,
} from "../../generated/graphql";
import { createLogger } from "../lib/logger";
import { createTraceEffect } from "../lib/trace-effect";

const logger = createLogger("WebhookActivityTogglerService");

export interface IWebhooksActivityClient {
  fetchAppWebhooksIDs(id: string): Promise<string[]>;
  enableSingleWebhook(id: string): Promise<void>;
  disableSingleWebhook(id: string): Promise<void>;
}

export interface IWebhookActivityTogglerService {
  enableOwnWebhooks(): Promise<void>;
  disableOwnWebhooks(): Promise<void>;
}

class WebhooksActivityClient implements IWebhooksActivityClient {
  private traceFetchWebhooks = createTraceEffect({ name: "Saleor fetchOwnWebhooks" });
  private traceEnableWebhook = createTraceEffect({ name: "Saleor enableWebhook" });
  private traceDisableWebhook = createTraceEffect({ name: "Saleor disableWebhook" });

  constructor(private client: Pick<Client, "query" | "mutation">) {}

  private handleOperationFailure(r: OperationResult) {
    if (r.error || !r.data) {
      logger.warn("Webhook operation failed", {
        error: r.error,
      });
      throw new Error("Webhook operation failed");
    }
  }

  fetchAppWebhooksIDs(id: string) {
    return this.traceFetchWebhooks(
      () => this.client.query(FetchOwnWebhooksDocument, { id }).toPromise(),
      { appId: id },
    ).then((r) => {
      this.handleOperationFailure(r);

      if (!r.data?.app?.webhooks) {
        throw new Error("Webhooks not registered for app, something is wrong");
      }

      return r.data?.app?.webhooks?.map((w) => w.id);
    });
  }

  enableSingleWebhook(id: string): Promise<void> {
    return this.traceEnableWebhook(
      () => this.client.mutation(EnableWebhookDocument, { id }).toPromise(),
      { webhookId: id },
    ).then((r) => {
      this.handleOperationFailure(r);

      return undefined;
    });
  }

  disableSingleWebhook(id: string): Promise<void> {
    return this.traceDisableWebhook(
      () => this.client.mutation(DisableWebhookDocument, { id }).toPromise(),
      { webhookId: id },
    ).then((r) => {
      this.handleOperationFailure(r);

      return undefined;
    });
  }
}

export class WebhookActivityTogglerService implements IWebhookActivityTogglerService {
  /**
   * Extracted separate client for easier testing without touching graphQL
   */
  private webhooksClient: IWebhooksActivityClient;

  constructor(
    private ownAppId: string,
    private client: Pick<Client, "query" | "mutation">,
    options?: {
      WebhooksClient: IWebhooksActivityClient;
    },
  ) {
    this.webhooksClient = options?.WebhooksClient ?? new WebhooksActivityClient(this.client);
  }

  async enableOwnWebhooks() {
    const webhooksIds = await this.webhooksClient.fetchAppWebhooksIDs(this.ownAppId);

    logger.info("Enabling own webhooks", { webhooksIds: webhooksIds });

    if (!webhooksIds) {
      throw new Error("Failed fetching webhooks");
    }

    await Promise.all(webhooksIds.map((id) => this.webhooksClient.enableSingleWebhook(id)));
  }

  async disableOwnWebhooks() {
    const webhooksIds = await this.webhooksClient.fetchAppWebhooksIDs(this.ownAppId);

    logger.info("Disabling own webhooks", { webhooksIds: webhooksIds });

    await Promise.all(webhooksIds.map((id) => this.webhooksClient.disableSingleWebhook(id)));
  }
}
