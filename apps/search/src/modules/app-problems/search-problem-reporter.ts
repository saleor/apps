import { AppProblemsReporter } from "@saleor/app-problems";
import { type Client } from "urql";

import { WebhookActivityTogglerService } from "../../domain/WebhookActivityToggler.service";
import { type RecordTooLargeEntity } from "../../lib/algolia/algolia-error-parser";
import { createLogger } from "../../lib/logger";
import { type BulkSyncType } from "../sync-queue/sync-queue-repository";

const logger = createLogger("SearchProblemReporter");

export const PROBLEM_KEYS = {
  algoliaAuthError: "algolia-auth-error",
  algoliaRecordTooLarge: "algolia-record-too-large",
  algoliaIndexSetupFailed: "algolia-index-setup-failed",
  algoliaInvalidAppId: "algolia-invalid-app-id",
  bulkSyncFailed: (type: BulkSyncType) => `algolia-bulk-sync-failed:${type.toLowerCase()}`,
} as const;

const BULK_SYNC_LABELS: Record<BulkSyncType, string> = {
  PRODUCT: "products",
  CATEGORY: "categories",
  PAGE: "pages",
};

export class SearchProblemReporter {
  private reporter: AppProblemsReporter;
  private client: Client;

  constructor(client: Client) {
    this.client = client;
    this.reporter = new AppProblemsReporter(client);
  }

  async reportAuthErrorAndDisableWebhooks(appId: string): Promise<void> {
    try {
      const result = await this.reporter.reportProblem({
        key: PROBLEM_KEYS.algoliaAuthError,
        criticalThreshold: 1,
        message:
          "Algolia API key is invalid or expired. Product indexing will fail until valid credentials are configured. The app's webhooks were turned off. Update your Algolia credentials in the Search App settings to turn them back on.",
      });

      if (result.isErr()) {
        logger.warn("Failed to report auth error problem", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to report auth error problem - API not available", { error: e });
    }

    await this.disableWebhooks(appId);
  }

  async reportRecordTooLarge(entity: RecordTooLargeEntity): Promise<void> {
    const entityInfo =
      entity.type === "product_variant"
        ? `Product variant ${entity.variantId}`
        : entity.type === "category"
        ? `Category ${entity.categoryId}`
        : `Page ${entity.pageId}`;

    try {
      const result = await this.reporter.reportProblem({
        key: PROBLEM_KEYS.algoliaRecordTooLarge,
        message: `${entityInfo} exceeds Algolia's record size limit. Go to Search App settings and turn off large fields in 'Product records' or the page fields under 'Pages' (e.g. description, metadata, media) to reduce record size. https://www.algolia.com/doc/guides/scaling/algolia-service-limits`,
      });

      if (result.isErr()) {
        logger.warn("Failed to report record too large problem", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to report record too large problem - API not available", { error: e });
    }
  }

  async reportIndexSetupFailed(): Promise<void> {
    try {
      const result = await this.reporter.reportProblem({
        key: PROBLEM_KEYS.algoliaIndexSetupFailed,
        criticalThreshold: 1,
        message:
          "Failed to update Algolia index settings. Search results may not be configured correctly. Please verify your Algolia credentials and try updating indices again.",
      });

      if (result.isErr()) {
        logger.warn("Failed to report index setup failure problem", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to report index setup failure problem - API not available", {
        error: e,
      });
    }
  }

  async reportInvalidAppIdAndDisableWebhooks(appId: string): Promise<void> {
    try {
      const result = await this.reporter.reportProblem({
        key: PROBLEM_KEYS.algoliaInvalidAppId,
        criticalThreshold: 1,
        message:
          "Algolia Application ID does not exist. The app's webhooks were turned off. Correct the Algolia Application ID in the Search App settings to turn them back on.",
      });

      if (result.isErr()) {
        logger.warn("Failed to report invalid app ID problem", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to report invalid app ID problem - API not available", { error: e });
    }

    await this.disableWebhooks(appId);
  }

  /**
   * Stops Saleor from sending events that would fail anyway. The app can't call appDeactivate on
   * itself (needs MANAGE_APPS), but it can update its own webhooks. Saving valid settings turns
   * them back on.
   */
  private async disableWebhooks(appId: string): Promise<void> {
    try {
      await new WebhookActivityTogglerService(appId, this.client).disableOwnWebhooks();
    } catch (e) {
      logger.warn("Failed to disable webhooks", { error: e });
    }
  }

  async reportBulkSyncFailed(type: BulkSyncType): Promise<void> {
    try {
      const result = await this.reporter.reportProblem({
        key: PROBLEM_KEYS.bulkSyncFailed(type),
        criticalThreshold: 1,
        message: `Syncing all ${BULK_SYNC_LABELS[type]} to Algolia failed repeatedly and was stopped, so some of them may be missing or outdated in search. Changes made in Saleor still sync. Start the sync again in the Search App; if it fails again, check that Algolia is reachable and its plan limits aren't exceeded.`,
      });

      if (result.isErr()) {
        logger.warn("Failed to report bulk sync failure problem", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to report bulk sync failure problem - API not available", { error: e });
    }
  }

  async clearBulkSyncFailed(type: BulkSyncType): Promise<void> {
    try {
      const result = await this.reporter.clearProblems([PROBLEM_KEYS.bulkSyncFailed(type)]);

      if (result.isErr()) {
        logger.warn("Failed to clear bulk sync failure problem", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to clear bulk sync failure problem - API not available", { error: e });
    }
  }

  async clearAuthProblems(): Promise<void> {
    try {
      const result = await this.reporter.clearProblems([
        PROBLEM_KEYS.algoliaAuthError,
        PROBLEM_KEYS.algoliaIndexSetupFailed,
      ]);

      if (result.isErr()) {
        logger.warn("Failed to clear auth problems", { error: result.error });
      }
    } catch (e) {
      logger.warn("Failed to clear auth problems - API not available", { error: e });
    }
  }
}
