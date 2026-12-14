import { Box, Text } from "@saleor/macaw-ui";
import clsx from "clsx";
import { Check, Copy } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { IconButton } from "../icon-button/icon-button";
import { iconSize, iconStrokeWidthBySize } from "../icons/icon-size";
import { copyToClipboard } from "./copy-to-clipboard";
import styles from "./copyable-field.module.css";

/** How long the check mark replaces the copy icon after a successful copy. */
const COPIED_FEEDBACK_MS = 2000;

export interface CopyableFieldProps {
  /** Plain text: it also names the copy button ("Copy Notification URL"). */
  label: string;
  value: string;
  /**
   * Called after every attempt. The button already shows a check on success; use this for a
   * Dashboard notification, and to say so when the copy failed.
   */
  onCopy?: (copied: boolean) => void;
  /**
   * Breaks a long value across lines instead of cutting it with an ellipsis, for a value the
   * merchant has to read in full, e.g. a URL whose differing part is at the end.
   */
  wrap?: boolean;
  "data-test-id"?: string;
}

/**
 * Read-only value the merchant pastes elsewhere (a webhook URL, an ID): one line, ellipsis, the
 * full value on hover (or every line of it with `wrap`), and a copy button that works inside the
 * Dashboard iframe.
 */
export const CopyableField = ({
  label,
  value,
  onCopy,
  wrap = false,
  "data-test-id": dataTestId,
}: CopyableFieldProps): JSX.Element => {
  const labelId = useId();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);

    return () => clearTimeout(timeout);
  }, [copied]);

  const Icon = copied ? Check : Copy;

  return (
    <Box className={styles.field} data-test-id={dataTestId}>
      <Text size={1} color="default2" id={labelId}>
        {label}
      </Text>
      <Box className={styles.value}>
        <span
          className={clsx(styles.text, wrap && styles.wrap)}
          title={value}
          aria-labelledby={labelId}
        >
          {value}
        </span>
        <IconButton
          aria-label={copied ? `${label} copied` : `Copy ${label}`}
          icon={<Icon size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
          onClick={() => {
            void copyToClipboard(value).then((succeeded) => {
              setCopied(succeeded);
              onCopy?.(succeeded);
            });
          }}
        />
      </Box>
    </Box>
  );
};

CopyableField.displayName = "CopyableField";
