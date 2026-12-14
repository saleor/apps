import { Box, Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { AsideInfoCard } from "./aside-info-card";

const meta = {
  title: "Components/AsideInfoCard",
  component: AsideInfoCard,
  decorators: [
    (Story) => (
      <Box __maxWidth="320px">
        <Story />
      </Box>
    ),
  ],
  args: {
    title: "Test vs live mode",
    children: (
      <Text size={2} color="default2">
        Sandbox connections take test cards only. Switch to a production connection before going
        live.
      </Text>
    ),
  },
} satisfies Meta<typeof AsideInfoCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithFold: Story = {
  args: {
    fold: {
      title: "Where to find the keys",
      children: (
        <Text size={2} color="default2">
          Square Developer Console → Credentials.
        </Text>
      ),
    },
  },
};
