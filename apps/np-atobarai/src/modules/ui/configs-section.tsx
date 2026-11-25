import {
  ActionDialog,
  EmptyAssignCallout,
  IconButton,
  iconSize,
  iconStrokeWidthBySize,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { FileKey, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { type AppChannelConfigFields } from "@/modules/app-config/app-config";

import { AtobaraiEnvPill } from "./atobarai-env-pill";
import styles from "./settings-list.module.css";

type Props = {
  configs: AppChannelConfigFields[];
  mapping: Record<string, AppChannelConfigFields>;
  isDeleting: boolean;
  onAdd: () => void;
  onDelete: (configId: string) => void;
};

const channelCountLabel = (count: number) =>
  count === 0 ? "No channels" : count === 1 ? "1 channel" : `${count} channels`;

export const ConfigsSection = ({ configs, mapping, isDeleting, onAdd, onDelete }: Props) => {
  const [pendingDelete, setPendingDelete] = useState<AppChannelConfigFields>();

  const channelsUsing = (configId: string) =>
    Object.values(mapping).filter((config) => config.id === configId).length;

  return (
    <SettingsSection
      title="Configurations"
      ownership="channel"
      description="Net Protections credentials. A configuration takes effect once a channel uses it."
      headerEnd={
        configs.length > 0 ? (
          <Button
            variant="secondary"
            icon={<Plus size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            onClick={onAdd}
            data-test-id="add-config"
          >
            Add configuration
          </Button>
        ) : null
      }
    >
      {configs.length === 0 ? (
        <Box className={styles.padded}>
          <EmptyAssignCallout
            icon={<FileKey size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No configurations yet"
            description="Add your Net Protections credentials to start taking NP Atobarai payments."
            action={
              <Button variant="secondary" size="small" onClick={onAdd}>
                Add configuration
              </Button>
            }
          />
        </Box>
      ) : (
        <Box className={styles.list}>
          {configs.map((config) => (
            <Box key={config.id} className={styles.row} data-test-id={`config-row-${config.id}`}>
              <Box className={styles.label}>
                <Box className={styles.title}>
                  <Text size={3} fontWeight="medium">
                    {config.name}
                  </Text>
                  <AtobaraiEnvPill useSandbox={config.useSandbox} />
                </Box>
                <Text size={1} color="default2">
                  Merchant code {config.merchantCode} ·{" "}
                  {channelCountLabel(channelsUsing(config.id))}
                </Text>
              </Box>
              <IconButton
                aria-label={`Delete ${config.name}`}
                disabled={isDeleting}
                onClick={() => setPendingDelete(config)}
                icon={<Trash2 size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
              />
            </Box>
          ))}
        </Box>
      )}

      <ActionDialog
        open={pendingDelete !== undefined}
        variant="delete"
        title={`Delete ${pendingDelete?.name ?? "configuration"}?`}
        confirmButtonLabel="Delete"
        confirmButtonState={isDeleting ? "loading" : "default"}
        onClose={() => setPendingDelete(undefined)}
        onConfirm={() => {
          if (!pendingDelete) return;

          onDelete(pendingDelete.id);
          setPendingDelete(undefined);
        }}
      >
        <Text size={2} color="default2">
          {pendingDelete && channelsUsing(pendingDelete.id) > 0
            ? `${channelCountLabel(
                channelsUsing(pendingDelete.id),
              )} using it will stop offering NP Atobarai until you assign another configuration.`
            : "No channel uses this configuration."}
        </Text>
      </ActionDialog>
    </SettingsSection>
  );
};
