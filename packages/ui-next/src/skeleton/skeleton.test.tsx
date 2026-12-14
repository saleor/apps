import { readFileSync } from "node:fs";
import path from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Skeleton } from "./skeleton";

describe("Skeleton", () => {
  it("applies the kit class so the Dashboard fill reaches the bar", () => {
    render(<Skeleton data-test-id="skeleton" />);

    expect(screen.getByTestId("skeleton")).toHaveClass("apps-ui-skeleton");
  });

  it("keeps a caller class and does not take macaw's Skeleton data attribute", () => {
    render(<Skeleton className="row-bone" data-test-id="skeleton" />);

    const bar = screen.getByTestId("skeleton");

    expect(bar).toHaveClass("apps-ui-skeleton", "row-bone");
    expect(bar).not.toHaveAttribute("data-macaw-ui-component", "Skeleton");
  });

  it("defaults to block at zero specificity so a display prop wins", () => {
    /* jsdom does not resolve the cascade, so read the rule that sets the default. */
    const css = readFileSync(path.resolve(__dirname, "skeleton.css"), "utf8");
    const displayRules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, , body]) =>
      /(^|;|\s)display:/.test(body),
    );

    expect(displayRules).toHaveLength(1);
    expect(displayRules[0][1]).toContain(":where(.apps-ui-skeleton)");
  });
});
