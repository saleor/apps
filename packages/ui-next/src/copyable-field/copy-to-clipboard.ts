/**
 * The Dashboard iframe is not granted `clipboard-write`, so `navigator.clipboard.writeText`
 * rejects there. A rejected write also consumes the click's user activation, which means a
 * fallback that runs after `await` can no longer copy either.
 *
 * `document.execCommand("copy")` is not gated by that policy. It has to run on the click stack,
 * before any clipboard promise, or the iframe drops both attempts.
 */
const copyWithNavigator = async (text: string): Promise<boolean> => {
  if (!navigator.clipboard?.writeText) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(text);

    return true;
  } catch {
    return false;
  }
};

const copyWithExecCommand = (text: string): boolean => {
  if (typeof document.execCommand !== "function") {
    return false;
  }

  /*
   * A focus trap, such as the open `ActionsMenu`, pulls focus back from the textarea, so the copy
   * would take the trap's empty selection. Writing the text on the copy event doesn't depend on
   * focus.
   */
  const writeTextOnCopy = (event: ClipboardEvent) => {
    if (!event.clipboardData) {
      return;
    }

    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
  };
  const previouslyFocused =
    document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const selection = document.getSelection();
  const originalRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
  const textarea = document.createElement("textarea");

  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.tabIndex = -1;
  /*
   * In the viewport, not `opacity: 0` and not `aria-hidden`. A hidden field is skipped, or focus
   * is refused, and `execCommand` still returns true — the clipboard stays empty and we would
   * skip the clipboard API.
   */
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.width = "1px";
  textarea.style.height = "1px";
  textarea.style.padding = "0";
  textarea.style.border = "none";
  textarea.style.outline = "none";
  textarea.style.boxShadow = "none";
  textarea.style.background = "transparent";
  textarea.style.fontSize = "12pt";
  document.body.append(textarea);

  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    if (textarea.selectionStart !== 0 || textarea.selectionEnd !== text.length) {
      return false;
    }

    document.addEventListener("copy", writeTextOnCopy, true);

    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.removeEventListener("copy", writeTextOnCopy, true);
    textarea.remove();

    /*
     * Restoring the previous selection or focus can throw once the temporary field is gone
     * (jsdom does this). A throw here would discard a copy that already succeeded, or skip the
     * clipboard API entirely.
     */
    try {
      if (selection && originalRange) {
        selection.removeAllRanges();
        selection.addRange(originalRange);
      }
    } catch {
      selection?.removeAllRanges();
    }

    try {
      previouslyFocused?.focus({ preventScroll: true });
    } catch {
      // The control that started the copy may already be gone.
    }
  }
};

export const copyToClipboard = async (text: string): Promise<boolean> => {
  if (copyWithExecCommand(text)) {
    return true;
  }

  return copyWithNavigator(text);
};
