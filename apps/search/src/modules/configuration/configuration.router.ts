import { fetchAllPages } from "@saleor/apps-shared/fetch-all-pages";
import { TRPCError } from "@trpc/server";
import { err, ok } from "neverthrow";
import { after } from "next/server";

import { ChannelsDocument, PageTypesDataDocument } from "../../../generated/graphql";
import { WebhookActivityTogglerService } from "../../domain/WebhookActivityToggler.service";
import { algoliaCredentialsVerifier } from "../../lib/algolia/algolia-credentials-verifier";
import { AlgoliaErrorParser } from "../../lib/algolia/algolia-error-parser";
import { AlgoliaSearchProvider } from "../../lib/algolia/algoliaSearchProvider";
import { AlgoliaPageFieldsKeys } from "../../lib/algolia-fields";
import { createLogger } from "../../lib/logger";
import { createSettingsManager } from "../../lib/metadata";
import { createTraceEffect } from "../../lib/trace-effect";
import { SearchProblemReporter } from "../app-problems";
import { protectedClientProcedure } from "../trpc/protected-client-procedure";
import { router } from "../trpc/trpc-server";
import { AppConfigMetadataManager } from "./app-config-metadata-manager";
import {
  ConnectionInputSchema,
  FieldsConfigSchema,
  PageTypesFilterSchema,
  toClientAppConfig,
} from "./configuration";
import { fetchLegacyConfiguration } from "./legacy-configuration";

const logger = createLogger("configuration.router");

const traceGetMetadata = createTraceEffect({ name: "Saleor getAppMetadata" });
const traceSetMetadata = createTraceEffect({ name: "Saleor setAppMetadata" });
const traceGetLegacyMetadata = createTraceEffect({ name: "Saleor getLegacyMetadata" });
const traceFetchChannels = createTraceEffect({ name: "Saleor fetchChannels" });

