import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { useHasPermission } from "../../lib/use-has-permission";
import { useWebhooksStatus } from "../../lib/useWebhooksStatus";
// `import type`: the repository is server-only and must not reach the browser bundle
import type { BulkSyncType } from "../../modules/sync-queue/sync-queue-repository";
import { trpcClient } from "../../modules/trpc/trpc-client";
import { ConfigurationView, type ConnectionTestState } from "./configuration.view";
import { type ConfigurationFormValues, enabledKeys, type FormGroup } from "./configuration-form";

const POLL_WHILE_SYNCING_MS = 5_000;
/** Keeps "Waiting changes" and "Last update sent" fresh while the page is open. */
const POLL_IDLE_MS = 30_000;

export const ConfigurationPage = () => {
  const utils = trpcClient.useUtils();
  const queryClient = useQueryClient();
  const { notifyError, notifySuccess } = useDashboardNotification();
  const canManagePages = useHasPermission("MANAGE_PAGES");
  const [connectionTest, setConnectionTest] = useState<ConnectionTestState>("idle");

  const config = trpcClient.configuration.getConfig.useQuery();
  const pageTypes = trpcClient.configuration.getPageTypes.useQuery(undefined, {
    enabled: canManagePages,
  });
  const syncStatus = trpcClient.bulkSync.status.useQuery(undefined, {
    enabled: Boolean(config.data?.appConfig),
    refetchInterval: (status) =>
      status && Object.values(status.types).some((type) => type.status !== "idle")
        ? POLL_WHILE_SYNCING_MS
        : POLL_IDLE_MS,
  });
  const webhooks = useWebhooksStatus();

  const setConnection = trpcClient.configuration.setConnectionConfig.useMutation();
  const setProductFields = trpcClient.configuration.setFieldsMappingConfig.useMutation();
  const setPageTypes = trpcClient.configuration.setPageTypesFilter.useMutation();
  const setPageFields = trpcClient.configuration.setPageFieldsMappingConfig.useMutation();

  const startSync = trpcClient.bulkSync.start.useMutation({
    onSuccess: () => utils.bulkSync.status.invalidate(),
    onError: () => notifyError("Failed to start the sync"),
  });
  const testConnection = trpcClient.configuration.testConnection.useMutation({
    onMutate: () => setConnectionTest("loading"),
    onSuccess: () => setConnectionTest("passed"),
    onError: (error) => {
      setConnectionTest("failed");
      notifyError("Connection failed", error.message);
    },
  });
  const enableWebhooks = trpcClient.configuration.enableWebhooks.useMutation({
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["webhooks-status"] });
      notifySuccess("Live updates are back on");
    },
    onError: () => notifyError("Failed to turn webhooks back on"),
  });
  const applyIndexSettings = trpcClient.configuration.setupIndices.useMutation({
    onSuccess: () => notifySuccess("Index settings applied"),
    onError: () => notifyError("Failed to apply index settings"),
  });

  /** Groups save one after another: the connection first, since the rest is useless without it. */
  const save = async (values: ConfigurationFormValues, changed: FormGroup[]) => {
    try {
      if (changed.includes("connection")) {
        await setConnection.mutateAsync({
          appId: values.connection.appId.trim(),
          secretKey: values.connection.secretKey.trim() || undefined,
          indexNamePrefix: values.connection.indexNamePrefix.trim() || undefined,
        });
        setConnectionTest("idle");
      }
      if (changed.includes("productFields")) {
        await setProductFields.mutateAsync({
          enabledAlgoliaFields: enabledKeys(values.productFields),
        });
      }
      if (changed.includes("pageTypeIds")) {
        await setPageTypes.mutateAsync({ pageTypeIds: values.pageTypeIds });
      }
      if (changed.includes("pageFields")) {
        await setPageFields.mutateAsync({ enabledAlgoliaFields: enabledKeys(values.pageFields) });
      }

      return true;
    } catch (error) {
      notifyError(
        "Could not save the configuration",
        error instanceof Error ? error.message : undefined,
      );

      return false;
    } finally {
      // Also after a partial failure: groups saved before it are saved
      await Promise.all([
        utils.configuration.getConfig.invalidate(),
        changed.includes("connection")
          ? queryClient.invalidateQueries({ queryKey: ["webhooks-status"] })
          : undefined,
      ]);
    }
  };

  return (
    <ConfigurationView
      config={config.data}
      pageTypes={pageTypes.data}
      canManagePages={canManagePages}
      syncStatus={syncStatus.data}
      liveUpdates={webhooks.data?.webhooks.every((webhook) => webhook.isActive)}
      connectionTest={connectionTest}
      enablingWebhooks={enableWebhooks.isLoading}
      applyingIndexSettings={applyIndexSettings.isLoading}
      onSave={save}
      onStartSync={(type: BulkSyncType) => startSync.mutate({ type })}
      onTestConnection={() => testConnection.mutate()}
      onEnableWebhooks={() => enableWebhooks.mutate()}
      onApplyIndexSettings={() => applyIndexSettings.mutate()}
    />
  );
};
