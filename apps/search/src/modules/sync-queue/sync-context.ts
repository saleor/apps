import { type AuthData } from "@saleor/app-sdk/APL";
import { BaseError } from "@saleor/errors";

import { ChannelsDocument } from "../../../generated/graphql";
import { env } from "../../env";
import {
  AlgoliaSearchProvider,
  type DeletionCounter,
} from "../../lib/algolia/algoliaSearchProvider";
import { getAlgoliaConfiguration } from "../../lib/algolia/getAlgoliaConfiguration";
import {
  createShopVersionGatedPurchasabilityFetcher,
  throwOnQueryError,
} from "../../lib/algolia/variants-availability";
import { AlgoliaPageFieldsKeys } from "../../lib/algolia-fields";
import { createInstrumentedGraphqlClient } from "../../lib/create-instrumented-graphql-client";
import { languagesOf } from "../configuration/configuration";

export const AppNotConfiguredError = BaseError.subclass("AppNotConfiguredError", {
  props: { _brand: "AppNotConfiguredError" as const },
});

/** Everything one tenant's run needs: Saleor client, merchant config, channels, Algolia client. */
export const createSyncContext = async (authData: AuthData) => {
  const { settings, errors } = await getAlgoliaConfiguration({ authData });

  if (errors || !settings) {
    throw new BaseError(errors?.[0]?.message ?? "Failed to read the app configuration");
  }

  if (!settings.appConfig) {
    throw new AppNotConfiguredError("App not configured");
  }

  const apiClient = createInstrumentedGraphqlClient({
    saleorApiUrl: authData.saleorApiUrl,
    token: authData.token,
  });
  const channelsResponse = await apiClient.query(ChannelsDocument, {}).toPromise();

  throwOnQueryError(channelsResponse, "channels");

  const channels = channelsResponse.data?.channels ?? [];
  const deletions: DeletionCounter = { records: 0, products: 0 };

  return {
    apiClient,
    channels,
    settings,
    languages: languagesOf(settings),
    appConfig: settings.appConfig,
    deletions,
    /** Set while a bulk sync runs: its final sweep removes what isn't written, see `forBulkSync`. */
    bulkSyncRunId: undefined as number | undefined,
    algolia: createAlgoliaProvider(settings.appConfig, settings, { channels, deletions }),
    fetchPurchasability: createShopVersionGatedPurchasabilityFetcher(apiClient),
  };
};

type Settings = NonNullable<Awaited<ReturnType<typeof getAlgoliaConfiguration>>["settings"]>;
type Channel = { slug: string; currencyCode: string };

const createAlgoliaProvider = (
  appConfig: NonNullable<Settings["appConfig"]>,
  settings: Settings,
  {
    channels,
    syncRunId,
    deletions,
  }: { channels: Channel[]; syncRunId?: number; deletions: DeletionCounter },
) =>
  new AlgoliaSearchProvider({
    appId: appConfig.appId,
    apiKey: appConfig.secretKey,
    indexNamePrefix: appConfig.indexNamePrefix,
    channels,
    hostUrl: env.ALGOLIA_HOST_URL,
    // Batches carry up to 50 products' variants; Algolia's own default write timeout
    timeoutMs: 30_000,
    pageEnabledKeys: settings.pageFieldsMapping?.enabledAlgoliaFields ?? [...AlgoliaPageFieldsKeys],
    languages: languagesOf(settings),
    syncRunId,
    deletions,
  });

/**
 * A bulk sync's view of the tenant: the channels fixed when it started, and an Algolia client that
 * stamps every record with the sync's run ID.
 */
export const forBulkSync = (
  ctx: SyncContext,
  { channels, syncRunId }: { channels: Channel[]; syncRunId: number },
): SyncContext => ({
  ...ctx,
  channels,
  bulkSyncRunId: syncRunId,
  algolia: createAlgoliaProvider(ctx.appConfig, ctx.settings, {
    channels,
    syncRunId,
    deletions: ctx.deletions,
  }),
});

export type SyncContext = Awaited<ReturnType<typeof createSyncContext>>;
