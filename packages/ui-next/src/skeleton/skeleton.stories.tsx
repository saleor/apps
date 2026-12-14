import { Box, Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { Skeleton } from "./skeleton";

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  args: { __height: "14px", __width: "10rem" },
} satisfies Meta<typeof Skeleton>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `display="inline-block"` inside `Text`: the bars keep the text's line height, so a row does not jump when the text loads. */
export const InlineOnTextLines: Story = {
  render: () => (
    <Box display="flex" gap={8}>
      <Box display="flex" flexDirection="column" alignItems="flex-start" gap={0.5}>
        <Text size={3}>
          <Skeleton as="span" display="inline-block" __height="14px" __width="10rem" />
        </Text>
        <Text size={2} color="default2">
          <Skeleton as="span" display="inline-block" __height="12px" __width="7rem" />
        </Text>
      </Box>
      <Box display="flex" flexDirection="column" alignItems="flex-start" gap={0.5}>
        <Text size={3}>Order created</Text>
        <Text size={2} color="default2">
          Using the default template
        </Text>
      </Box>
    </Box>
  ),
};
