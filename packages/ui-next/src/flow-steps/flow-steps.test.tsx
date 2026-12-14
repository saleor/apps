import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FlowSteps } from "./flow-steps";

describe("FlowSteps", () => {
  it("numbers pending steps and marks done ones", () => {
    render(
      <FlowSteps
        steps={[
          { text: "Add your API key", done: true },
          { text: "Saleor sends events" },
          { text: "Klaviyo builds profiles" },
        ]}
      />,
    );

    const items = screen.getAllByRole("listitem");

    expect(items).toHaveLength(3);
    expect(within(items[0]).getByLabelText("Done")).toBeInTheDocument();
    expect(within(items[1]).getByText("2")).toBeInTheDocument();
    expect(within(items[2]).getByText("3")).toBeInTheDocument();
  });
});