export const configurationRouter = router({
  getConfig: protectedClientProcedure.query(async ({ ctx }) => {
    const settingsManager = createSettingsManager(ctx.apiClient, ctx.appId);

    /**
     * Backwards compatibility
     */
    const domain = new URL(ctx.saleorApiUrl).host;

    const config = await traceGetMetadata(
      () => new AppConfigMetadataManager(settingsManager).get(ctx.saleorApiUrl),
      { saleorApiUrl: ctx.saleorApiUrl },
    );

    /**
     * Verify if config is filled with data - by default its null
     */
    if (config.getConfig()) {
      return toClientAppConfig(config.getConfig());
    } else {
      /**
       * Otherwise fetch legacy config from old metadata keys
       */
      const data = await traceGetLegacyMetadata(
        () => fetchLegacyConfiguration(settingsManager, domain),
        { domain },
      );

      if (data) {
        config.setAlgoliaSettings(data);
      }

      return toClientAppConfig(config.getConfig());
    }
  }),
  setConnectionConfig: protectedClientProcedure
    .input(ConnectionInputSchema)
    .mutation(async ({ input, ctx }) => {
      const settingsManager = createSettingsManager(ctx.apiClient, ctx.appId);

      const configManager = new AppConfigMetadataManager(settingsManager);

      const config = await traceGetMetadata(() => configManager.get(ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });

      const secretKey = input.secretKey ?? config.getConfig().appConfig?.secretKey;

      if (!secretKey) {
        throw new TRPCError({ code: "BAD_REQUEST", message: "Enter the Write API Key" });
      }

      try {
        logger.info("Will ping Algolia");

        await algoliaCredentialsVerifier.verifyCredentials({
          apiKey: secretKey,
          appId: input.appId,
        });

        logger.info("Algolia connection is ok. Will save settings");

        config.setAlgoliaSettings({ ...input, secretKey });

        await traceSetMetadata(() => configManager.set(config, ctx.saleorApiUrl), {
          saleorApiUrl: ctx.saleorApiUrl,
        });

        logger.info("Settings set successfully");

        const webhooksToggler = new WebhookActivityTogglerService(ctx.appId, ctx.apiClient);

        await webhooksToggler.enableOwnWebhooks();

        logger.info("Webhooks enabled");

        const problemReporter = new SearchProblemReporter(ctx.apiClient);

        await problemReporter.clearAuthProblems();
      } catch (e) {
        logger.warn("Failed to check Algolia credentials", {
          error: e,
        });

        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Can't save Algolia config, check credentials",
        });
      }

      return null;
    }),
  setFieldsMappingConfig: protectedClientProcedure
    .input(FieldsConfigSchema)
    .mutation(async ({ ctx, input }) => {
      const settingsManager = createSettingsManager(ctx.apiClient, ctx.appId);
      const configManager = new AppConfigMetadataManager(settingsManager);

      const config = await traceGetMetadata(() => configManager.get(ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });

      config.setFieldsMapping(input.enabledAlgoliaFields);

      await traceSetMetadata(() => configManager.set(config, ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });
    }),
  setPageFieldsMappingConfig: protectedClientProcedure
    .meta({ requiredClientPermissions: ["MANAGE_PAGES"] })
    .input(FieldsConfigSchema)
    .mutation(async ({ ctx, input }) => {
      const settingsManager = createSettingsManager(ctx.apiClient, ctx.appId);
      const configManager = new AppConfigMetadataManager(settingsManager);

      const config = await traceGetMetadata(() => configManager.get(ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });

      config.setPageFieldsMapping(input.enabledAlgoliaFields);

      await traceSetMetadata(() => configManager.set(config, ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });
    }),
  getPageTypes: protectedClientProcedure
    .meta({ requiredClientPermissions: ["MANAGE_PAGES"] })
    .query(async ({ ctx }) => {
      const pageTypes = await fetchAllPages({
        fetchPage: async (after) => {
          const { data, error } = await ctx.apiClient
            .query(PageTypesDataDocument, { first: 100, after })
            .toPromise();

          return error ? err(error) : ok(data?.pageTypes);
        },
      });

      if (pageTypes.isErr()) {
        throw pageTypes.error;
      }

      return pageTypes.value.map(({ id, name, slug }) => ({ id, name, slug }));
    }),
  setPageTypesFilter: protectedClientProcedure
    .meta({ requiredClientPermissions: ["MANAGE_PAGES"] })
    .input(PageTypesFilterSchema)
    .mutation(async ({ ctx, input }) => {
      const settingsManager = createSettingsManager(ctx.apiClient, ctx.appId);
      const configManager = new AppConfigMetadataManager(settingsManager);

      const config = await traceGetMetadata(() => configManager.get(ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });

      config.setPageTypesFilter(input.pageTypeIds);

      await traceSetMetadata(() => configManager.set(config, ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      });
    }),
  /** Checks the saved credentials against Algolia. */
  testConnection: protectedClientProcedure.mutation(async ({ ctx }) => {
    const configManager = new AppConfigMetadataManager(
      createSettingsManager(ctx.apiClient, ctx.appId),
    );
    const config = await traceGetMetadata(() => configManager.get(ctx.saleorApiUrl), {
      saleorApiUrl: ctx.saleorApiUrl,
    });
    const appConfig = config.getConfig().appConfig;

    if (!appConfig) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Configure Algolia first" });
    }

    try {
      await algoliaCredentialsVerifier.verifyCredentials({
        appId: appConfig.appId,
        apiKey: appConfig.secretKey,
      });
    } catch (error) {
      logger.info("Algolia connection test failed", { error });

      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Algolia rejected the saved Application ID or API key",
      });
    }
  }),
  /** Turns the app's webhooks back on after Saleor disabled them. */
  enableWebhooks: protectedClientProcedure.mutation(async ({ ctx }) => {
    await new WebhookActivityTogglerService(ctx.appId, ctx.apiClient).enableOwnWebhooks();
    logger.info("Webhooks enabled by the merchant");
  }),
  /** Applies the recommended settings to every index. Only on the merchant's explicit request. */
  setupIndices: protectedClientProcedure.mutation(async ({ ctx }) => {
    const configManager = new AppConfigMetadataManager(
      createSettingsManager(ctx.apiClient, ctx.appId),
    );
    const [config, channelsResponse] = await Promise.all([
      traceGetMetadata(() => configManager.get(ctx.saleorApiUrl), {
        saleorApiUrl: ctx.saleorApiUrl,
      }),
      traceFetchChannels(() => ctx.apiClient.query(ChannelsDocument, {}).toPromise(), {
        saleorApiUrl: ctx.saleorApiUrl,
      }),
    ]);
    const configData = config.getConfig();

    if (!configData.appConfig) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Configure Algolia first" });
    }

    const algolia = new AlgoliaSearchProvider({
      appId: configData.appConfig.appId,
      apiKey: configData.appConfig.secretKey,
      indexNamePrefix: configData.appConfig.indexNamePrefix,
      channels: channelsResponse.data?.channels ?? [],
      pageEnabledKeys: configData.pageFieldsMapping?.enabledAlgoliaFields ?? [
        ...AlgoliaPageFieldsKeys,
      ],
    });

    const problemReporter = new SearchProblemReporter(ctx.apiClient);

    try {
      await algolia.updateIndicesSettings();
      logger.info("Indices updated");
      // Settings were written, so the credentials work and index setup succeeded
      after(() => problemReporter.clearAuthProblems());
    } catch (error) {
      logger.warn("Failed to update Algolia indices", { error });
      after(() =>
        AlgoliaErrorParser.isAuthError(error)
          ? problemReporter.reportAuthErrorAndDisableWebhooks(ctx.appId)
          : problemReporter.reportIndexSetupFailed(),
      );

      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Failed to update Algolia indices",
      });
    }
  }),
});
