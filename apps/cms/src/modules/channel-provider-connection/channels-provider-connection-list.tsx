import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import {
  ChannelListItem,
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Button, Text } from "@saleor/macaw-ui";
import { Globe, Plug } from "lucide-react";
import { useState } from "react";

import { ProvidersResolver } from "../providers/providers-resolver";
import { trpcClient } from "../trpc/trpc-client";
import { SettingsList, SettingsListPadded } from "../ui/settings-list";
import { AddConnectionDialog } from "./add-connection-dialog";

export const ChannelProviderConnectionList = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const { notifySuccess, notifyError } = useDashboardNotification();
  const utils = trpcClient.useContext();

  const { data: connections } = trpcClient.channelsProvidersConnection.fetchConnections.useQuery();
  const { data: channels = [] } =
    trpcClient.channelsProvidersConnection.fetchAllChannels.useQuery();
  const { data: providers } = trpcClient.providersConfigs.getAll.useQuery();

  const removeConnection = trpcClient.channelsProvidersConnection.removeConnection.useMutation({
    async onSuccess() {
      await utils.channelsProvidersConnection.fetchConnections.invalidate();
      notifySuccess("Channel disconnected");
    },
    onError(error) {
      notifyError("Error", error.message);
    },
  });

  const hasProviders = !!providers && providers.length > 0;
  const openDialog = () => setDialogOpen(true);

  const connectButton = (size?: "small") => (
    <Button
      variant="secondary"
      size={size}
      icon={<Plug size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
      onClick={openDialog}
    >
      Connect channel
    </Button>
  );

  const renderBody = () => {
    if (!connections || !providers) {
      return (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      );
    }

    if (connections.length === 0) {
      return (
        <SettingsListPadded>
          <EmptyAssignCallout
            icon={<Globe size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No channels connected"
            description={
              hasProviders
                ? "Connect a channel to sync its product variants automatically."
                : "Add a CMS configuration first, then connect channels to it."
            }
            action={hasProviders ? connectButton("small") : undefined}
          />
        </SettingsListPadded>
      );
    }

    return (
      <SettingsList>
        {connections.map((connection, index) => {
          const provider = providers.find((p) => p.id === connection.providerId);
          const channelName =
            channels.find((c) => c.slug === connection.channelSlug)?.name ?? connection.channelSlug;

          return (
            <ChannelListItem
              key={connection.id}
              inset="settings"
              name={channelName}
              statusType="success"
              showDivider={index < connections.length - 1}
              onDisconnect={() => removeConnection.mutate({ id: connection.id })}
              disconnectDisabled={removeConnection.isLoading}
              endAdornment={
                provider ? (
                  <Text size={2} color="default2">
                    {provider.configName} ·{" "}
                    {ProvidersResolver.createProviderMeta(provider.type).displayName}
                  </Text>
                ) : null
              }
            />
          );
        })}
      </SettingsList>
    );
  };

  return (
    <SettingsSection
      title="Channel connections"
      ownership="channel"
      description="Each added, updated or deleted product variant in a connected channel is sent to its CMS configuration."
      headerEnd={hasProviders && connections && connections.length > 0 ? connectButton() : null}
    >
      {renderBody()}
      <AddConnectionDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </SettingsSection>
  );
};
