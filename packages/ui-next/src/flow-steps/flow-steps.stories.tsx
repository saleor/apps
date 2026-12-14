import { Box } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { AsideInfoCard } from "../aside-info-card/aside-info-card";
import { FlowSteps } from "./flow-steps";

const meta = {
  title: "Components/FlowSteps",
  component: FlowSteps,
  decorators: [
    (Story) => (
      <Box __maxWidth="320px">
        <AsideInfoCard title="How it works">
          <Story />
        </AsideInfoCard>
      </Box>
    ),
  ],
  args: {
    steps: [
      { text: "Paste your Klaviyo public API key." },
      { text: "Saleor sends customer and order events to Klaviyo." },
      { text: "Klaviyo builds profiles and triggers your flows." },
    ],
  },
} satisfies Meta<typeof FlowSteps>;

export default meta;

type Story = StoryObj<typeof meta>;

export const InAsideInfoCard: Story = {};

/** A `done` step swaps its number for a check. */
export const WithDoneSteps: Story = {
  args: {
    steps: [
      { text: "Paste your Klaviyo public API key.", done: true },
      { text: "Saleor sends customer and order events to Klaviyo." },
      { text: "Klaviyo builds profiles and triggers your flows." },
    ],
  },
};
