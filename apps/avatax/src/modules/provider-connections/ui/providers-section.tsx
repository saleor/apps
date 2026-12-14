import {
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { ChevronRight, FileKey, Plus } from "lucide-react";
import { useRouter } from "next/router";

import { trpcClient } from "../../trpc/trpc-client";
import { AvataxEnvPill } from "../../ui/avatax-env-pill";
import styles from "../../ui/settings-list.module.css";

export const NEW_CONFIGURATION_PATH = "/providers/avatax";

export const ProvidersSection = () => {
  const router = useRouter();
  const { data, isLoading } = trpcClient.providersConfiguration.getAll.useQuery();
  const { data: channels = [] } = trpcClient.channelsConfiguration.getAll.useQuery();

  const channelsUsing = (id: string) =>
    channels.filter((channel) => channel.config.providerConnectionId === id).length;

  const addConfiguration = () => void router.push(NEW_CONFIGURATION_PATH);

  return (
    <SettingsSection
      title="AvaTax configurations"
      ownership="channel"
      description="Avalara credentials, company and ship-from address. A configuration takes effect once a channel uses it."
      headerEnd={
        data && data.length > 0 ? (
          <Button
            variant="secondary"
            icon={<Plus size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            onClick={addConfiguration}
            data-testid="providers-list-add-button"
          >
            Add configuration
          </Button>
        ) : null
      }
      data-test-id="providers-list"
    >
      {isLoading || !data ? (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      ) : data.length === 0 ? (
        <SettingsFieldStack>
          <EmptyAssignCallout
            icon={<FileKey size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No configurations yet"
            description="Connect your Avalara account to start calculating taxes with AvaTax."
            action={
              <Button
                variant="secondary"
                size="small"
                onClick={addConfiguration}
                data-testid="no-providers-list-add-button"
              >
                Add configuration
              </Button>
            }
          />
        </SettingsFieldStack>
      ) : (
        <Box className={styles.list}>
          {data.map((item) => {
            const count = channelsUsing(item.id);

            return (
              <Box
                key={item.id}
                as="button"
                type="button"
                className={styles.row}
                cursor="pointer"
                backgroundColor="transparent"
                borderWidth={0}
                textAlign="left"
                width="100%"
                onClick={() => void router.push(`/providers/${item.provider}/${item.id}`)}
                data-testid="provider-edit-button"
              >
                <Box className={styles.label}>
                  <Box className={styles.title}>
                    <Text size={3} fontWeight="medium">
                      {item.config.name}
                    </Text>
                    <AvataxEnvPill isSandbox={item.config.isSandbox} />
                  </Box>
                  <Text size={1} color="default2">
                    {item.config.companyCode ? `Company ${item.config.companyCode} · ` : ""}
                    {count === 0 ? "No channels" : count === 1 ? "1 channel" : `${count} channels`}
                  </Text>
                </Box>
                <ChevronRight size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
              </Box>
            );
          })}
        </Box>
      )}
    </SettingsSection>
  );
};
