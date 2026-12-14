import { Box } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";
import { Pencil, RefreshCw, Trash2 } from "lucide-react";
import { expect, fn, screen } from "storybook/test";

import { ActionsMenu } from "./actions-menu";

const meta = {
  title: "Components/ActionsMenu",
  component: ActionsMenu,
  decorators: [
    (Story) => (
      <Box display="flex" justifyContent="flex-end" __maxWidth="360px">
        <Story />
      </Box>
    ),
  ],
  args: {
    label: "Actions for Main store",
    items: [
      { label: "Edit", icon: Pencil, onSelect: fn() },
      { label: "Rotate key", icon: RefreshCw, onSelect: fn(), disabled: true },
      { label: "Delete", icon: Trash2, tone: "critical", onSelect: fn() },
    ],
  },
} satisfies Meta<typeof ActionsMenu>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Opened by its play function: icons, a disabled item and a critical one. */
export const Open: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Main store" }));
    await expect(await screen.findByRole("menuitem", { name: "Delete" })).toBeInTheDocument();
  },
};

export const TextOnly: Story = {
  args: {
    items: [
      { label: "Update webhook", onSelect: fn() },
      { label: "Remove webhook", tone: "critical", onSelect: fn() },
    ],
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Actions for Main store" }));
  },
};

export const Disabled: Story = { args: { disabled: true } };
