import { iconSize, iconStrokeWidthBySize } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { ChevronRight } from "lucide-react";
import { type ReactNode } from "react";

import styles from "./settings-list.module.css";

/** Full-bleed list inside a `SettingsSection` body. */
export const SettingsList = ({ children }: { children: ReactNode }) => (
  <Box className={styles.list}>{children}</Box>
);

/** Padded slot inside a `SettingsSection` body, e.g. for an empty callout or a short form. */
export const SettingsListPadded = ({ children }: { children: ReactNode }) => (
  <Box className={styles.padded}>{children}</Box>
);

/**
 * One row of a `SettingsList`. With `onClick` the whole row is the button and ends with a chevron,
 * so it reads as "open"; without it, `trailing` holds the row's own actions.
 */
export const SettingsListRow = ({
  leading,
  title,
  subtitle,
  trailing,
  onClick,
}: {
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  onClick?: () => void;
}) => {
  const content = (
    <>
      {leading && <Box className={styles.leading}>{leading}</Box>}
      <Box className={styles.label}>
        <Text size={3} fontWeight="medium">
          {title}
        </Text>
        {subtitle && (
          <Text size={2} color="default2">
            {subtitle}
          </Text>
        )}
      </Box>
      {(trailing || onClick) && (
        <Box className={styles.trailing}>
          {trailing}
          {onClick && (
            <ChevronRight size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
          )}
        </Box>
      )}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={`${styles.row} ${styles.clickable}`} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <Box className={styles.row}>{content}</Box>;
};
