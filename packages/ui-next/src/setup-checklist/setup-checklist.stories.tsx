import { Button } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { SetupChecklist } from "./setup-checklist";

const meta = {
  title: "Components/SetupChecklist",
  component: SetupChecklist,
  args: {
    title: "Finish Square setup",
    subtitle: "Square shows up at checkout once a channel uses a connection.",
    progress: { done: 1, total: 3 },
    nextUp: "Next up: Set up the webhook",
    tasks: [
      {
        id: "connection",
        title: "Add a Square connection",
        description: "Connect a Square account with an access token.",
        status: "completed",
      },
      {
        id: "webhook",
        title: "Set up the webhook",
        description: "Square sends payment and refund updates to Saleor.",
        status: "active",
        action: <Button size="small">Set up webhook</Button>,
      },
      {
        id: "channel",
        title: "Assign a channel",
        description: "Pick the channels that take Square payments.",
        status: "locked",
        requirement: "Requires a connection",
      },
    ],
    footerActions: (
      <Button variant="tertiary" size="small">
        Dismiss
      </Button>
    ),
  },
} satisfies Meta<typeof SetupChecklist>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** `elevated` lifts the card with a shadow ring; switch the toolbar theme to see the dark ring. */
export const Elevated: Story = { args: { elevated: true } };
