import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { TextLink } from "@saleor/apps-ui";
import { AppPageShell, Callout, SettingsFieldStack, Skeleton } from "@saleor/apps-ui-next";
import { Text } from "@saleor/macaw-ui";
import { type NextPage } from "next";
import { useRouter } from "next/router";

import { trpcClient } from "@/modules/trpc/trpc-client";
import { AtobaraiLegend } from "@/modules/ui/atobarai-legend";
import { AtobaraiSetupCard } from "@/modules/ui/atobarai-setup-card";
import { ChannelsSection } from "@/modules/ui/channels-section";
import { ConfigsSection } from "@/modules/ui/configs-section";
import { useHasAppAccess } from "@/modules/ui/use-has-app-access";

const DOCS_URL = "https://docs.saleor.io/developer/app-store/apps/np-atobarai/overview";

const SectionsSkeleton = () => (
  <SettingsFieldStack>
    {[0, 1, 2].map((index) => (
      <Skeleton key={index} display="block" __height="3rem" __width="100%" borderRadius={2} />
    ))}
  </SettingsFieldStack>
);

/** Loading, error and loaded states of the page; the shell around them stays put. */
const ConfigPageContent = () => {
  const { haveAccessToApp, isReady } = useHasAppAccess();
  const router = useRouter();
  const { notifyError, notifySuccess } = useDashboardNotification();

  const channelsQuery = trpcClient.appConfig.fetchChannels.useQuery(undefined, {
    refetchOnMount: "always",
  });
  const configsQuery = trpcClient.appConfig.getConfigsList.useQuery(undefined, {
    refetchOnMount: "always",
  });
  const mappingQuery = trpcClient.appConfig.channelsConfigsMapping.useQuery(undefined, {
    refetchOnMount: "always",
  });

  const removeConfig = trpcClient.appConfig.removeConfig.useMutation({
    onSuccess() {
      notifySuccess("Configuration deleted");
    },
    onError(error) {
      notifyError("Error deleting configuration", error.message);
    },
    onSettled() {
      void configsQuery.refetch();
      void mappingQuery.refetch();
    },
  });

  const updateMapping = trpcClient.appConfig.updateMapping.useMutation({
    onSuccess() {
      notifySuccess("Channel updated");
    },
    onError(error) {
      notifyError("Error updating channel", error.message);
    },
    onSettled() {
      void mappingQuery.refetch();
    },
  });

  if (!isReady) {
    return <SectionsSkeleton />;
  }

  if (!haveAccessToApp) {
    return (
      <Callout type="error" title="You do not have permission to access this page">
        <Text size={2}>
          Ask a staff member with the MANAGE_APPS and HANDLE_PAYMENTS permissions.
        </Text>
      </Callout>
    );
  }

  const error = channelsQuery.error ?? configsQuery.error ?? mappingQuery.error;

  if (error) {
    return (
      <Callout type="error" title="Could not load the configuration">
        <Text size={2}>{error.message}</Text>
      </Callout>
    );
  }

  const channels = channelsQuery.data;
  const configs = configsQuery.data;
  const mapping = mappingQuery.data;

  if (!channels || !configs || !mapping) {
    return <SectionsSkeleton />;
  }

  const addConfig = () => void router.push("/config/new");
  const hasMapping = Object.keys(mapping).length > 0;

  return (
    <>
      {hasMapping ? null : (
        <AtobaraiSetupCard
          hasConfig={configs.length > 0}
          hasMapping={hasMapping}
          onAddConfig={addConfig}
        />
      )}
      <ConfigsSection
        configs={configs}
        mapping={mapping}
        isDeleting={removeConfig.isLoading}
        onAdd={addConfig}
        onDelete={(configId) => removeConfig.mutate({ configId })}
      />
      <ChannelsSection
        channels={channels}
        configs={configs}
        mapping={mapping}
        isSaving={updateMapping.isLoading}
        onChange={(input) => updateMapping.mutate(input)}
      />
    </>
  );
};

const ConfigPage: NextPage = () => (
  <AppPageShell
    title="NP Atobarai"
    data-test-id="atobarai-config-page"
    actions={
      <TextLink href={DOCS_URL} newTab size={2}>
        Documentation
      </TextLink>
    }
    description="Accept NP Atobarai deferred payments. Add a configuration with your Net Protections credentials, then choose which JPY channels use it."
    aside={<AtobaraiLegend />}
  >
    <ConfigPageContent />
  </AppPageShell>
);

export default ConfigPage;
