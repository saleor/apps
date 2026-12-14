import { Box } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";
import { fn } from "storybook/test";

import { CopyableField } from "./copyable-field";

const meta = {
  title: "Components/CopyableField",
  component: CopyableField,
  decorators: [
    (Story) => (
      <Box __maxWidth="420px">
        <Story />
      </Box>
    ),
  ],
  args: {
    label: "Notification URL",
    value:
      "https://square.saleor.app/api/webhooks/square?saleorApiUrl=https%3A%2F%2Fexample.saleor.cloud%2Fgraphql%2F",
    onCopy: fn(),
  },
} satisfies Meta<typeof CopyableField>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Long values end in an ellipsis; hover shows the full value. Click the icon to see the check. */
export const LongValue: Story = {};

export const ShortValue: Story = {
  args: { label: "Application ID", value: "sq0idp-wGVapF8sNt9PLrdj5znuKA" },
};

/** The whole value, broken across lines: the channel slug at the end of a feed URL stays visible. */
export const Wrapped: Story = {
  args: {
    label: "Feed URL",
    value:
      "https://products-feed.saleor.app/api/feed/https%3A%2F%2Fexample.saleor.cloud%2Fgraphql%2F/default-channel/google.xml",
    wrap: true,
  },
};
