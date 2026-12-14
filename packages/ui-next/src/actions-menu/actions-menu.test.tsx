import { Text, ThemeProvider } from "@saleor/macaw-ui";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Trash2 } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { ActionsMenu } from "./actions-menu";

describe("ActionsMenu", () => {
  it("opens from the named trigger and runs the selected action", async () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <ThemeProvider defaultTheme="defaultLight">
        <ActionsMenu
          label="Actions for Main store"
          items={[
            { label: "Edit", onSelect: onEdit },
            { label: "Delete", onSelect: onDelete, icon: Trash2, tone: "critical" },
          ]}
        />
      </ThemeProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Actions for Main store" }));
    await userEvent.click(screen.getByRole("menuitem", { name: "Delete" }));

    expect(onDelete).toHaveBeenCalledOnce();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("does not run a disabled action", async () => {
    const onRemove = vi.fn();

    render(
      <ThemeProvider defaultTheme="defaultLight">
        <ActionsMenu
          label="Actions for webhook"
          items={[
            { label: "Remove", onSelect: onRemove, disabled: true, "data-test-id": "remove" },
          ]}
        />
      </ThemeProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Actions for webhook" }));

    expect(screen.getByTestId("remove")).toHaveAttribute("aria-disabled", "true");

    await userEvent.click(screen.getByTestId("remove"), { pointerEventsCheck: 0 });

    expect(onRemove).not.toHaveBeenCalled();
  });

  it("colors a critical action like critical Text", async () => {
    render(
      <ThemeProvider defaultTheme="defaultLight">
        <Text color="critical1" data-test-id="critical-reference">
          Reference
        </Text>
        <ActionsMenu
          label="Actions for Main store"
          items={[{ label: "Delete", onSelect: vi.fn(), tone: "critical" }]}
        />
      </ThemeProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: "Actions for Main store" }));

    const label = screen.getByText("Delete");

    for (const className of screen.getByTestId("critical-reference").classList) {
      expect(label).toHaveClass(className);
    }
  });
});
