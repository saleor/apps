import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import layoutStyles from "../detail-page-layout/detail-page-layout.module.css";
import { AppPageShell } from "./app-page-shell";

vi.mock("next/router", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("AppPageShell", () => {
  it("renders the header, rail and sections", () => {
    render(
      <AppPageShell
        title="Configuration"
        back={{ href: "/", title: "Back" }}
        actions={<a href="https://docs.saleor.io">Documentation</a>}
        description="Connect accounts and assign them to channels."
        aside={<p>Legend</p>}
        data-test-id="shell"
      >
        <section>Sections</section>
      </AppPageShell>,
    );

    expect(screen.getByTestId("shell")).toBeInTheDocument();
    expect(screen.getByText("Configuration")).toBeInTheDocument();
    expect(screen.getByTestId("app-page-header-back")).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Documentation" })).toBeInTheDocument();
    expect(screen.getByText("Connect accounts and assign them to channels.")).toBeInTheDocument();
    expect(screen.getByText("Legend")).toBeInTheDocument();
    expect(screen.getByText("Sections")).toBeInTheDocument();
  });

  it("renders a back button when back has onClick", async () => {
    const onClick = vi.fn();

    render(
      <AppPageShell title="New import" back={{ onClick, title: "Product import" }}>
        <section>Sources</section>
      </AppPageShell>,
    );

    const back = screen.getByRole("button", { name: "Product import" });

    expect(back).not.toHaveAttribute("href");
    back.click();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("renders the savebar after the content", () => {
    render(
      <AppPageShell title="New connection" savebar={<footer>Savebar</footer>}>
        <section>Form</section>
      </AppPageShell>,
    );

    expect(screen.getByText("Form").compareDocumentPosition(screen.getByText("Savebar"))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("reserves room for a savebar rendered inside the content", () => {
    render(
      <AppPageShell title="New connection" withSavebar data-test-id="shell">
        <section>Form</section>
      </AppPageShell>,
    );

    expect(screen.getByTestId("shell")).toHaveClass(layoutStyles.rootWithSavebar);
  });

  it("fills the frame height only when it has a section nav", () => {
    const { rerender } = render(
      <AppPageShell title="Customer emails" data-test-id="shell">
        <section>Sections</section>
      </AppPageShell>,
    );

    expect(screen.getByTestId("shell")).not.toHaveClass(layoutStyles.rootFillHeight);

    rerender(
      <AppPageShell title="Customer emails" nav={<nav>Sections map</nav>} data-test-id="shell">
        <section>Sections</section>
      </AppPageShell>,
    );

    expect(screen.getByTestId("shell")).toHaveClass(layoutStyles.rootFillHeight);
  });
});
