import {
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Button } from "@saleor/macaw-ui";
import { FileKey, Plus } from "lucide-react";
import { useRouter } from "next/router";

import { ProvidersResolver } from "../providers/providers-resolver";
import { trpcClient } from "../trpc/trpc-client";
import { ProviderLogo } from "../ui/provider-logo";
import { SettingsList, SettingsListPadded, SettingsListRow } from "../ui/settings-list";

const ADD_PROVIDER_PATH = "/add-provider";

const channelsLabel = (count: number) =>
  count === 0 ? "No channels" : count === 1 ? "1 channel" : `${count} channels`;

export const ProvidersList = () => {
  const { push } = useRouter();
  const { data } = trpcClient.providersConfigs.getAll.useQuery();
  const { data: connections = [] } =
    trpcClient.channelsProvidersConnection.fetchConnections.useQuery();

  const addConfiguration = () => void push(ADD_PROVIDER_PATH);

  return (
    <SettingsSection
      title="CMS configurations"
      ownership="channel"
      description="Credentials and fields mapping for a CMS. A configuration syncs products once a channel is connected to it."
      headerEnd={
        data && data.length > 0 ? (
          <Button
            variant="secondary"
            icon={<Plus size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            onClick={addConfiguration}
          >
            Add configuration
          </Button>
        ) : null
      }
    >
      {!data ? (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      ) : data.length === 0 ? (
        <SettingsListPadded>
          <EmptyAssignCallout
            icon={<FileKey size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No configurations yet"
            description="Connect a CMS to start syncing Saleor products to it."
            action={
              <Button variant="secondary" size="small" onClick={addConfiguration}>
                Add configuration
              </Button>
            }
          />
        </SettingsListPadded>
      ) : (
        <SettingsList>
          {data.map((provider) => {
            const meta = ProvidersResolver.createProviderMeta(provider.type);
            const channelsCount = connections.filter((c) => c.providerId === provider.id).length;

            return (
              <SettingsListRow
                key={provider.id}
                leading={<ProviderLogo src={meta.logoUrl} />}
                title={provider.configName}
                subtitle={`${meta.displayName} · ${channelsLabel(channelsCount)}`}
                onClick={() => void push(`/edit-provider/${provider.id}`)}
              />
            );
          })}
        </SettingsList>
      )}
    </SettingsSection>
  );
};
