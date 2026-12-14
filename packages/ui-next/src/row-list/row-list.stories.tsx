import { Button, Input, Toggle } from "@saleor/macaw-ui";
import { type Meta, type StoryObj } from "@storybook/nextjs-vite";

import { SettingsSection } from "../settings-section/settings-section";
import { StatusLabel } from "../status-label/status-label";
import { RowList, RowListItem } from "./row-list";

const meta = {
  title: "Components/RowList",
  component: RowList,
  decorators: [
    (Story) => (
      <SettingsSection
        title="Events"
        ownership="shop"
        description="Saleor sends these events to Klaviyo."
      >
        <Story />
      </SettingsSection>
    ),
  ],
} satisfies Meta<typeof RowList>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Rows inside a `SettingsSection`: dividers and padding reach the card edges. */
export const InSettingsSection: Story = {
  args: {
    children: [
      <RowListItem
        key="created"
        title="Order created"
        description="Sent when a customer places an order."
        end={<StatusLabel tone="success">Active</StatusLabel>}
      />,
      <RowListItem
        key="fulfilled"
        title="Order fulfilled"
        description="Sent when every line ships."
        end={<Toggle defaultPressed />}
      />,
      <RowListItem
        key="customer"
        title="Customer created"
        end={
          <Button variant="secondary" size="small">
            Configure
          </Button>
        }
      />,
    ],
  },
};

/** `split` gives the end half the row, so an input shows its whole value. */
export const Split: Story = {
  args: {
    children: [
      <RowListItem
        key="customer"
        split
        title="Customer created"
        description="A shopper registers an account."
        end={<Input size="small" label="Klaviyo metric name" value="CUSTOMER_CREATED_METRIC" />}
      />,
      <RowListItem
        key="order"
        split
        title="Order fully paid"
        description="The order total has been captured."
        end={<Input size="small" label="Klaviyo metric name" value="ORDER_FULLY_PAID_METRIC" />}
      />,
    ],
  },
};

/** Children sit full width under the row, e.g. the progress of the action its button started. */
export const WithContentBelow: Story = {
  args: {
    children: [
      <RowListItem
        key="orders"
        title="Orders"
        description="12 not anonymized yet"
        end={<Button variant="error">Anonymize orders</Button>}
      >
        <progress value={4} max={12} aria-label="Anonymizing orders" style={{ width: "100%" }} />
      </RowListItem>,
      <RowListItem
        key="customers"
        title="Customers"
        description="3 customer accounts"
        end={<Button variant="error">Delete customers</Button>}
      />,
    ],
  },
};
