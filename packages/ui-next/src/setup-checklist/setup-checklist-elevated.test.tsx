import { ThemeProvider } from "@saleor/macaw-ui";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SetupChecklist, setupChecklistStyles } from "./setup-checklist";

const renderChecklist = (theme: "defaultLight" | "defaultDark", elevated: boolean) =>
  render(
    <ThemeProvider defaultTheme={theme}>
      <SetupChecklist
        title="Finish setup"
        elevated={elevated}
        tasks={[{ id: "one", title: "First step", description: "Do it", status: "active" }]}
      />
    </ThemeProvider>,
  );

describe("SetupChecklist elevated", () => {
  it("lifts the card with the light ring in the light theme", () => {
    renderChecklist("defaultLight", true);

    const card = screen.getByTestId("setup-checklist");

    expect(card).toHaveClass(setupChecklistStyles.elevated);
    expect(card).not.toHaveClass(setupChecklistStyles.elevatedDark);
  });

  it("swaps to the dark ring in the dark theme", () => {
    renderChecklist("defaultDark", true);

    expect(screen.getByTestId("setup-checklist")).toHaveClass(
      setupChecklistStyles.elevated,
      setupChecklistStyles.elevatedDark,
    );
  });

  it("stays flat by default and renders without a ThemeProvider", () => {
    render(
      <SetupChecklist
        title="Finish setup"
        tasks={[{ id: "one", title: "First step", description: "Do it", status: "active" }]}
      />,
    );

    expect(screen.getByTestId("setup-checklist")).not.toHaveClass(setupChecklistStyles.elevated);
  });
});
