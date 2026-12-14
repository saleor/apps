import { Box, Button, Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";
import { Pencil, Trash2 } from "lucide-react";
import { fn } from "storybook/test";

import { ActionsMenu } from "../actions-menu/actions-menu";
import { AppPageShell } from "../app-page-shell/app-page-shell";
import { AsideInfoCard } from "../aside-info-card/aside-info-card";
import { CopyableField } from "../copyable-field/copyable-field";
import { ElevatedBox } from "../elevated-box/elevated-box";
import { FlowSteps } from "../flow-steps/flow-steps";
import { Pill } from "../pill/pill";
import { RowList, RowListItem } from "../row-list/row-list";
import { SettingsFieldStack, SettingsSection } from "../settings-section/settings-section";
import { SetupChecklist } from "../setup-checklist/setup-checklist";
import { StatusLabel } from "../status-label/status-label";

const meta = {
  title: "Examples/Configuration page",
  component: AppPageShell,
  parameters: { fullPage: true },
  args: {
    title: "Configuration",
    actions: (
      <Text size={2} as="a" href="https://docs.saleor.io" color="default1">
        Documentation
      </Text>
    ),
    description: "Connect Square accounts and assign them to channels.",
    children: null,
  },
} satisfies Meta<typeof AppPageShell>;

export default meta;

type Story = StoryObj<typeof meta>;

/** A card lifted with `ElevatedBox`, the way Square draws its connection cards. */
const ConnectionCard = () => (
  <ElevatedBox borderRadius={3} backgroundColor="default1">
    <Box
      display="flex"
      alignItems="center"
      gap={2}
      padding={4}
      borderBottomWidth={1}
      borderBottomStyle="solid"
      borderColor="default1"
    >
      <Text size={4} fontWeight="medium" as="h3">
        Main store
      </Text>
      <Pill tone="warning">Sandbox</Pill>
      <Box marginLeft="auto">
        <ActionsMenu
          label="Actions for Main store"
          items={[
            { label: "Edit", icon: Pencil, onSelect: fn() },
            { label: "Delete", icon: Trash2, tone: "critical", onSelect: fn() },
          ]}
        />
      </Box>
    </Box>
    <Box padding={4} display="flex" flexDirection="column" gap={4}>
      <CopyableField
        label="Notification URL"
        value="https://square.saleor.app/api/webhooks/square?saleorApiUrl=https%3A%2F%2Fexample.saleor.cloud%2Fgraphql%2F"
      />
    </Box>
  </ElevatedBox>
);

/** The new components together, the way a configuration page uses them. */
export const SquareStyle: Story = {
  args: {
    aside: (
      <AsideInfoCard title="How it works">
        <FlowSteps
          steps={[
            { text: "Add a Square connection.", done: true },
            { text: "Set up the webhook for payment updates." },
            { text: "Assign the connection to channels." },
          ]}
        />
      </AsideInfoCard>
    ),
    children: (
      <>
        <SetupChecklist
          elevated
          title="Finish Square setup"
          progress={{ done: 1, total: 2 }}
          nextUp="Next up: Assign a channel"
          tasks={[
            {
              id: "connection",
              title: "Add a Square connection",
              description: "Connect a Square account.",
              status: "completed",
            },
            {
              id: "channel",
              title: "Assign a channel",
              description: "Pick the channels that take Square payments.",
              status: "active",
              action: <Button size="small">Assign</Button>,
            },
          ]}
        />
        <SettingsSection
          title="Square connections"
          ownership="channel"
          description="Each channel uses one connection."
        >
          <SettingsFieldStack>
            <ConnectionCard />
          </SettingsFieldStack>
        </SettingsSection>
        <SettingsSection title="Channels" ownership="channel">
          <RowList>
            <RowListItem
              title="Default channel"
              description="USD"
              end={<StatusLabel tone="success">Main store</StatusLabel>}
            />
            <RowListItem
              title="Channel PLN"
              description="PLN"
              end={<StatusLabel tone="neutral">Not assigned</StatusLabel>}
            />
          </RowList>
        </SettingsSection>
      </>
    ),
  },
};
