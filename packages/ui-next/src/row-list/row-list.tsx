import { Box, Text } from "@saleor/macaw-ui";
import clsx from "clsx";
import { type ReactNode } from "react";

import styles from "./row-list.module.css";

export interface RowListProps {
  /** `RowListItem`s. Each draws its own divider, so the list adds no inset. */
  children: ReactNode;
  "data-test-id"?: string;
}

/**
 * Full-bleed list inside a `SettingsSection` body: dividers reach the card edges and each row
 * carries the section's horizontal inset. For a form or a message, use `SettingsFieldStack`.
 */
export const RowList = ({ children, "data-test-id": dataTestId }: RowListProps): JSX.Element => (
  <Box className={styles.list} data-test-id={dataTestId}>
    {children}
  </Box>
);

RowList.displayName = "RowList";

export interface RowListItemProps {
  title: ReactNode;
  /** Muted line under the title. */
  description?: ReactNode;
  /** Right-aligned value or controls: a status, a toggle, a button. Wraps below the title on narrow frames. */
  end?: ReactNode;
  /** Gives `end` half the row and stretches it, for an input that needs room for its value. */
  split?: boolean;
  /** Full-width content under the title and end, e.g. a progress bar or an inline form. */
  children?: ReactNode;
  "data-test-id"?: string;
}

export const RowListItem = ({
  title,
  description,
  end,
  split = false,
  children,
  "data-test-id": dataTestId,
}: RowListItemProps): JSX.Element => (
  <Box className={clsx(styles.item, split && styles.split)} data-test-id={dataTestId}>
    <Box className={styles.label}>
      <Text size={3}>{title}</Text>
      {description ? (
        <Text size={2} color="default2">
          {description}
        </Text>
      ) : null}
    </Box>
    {end ? <Box className={styles.end}>{end}</Box> : null}
    {children ? <Box className={styles.below}>{children}</Box> : null}
  </Box>
);

RowListItem.displayName = "RowListItem";
