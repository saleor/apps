import {
  Callout,
  ChannelListItem,
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box, Select } from "@saleor/macaw-ui";
import { Globe } from "lucide-react";

import { type ChannelFragment } from "@/generated/graphql";
import { type AppChannelConfigFields } from "@/modules/app-config/app-config";

import styles from "./settings-list.module.css";

const notAssigned = { value: "", label: "Not assigned" };

type Props = {
  channels: ChannelFragment[];
  configs: AppChannelConfigFields[];
  mapping: Record<string, AppChannelConfigFields>;
  isSaving: boolean;
  onChange: (data: { channelId: string; configId: string }) => void;
};

/**
 * One row per JPY channel with the configuration it uses. Saleor can move a channel between
 * configurations but not unassign it, so "Not assigned" is only offered while it is true.
 */
export const ChannelsSection = ({ channels, configs, mapping, isSaving, onChange }: Props) => {
  const configOptions = configs.map((config) => ({
    value: config.id,
    label: `${config.name} (${config.useSandbox ? "Sandbox" : "Live"})`,
  }));

  return (
    <SettingsSection
      title="Channels"
      ownership="channel"
      description="Choose the configuration each JPY channel uses at checkout. Several channels can share one."
    >
      {channels.length === 0 ? (
        <SettingsFieldStack>
          <EmptyAssignCallout
            icon={<Globe size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No JPY channels"
            description="NP Atobarai only works with channels in Japanese yen. Create one in Configuration → Channels."
          />
        </SettingsFieldStack>
      ) : configs.length === 0 ? (
        <SettingsFieldStack>
          <Callout type="info" title="Add a configuration first">
            Channels can be assigned once there is a configuration to choose.
          </Callout>
        </SettingsFieldStack>
      ) : (
        <Box className={styles.list}>
          {channels.map((channel, index) => {
            const current = mapping[channel.id];

            return (
              <ChannelListItem
                key={channel.id}
                inset="settings"
                name={channel.slug}
                currencyCode={channel.currencyCode}
                statusType={current ? "success" : "hidden"}
                showDivider={index < channels.length - 1}
                data-test-id={`channel-row-${channel.slug}`}
                endAdornment={
                  <Box className={styles.select}>
                    <Select
                      size="small"
                      disabled={isSaving}
                      value={current?.id ?? ""}
                      options={current ? configOptions : [notAssigned, ...configOptions]}
                      onChange={(value) => {
                        const configId = value as string;

                        if (configId && configId !== current?.id) {
                          onChange({ channelId: channel.id, configId });
                        }
                      }}
                    />
                  </Box>
                }
              />
            );
          })}
        </Box>
      )}
    </SettingsSection>
  );
};
