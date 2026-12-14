import { Text } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { ElevatedBox } from "./elevated-box";

const meta = {
  title: "Components/ElevatedBox",
  component: ElevatedBox,
  args: {
    __maxWidth: "420px",
    borderRadius: 3,
    padding: 5,
    backgroundColor: "default1",
    display: "flex",
    flexDirection: "column",
    gap: 1,
    children: (
      <>
        <Text size={4} fontWeight="medium">
          Main store
        </Text>
        <Text size={2} color="default2">
          Lifted with the same shadow ring as an elevated SetupChecklist.
        </Text>
      </>
    ),
  },
} satisfies Meta<typeof ElevatedBox>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Switch the toolbar theme: the ring turns light on dark surfaces. */
export const Card: Story = {};
