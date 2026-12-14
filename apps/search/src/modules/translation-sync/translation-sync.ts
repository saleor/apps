import { type WebhookManifest } from "@saleor/app-sdk/types";
import { createAppWebhook } from "@saleor/webhook-utils";
import { type Client } from "urql";

import { TranslationSyncStatusDocument } from "../../../generated/graphql";
import { translationWebhooks } from "../../../webhooks";

export const TRANSLATIONS_PERMISSION = "MANAGE_TRANSLATIONS";

export type TranslationSyncStatus = { hasPermission: boolean; hasWebhooks: boolean };

type AppState = {
  permissions?: Array<{ code: string }> | null;
  webhooks?: Array<{ name?: string | null; isActive: boolean; targetUrl: string }> | null;
};

/**
 * Translation webhooks the app should register now: none without MANAGE_TRANSLATIONS (Saleor would
 * never call them), and only the ones it doesn't have yet. Their URL and active state follow the
 * app's existing webhooks, which are all on or all off together.
 */
export const planTranslationWebhooks = (
  app: AppState,
): { status: TranslationSyncStatus; toCreate: WebhookManifest[] } => {
  const webhooks = app.webhooks ?? [];
  const hasPermission = (app.permissions ?? []).some(
    ({ code }) => code === TRANSLATIONS_PERMISSION,
  );
  const missing = translationWebhooks.filter(
    (definition) => !webhooks.some(({ name }) => name === definition.name),
  );
  const existing = webhooks.find(({ targetUrl }) => targetUrl.includes("/api/webhooks/"));

  if (!hasPermission || missing.length === 0 || !existing) {
    return { status: { hasPermission, hasWebhooks: missing.length === 0 }, toCreate: [] };
  }

  const baseUrl = existing.targetUrl.slice(0, existing.targetUrl.indexOf("/api/webhooks/"));
  const isActive = webhooks.some((webhook) => webhook.isActive);

  return {
    status: { hasPermission, hasWebhooks: false },
    toCreate: missing.map((definition) => ({
      ...definition.getWebhookManifest(baseUrl),
      isActive,
    })),
  };
};

type SaleorClient = Pick<Client, "query" | "mutation">;

const fetchAppState = async (client: SaleorClient): Promise<AppState> => {
  const { data, error } = await client.query(TranslationSyncStatusDocument, {}).toPromise();

  if (error || !data?.app) {
    throw new Error("Failed to fetch the app's permissions", { cause: error });
  }

  return data.app;
};

export const getTranslationSyncStatus = async (client: SaleorClient) =>
  planTranslationWebhooks(await fetchAppState(client)).status;

/** Registers the missing translation webhooks once the permission is granted. Safe to repeat. */
export const enableTranslationSync = async (
  client: SaleorClient,
): Promise<TranslationSyncStatus> => {
  const { status, toCreate } = planTranslationWebhooks(await fetchAppState(client));

  for (const { asyncEvents, syncEvents, isActive, name, targetUrl, query } of toCreate) {
    await createAppWebhook({
      client: client as Client,
      input: {
        asyncEvents: asyncEvents as never,
        syncEvents: syncEvents as never,
        isActive,
        name,
        targetUrl,
        query,
      },
    });
  }

  return { ...status, hasWebhooks: status.hasWebhooks || toCreate.length > 0 };
};
