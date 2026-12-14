import { Box, Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { RowList, RowListItem } from "../row-list/row-list";
import { SettingsSection } from "../settings-section/settings-section";
import { Code, CodeBlock } from "./code";

const meta = {
  title: "Components/Code",
  component: Code,
  decorators: [
    (Story) => (
      <Box __maxWidth="640px">
        <Story />
      </Box>
    ),
  ],
  args: { children: "CHARGE_SUCCESS" },
} satisfies Meta<typeof Code>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Inside running text. */
export const Inline: Story = {
  render: (args) => (
    <Text size={3}>
      Set <Code {...args} /> in <Code>data.event.type</Code> on <Code>transactionInitialize</Code>.
    </Text>
  ),
};

/** As a row title and as a row value. */
export const InRows: Story = {
  render: () => (
    <SettingsSection title="Payment gateway">
      <RowList>
        <RowListItem title="Gateway ID" end={<Code>saleor.io.dummy-payment-app</Code>} />
        <RowListItem title={<Code>CHARGE_SUCCESS</Code>} description="The amount is charged." />
      </RowList>
    </SettingsSection>
  ),
};

export const Block: Story = {
  render: () => (
    <CodeBlock>
      {JSON.stringify(
        { id: "saleor.io.dummy-payment-app", data: { event: { type: "CHARGE_SUCCESS" } } },
        null,
        2,
      )}
    </CodeBlock>
  ),
};
