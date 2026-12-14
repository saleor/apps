import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import {
  Callout,
  ChannelListItem,
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Box, Button } from "@saleor/macaw-ui";
import { Globe } from "lucide-react";
import React from "react";

import { trpcClient } from "../../trpc/trpc-client";
import { Select } from "../../ui/_select";
import { AppDashboardLink } from "../../ui/app-dashboard-link";
import styles from "../../ui/settings-list.module.css";
import { type ChannelConfig } from "../channel-config";

type Option = { value: string; label: string };

/** Each change saves immediately — the select is the whole interaction, so no save bar. */
const ChannelRow = ({
  channel,
  options,
  showDivider,
}: {
  channel: ChannelConfig;
  options: Option[];
  showDivider: boolean;
}) => {
  const {
    config: { providerConnectionId = "", slug },
  } = channel;
  const [value, setValue] = React.useState(providerConnectionId ?? "");
  const { notifySuccess, notifyError } = useDashboardNotification();

  const { mutate, isLoading } = trpcClient.channelsConfiguration.upsert.useMutation({
    onSuccess() {
      notifySuccess("Channel updated");
    },
    onError(error) {
      notifyError("Error updating channel", error.message);
    },
  });

  return (
    <ChannelListItem
      inset="settings"
      name={slug}
      statusType={value ? "success" : "hidden"}
      showDivider={showDivider}
      data-test-id={`channel-row-${slug}`}
      endAdornment={
        <Box className={styles.control}>
          <Select
            size="small"
            disabled={isLoading}
            value={value}
            options={[{ value: "", label: "Not assigned" }, ...options]}
            onChange={(next) => {
              setValue(next);
              mutate({ providerConnectionId: next === "" ? null : next, slug });
            }}
          />
        </Box>
      }
    />
  );
};

export const ChannelSection = () => {
  const appBridge = useAppBridge();
  const { data: channels, isLoading } = trpcClient.channelsConfiguration.getAll.useQuery();
  const { data: configurations = [] } = trpcClient.providersConfiguration.getAll.useQuery();

  const options = configurations.map((item) => ({
    value: item.id,
    label: `${item.config.name} (${item.config.isSandbox ? "Sandbox" : "Production"})`,
  }));

  const openTaxSettings = () =>
    appBridge.appBridge?.dispatch(actions.Redirect({ to: "/taxes/channels" }));

  return (
    <SettingsSection
      title="Channels"
      ownership="channel"
      description={
        <>
          Channels set to calculate taxes with this app in{" "}
          <AppDashboardLink data-testid="configuration-taxes-text-link" href="/taxes/channels">
            Configuration → Taxes
          </AppDashboardLink>
          . Choose which AvaTax configuration each one uses.
        </>
      }
      data-test-id="channel-list"
    >
      {isLoading || !channels ? (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      ) : channels.length === 0 ? (
        <SettingsFieldStack>
          <EmptyAssignCallout
            icon={<Globe size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No channels use AvaTax"
            description="Set a channel to calculate taxes with this app in Configuration → Taxes."
            action={
              <Button
                variant="secondary"
                size="small"
                onClick={openTaxSettings}
                data-testid="configure-channel-button"
              >
                Open tax settings
              </Button>
            }
          />
        </SettingsFieldStack>
      ) : configurations.length === 0 ? (
        <SettingsFieldStack>
          <Callout type="info" title="Add a configuration first">
            Channels can be assigned once there is an AvaTax configuration to choose.
          </Callout>
        </SettingsFieldStack>
      ) : (
        <Box className={styles.list}>
          {channels.map((channel, index) => (
            <ChannelRow
              key={channel.id}
              channel={channel}
              options={options}
              showDivider={index < channels.length - 1}
            />
          ))}
        </Box>
      )}
    </SettingsSection>
  );
};
