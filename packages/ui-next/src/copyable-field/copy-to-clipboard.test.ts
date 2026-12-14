import { afterEach, describe, expect, it, vi } from "vitest";

import { copyToClipboard } from "./copy-to-clipboard";

const writeText = vi.fn(async () => undefined);
const originalExecCommand = document.execCommand;

Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  value: { writeText },
});

afterEach(() => {
  writeText.mockReset();
  writeText.mockImplementation(async () => undefined);
  Object.defineProperty(document, "execCommand", {
    configurable: true,
    writable: true,
    value: originalExecCommand,
  });
});

describe("copyToClipboard", () => {
  it("copies on the click stack, before the clipboard API can reject", async () => {
    const execCommand = vi.fn(() => {
      expect(document.querySelector("textarea")).toHaveValue("hello");

      return true;
    });

    Object.defineProperty(document, "execCommand", { configurable: true, value: execCommand });

    await expect(copyToClipboard("hello")).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(writeText).not.toHaveBeenCalled();
    expect(document.querySelector("textarea")).not.toBeInTheDocument();
  });

  it("writes the value on the copy event, so a focus trap that pulls focus away can't empty it", async () => {
    const setData = vi.fn();
    const execCommand = vi.fn(() => {
      const event = Object.assign(new Event("copy", { cancelable: true }), {
        clipboardData: { setData },
      });

      document.body.dispatchEvent(event);

      return true;
    });

    Object.defineProperty(document, "execCommand", { configurable: true, value: execCommand });

    await expect(copyToClipboard("hello")).resolves.toBe(true);
    expect(setData).toHaveBeenCalledWith("text/plain", "hello");

    // The listener is gone afterwards: a later copy by the user keeps its own selection.
    setData.mockClear();
    document.body.dispatchEvent(
      Object.assign(new Event("copy", { cancelable: true }), { clipboardData: { setData } }),
    );
    expect(setData).not.toHaveBeenCalled();
  });

  it("does not trust execCommand when the value was not selected", async () => {
    const select = HTMLTextAreaElement.prototype.select;
    const setSelectionRange = HTMLTextAreaElement.prototype.setSelectionRange;

    const execCommand = vi.fn(() => true);

    HTMLTextAreaElement.prototype.select = () => undefined;
    HTMLTextAreaElement.prototype.setSelectionRange = () => undefined;
    Object.defineProperty(document, "execCommand", { configurable: true, value: execCommand });

    try {
      await expect(copyToClipboard("hello")).resolves.toBe(true);
    } finally {
      HTMLTextAreaElement.prototype.select = select;
      HTMLTextAreaElement.prototype.setSelectionRange = setSelectionRange;
    }

    expect(execCommand).not.toHaveBeenCalled();
    expect(writeText).toHaveBeenCalledWith("hello");
  });

  it("still copies when restoring the previous selection throws", async () => {
    Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });

    const selection = document.getSelection();

    expect(selection).not.toBeNull();

    const range = document.createRange();

    range.selectNodeContents(document.body);
    selection?.removeAllRanges();
    selection?.addRange(range);

    const addRange = vi.spyOn(selection as Selection, "addRange").mockImplementation(() => {
      throw new Error("invalid range");
    });

    try {
      await expect(copyToClipboard("hello")).resolves.toBe(true);
    } finally {
      addRange.mockRestore();
      selection?.removeAllRanges();
    }

    expect(writeText).toHaveBeenCalledWith("hello");
  });

  it("uses the clipboard API when execCommand cannot copy", async () => {
    Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });

    await expect(copyToClipboard("hello")).resolves.toBe(true);
    expect(writeText).toHaveBeenCalledWith("hello");
  });

  it("returns false when the iframe refuses both", async () => {
    writeText.mockRejectedValueOnce(new Error("NotAllowedError"));
    Object.defineProperty(document, "execCommand", { configurable: true, value: () => false });

    await expect(copyToClipboard("hello")).resolves.toBe(false);
  });
});
