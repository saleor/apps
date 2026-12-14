import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CopyableField } from "./copyable-field";
import styles from "./copyable-field.module.css";

const originalExecCommand = document.execCommand;

afterEach(() => {
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    writable: true,
    value: originalExecCommand,
  });
});

describe("CopyableField", () => {
  it("shows the value and confirms a copy", async () => {
    const execCommand = vi.fn(() => true);
    const onCopy = vi.fn();

    Object.defineProperty(document, "execCommand", { configurable: true, value: execCommand });

    render(
      <CopyableField
        label="Notification URL"
        value="https://square.saleor.app/api/webhooks/square"
        onCopy={onCopy}
      />,
    );

    expect(screen.getByTitle("https://square.saleor.app/api/webhooks/square")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Copy Notification URL" }));

    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(onCopy).toHaveBeenCalledWith(true);
    expect(
      await screen.findByRole("button", { name: "Notification URL copied" }),
    ).toBeInTheDocument();
  });

  it("reports a failed copy and keeps the copy icon", async () => {
    const onCopy = vi.fn();

    Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: vi.fn(async () => Promise.reject(new Error("NotAllowedError"))) },
    });

    render(<CopyableField label="Application ID" value="sq0idp-123" onCopy={onCopy} />);

    await userEvent.click(screen.getByRole("button", { name: "Copy Application ID" }));

    await vi.waitFor(() => expect(onCopy).toHaveBeenCalledWith(false));
    expect(screen.getByRole("button", { name: "Copy Application ID" })).toBeInTheDocument();
  });

  it("cuts the value with an ellipsis unless asked to wrap it", () => {
    const value = "https://gmc.saleor.app/api/feed/4f9c2b7e/default-channel/products.tsv";
    const { rerender } = render(<CopyableField label="Feed URL" value={value} />);

    expect(screen.getByTitle(value)).not.toHaveClass(styles.wrap);

    rerender(<CopyableField label="Feed URL" value={value} wrap />);

    expect(screen.getByTitle(value)).toHaveClass(styles.wrap);
  });
});
