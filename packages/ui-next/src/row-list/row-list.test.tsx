import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { RowList, RowListItem } from "./row-list";
import styles from "./row-list.module.css";

describe("RowList", () => {
  it("renders each row's title, description and end content", () => {
    render(
      <RowList data-test-id="rows">
        <RowListItem
          title="Product created"
          description="Sent when a product is added"
          end={<button type="button">Edit</button>}
          data-test-id="row-created"
        />
        <RowListItem title="Product deleted" data-test-id="row-deleted" />
      </RowList>,
    );

    expect(screen.getByTestId("rows")).toContainElement(screen.getByTestId("row-created"));
    expect(screen.getByText("Product created")).toBeInTheDocument();
    expect(screen.getByText("Sent when a product is added")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(screen.getByTestId("row-deleted").children).toHaveLength(1);
  });

  it("gives the end half the row only when split", () => {
    render(
      <RowList>
        <RowListItem title="Customer created" end={<input />} split data-test-id="split" />
        <RowListItem title="Order created" end={<input />} data-test-id="default" />
      </RowList>,
    );

    expect(screen.getByTestId("split")).toHaveClass(styles.split);
    expect(screen.getByTestId("default")).not.toHaveClass(styles.split);
  });

  it("renders children full width under the row, and no slot without them", () => {
    const Idle = () => null;

    render(
      <RowList>
        <RowListItem title="Orders" end={<button type="button">Run</button>} data-test-id="busy">
          <progress aria-label="Running" />
        </RowListItem>
        <RowListItem title="Customers" data-test-id="idle">
          <Idle />
        </RowListItem>
        <RowListItem title="Checkouts" data-test-id="plain" />
      </RowList>,
    );

    const below = screen.getByRole("progressbar", { name: "Running" }).parentElement;

    expect(below).toHaveClass(styles.below);
    expect(screen.getByTestId("busy")).toContainElement(below);
    // An empty slot is hidden by `.below:empty`, so it adds no grid row.
    expect(screen.getByTestId("idle").querySelector(`.${styles.below}`)).toBeEmptyDOMElement();
    expect(screen.getByTestId("plain").children).toHaveLength(1);
  });
});
