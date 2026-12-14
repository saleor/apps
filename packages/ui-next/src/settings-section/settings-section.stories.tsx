import { Button, Input, Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { SettingsFieldStack, SettingsSection } from "./settings-section";

const meta = {
  title: "Components/SettingsSection",
  component: SettingsSection,
  args: {
    title: "Email sender",
    ownership: "shop",
    description: "These settings apply store-wide.",
    children: (
      <SettingsFieldStack>
        <Input label="Sender name" defaultValue="Saleor Store" />
        <Input label="Sender email" defaultValue="store@example.com" />
      </SettingsFieldStack>
    ),
  },
} satisfies Meta<typeof SettingsSection>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ShopSetting: Story = {};

export const ChannelSettingWithAction: Story = {
  args: {
    title: "Stripe configurations",
    ownership: "channel",
    description: "Choose which configuration each sales channel uses.",
    headerEnd: <Button size="small">Add</Button>,
    children: (
      <SettingsFieldStack>
        <Text size={2} color="default2">
          No configurations yet.
        </Text>
      </SettingsFieldStack>
    ),
  },
};
