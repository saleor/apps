import {
  Callout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsSection,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { FileText, FolderTree, type LucideIcon, Package, RefreshCw } from "lucide-react";
import { type ReactNode } from "react";

// `import type`: router and repository are server-only and must not reach the browser bundle
import type { SyncStatus, SyncTypeState } from "../../modules/sync-queue/bulk-sync.router";
import type { BulkSyncType } from "../../modules/sync-queue/sync-queue-repository";
import { formatCount, formatDateTime } from "./format";
import styles from "./sync-section.module.css";

const SYNC_TYPES: Array<{
  type: BulkSyncType;
  icon: LucideIcon;
  title: string;
  detail: string;
  noun: [one: string, many: string];
}> = [
  {
    type: "PRODUCT",
    icon: Package,
    title: "Products",
    detail: "1 record per variant and channel",
    noun: ["product", "products"],
  },
  {
    type: "CATEGORY",
    icon: FolderTree,
    title: "Categories",
    detail: "1 record per category",
    noun: ["category", "categories"],
  },
  {
    type: "PAGE",
    icon: FileText,
    title: "Pages",
    detail: "Pages of the selected types",
    noun: ["page", "pages"],
  },
];

const countOf = (count: number, [one, many]: [string, string]) =>
  `${formatCount(count)} ${count === 1 ? one : many}`;

const SyncState = ({ state, noun }: { state: SyncTypeState; noun: [string, string] }) => {
  switch (state.status) {
    case "running":
      return (
        <StatusLabel tone="info" live>
          {state.synced ? `Syncing · ${countOf(state.synced, noun)} so far` : "Syncing"}
        </StatusLabel>
      );
    case "queued":
      return <StatusLabel tone="neutral">Queued</StatusLabel>;
    case "idle":
      if (!state.last) {
        return (
          <Text size={2} color="default2">
            No full sync on record
          </Text>
        );
      }

      return state.last.outcome === "failed" ? (
        <StatusLabel tone="error">
          Failed {formatDateTime(state.last.finishedAt)} after {countOf(state.last.synced, noun)}
        </StatusLabel>
      ) : (
        <Text size={2} color="default2">
          Finished {formatDateTime(state.last.finishedAt)} · {countOf(state.last.synced, noun)}
        </Text>
      );
  }
};

type Props = {
  connected: boolean;
  /** `undefined` while loading. */
  status: SyncStatus | undefined;
  /** `undefined` while loading or when not connected. */
  liveUpdates: boolean | undefined;
  /** Why a type can't be synced now, e.g. no page types selected. */
  blockedTypes: Partial<Record<BulkSyncType, string>>;
  enablingWebhooks: boolean;
  onEnableWebhooks: () => void;
  onStartSync: (type: BulkSyncType) => void;
};

export const SyncSection = ({
  connected,
  status,
  liveUpdates,
  blockedTypes,
  enablingWebhooks,
  onEnableWebhooks,
  onStartSync,
}: Props) => {
  let headerEnd: ReactNode = null;

  if (connected && liveUpdates !== undefined) {
    headerEnd = liveUpdates ? (
      <StatusLabel tone="success" live>
        Live updates on
      </StatusLabel>
    ) : (
      <StatusLabel tone="error">Live updates off</StatusLabel>
    );
  }

  return (
    <SettingsSection
      id="sync"
      title="Sync"
      ownership="shop"
      description="Changes in Saleor reach Algolia on their own, usually within a minute. Run a full sync once after connecting, and again after you change which fields are sent."
      headerEnd={headerEnd}
    >
      {connected && liveUpdates === false ? (
        <Box paddingX={6} paddingTop={5}>
          <Callout
            type="error"
            title="Saleor turned off the app's webhooks"
            action={
              <Button
                variant="secondary"
                size="small"
                disabled={enablingWebhooks}
                onClick={onEnableWebhooks}
              >
                Turn back on
              </Button>
            }
          >
            Product changes are not reaching Algolia. This usually follows repeated delivery
            failures, for example after the Algolia key was revoked.
          </Callout>
        </Box>
      ) : null}
      <Box className={styles.list}>
        {SYNC_TYPES.map(({ type, icon: Icon, title, detail, noun }) => {
          const state = status?.types[type];
          const blocked = blockedTypes[type];

          return (
            <Box key={type} className={styles.row}>
              <Box display="flex" gap={3} alignItems="center">
                <Icon size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
                <Box className={styles.label}>
                  <Text size={3}>{title}</Text>
                  <Text size={1} color="default2">
                    {blocked ?? detail}
                  </Text>
                </Box>
              </Box>
              <Box>{connected && state ? <SyncState state={state} noun={noun} /> : null}</Box>
              <Button
                variant="secondary"
                size="small"
                type="button"
                disabled={!connected || !state || state.status !== "idle" || Boolean(blocked)}
                onClick={() => onStartSync(type)}
                icon={<RefreshCw size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
              >
                Full sync
              </Button>
            </Box>
          );
        })}
      </Box>
      {connected && status ? (
        <Box className={styles.summary}>
          <Text size={2} color="default2">
            Waiting changes:{" "}
            <Text size={2}>
              {formatCount(status.waiting.count)}
              {status.waiting.more ? "+" : ""}
            </Text>
          </Text>
          {status.lastUpdateAt ? (
            <Text size={2} color="default2">
              Last update sent: <Text size={2}>{formatDateTime(status.lastUpdateAt)}</Text>
            </Text>
          ) : null}
        </Box>
      ) : null}
    </SettingsSection>
  );
};
