import { zodResolver } from "@hookform/resolvers/zod";
import {
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Box, Button } from "@saleor/macaw-ui";
import { Select } from "@saleor/react-hook-form-macaw";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ProvidersResolver } from "../providers/providers-resolver";
import { trpcClient } from "../trpc/trpc-client";
import { SettingsListPadded } from "../ui/settings-list";

const FormSchema = z.object({
  connectionId: z.string().min(7, "Choose a connection"),
});

export const BulkSyncSection = () => {
  const { push } = useRouter();

  const { data: connections } = trpcClient.channelsProvidersConnection.fetchConnections.useQuery();
  const { data: providers } = trpcClient.providersConfigs.getAll.useQuery();

  const { control, handleSubmit } = useForm({
    defaultValues: { connectionId: "" },
    resolver: zodResolver(FormSchema),
  });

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
            icon={<RefreshCw size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="Nothing to sync yet"
            description="Connect a channel above to sync its existing products."
          />
        </SettingsListPadded>
      );
    }

    const options = connections.flatMap((connection) => {
      const provider = providers.find((p) => p.id === connection.providerId);

      if (!provider) {
        return [];
      }

      const { displayName } = ProvidersResolver.createProviderMeta(provider.type);

      return [
        {
          label: `${connection.channelSlug} → ${provider.configName} (${displayName})`,
          value: connection.id,
        },
      ];
    });

    return (
      <SettingsFieldStack>
        <Box
          as="form"
          display="flex"
          flexDirection="column"
          gap={4}
          alignItems="flex-start"
          onSubmit={handleSubmit((values) => void push(`/bulk-sync/${values.connectionId}`))}
        >
          <Box width="100%">
            <Select control={control} name="connectionId" label="Connection" options={options} />
          </Box>
          <Button type="submit" variant="secondary">
            Start sync
          </Button>
        </Box>
      </SettingsFieldStack>
    );
  };

  return (
    <SettingsSection
      title="Initial sync"
      ownership="channel"
      description="Send products that already exist in Saleor to the CMS. Run it once after connecting a channel. It runs in your browser, so keep the app open until it finishes."
    >
      {renderBody()}
    </SettingsSection>
  );
};
