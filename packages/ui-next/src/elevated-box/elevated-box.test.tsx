import { ThemeProvider } from "@saleor/macaw-ui";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ElevatedBox, elevatedBoxStyles } from "./elevated-box";

const renderBox = (theme: "defaultLight" | "defaultDark") =>
  render(
    <ThemeProvider defaultTheme={theme}>
      <ElevatedBox className="own" padding={4} data-test-id="card">
        Main store
      </ElevatedBox>
    </ThemeProvider>,
  );

describe("ElevatedBox", () => {
  it("lifts the box with the light ring in the light theme and keeps its own class", () => {
    renderBox("defaultLight");

    const card = screen.getByTestId("card");

    expect(card).toHaveClass(elevatedBoxStyles.elevated, "own");
    expect(card).not.toHaveClass(elevatedBoxStyles.elevatedDark);
    expect(card).toHaveTextContent("Main store");
  });

  it("swaps to the dark ring in the dark theme", () => {
    renderBox("defaultDark");

    expect(screen.getByTestId("card")).toHaveClass(
      elevatedBoxStyles.elevated,
      elevatedBoxStyles.elevatedDark,
    );
  });
});
