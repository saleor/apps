import { Box, Text } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

import styles from "./action-row.module.css";

/** One step inside a section: what it does on the left, its controls right, progress below. */
export const ActionRow = ({
  title,
  description,
  actions,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}) => (
  <Box className={styles.row}>
    <Box className={styles.header}>
      <Box className={styles.label}>
        <Text size={3} fontWeight="medium">
          {title}
        </Text>
        {description ? (
          <Text size={2} color="default2">
            {description}
          </Text>
        ) : null}
      </Box>
      {actions ? <Box className={styles.actions}>{actions}</Box> : null}
    </Box>
    {children}
  </Box>
);

export const ActionList = ({ children }: { children: ReactNode }) => (
  <Box className={styles.list}>{children}</Box>
);

/** Bold tabular number inside running text, e.g. "**12** orders". */
export const Count = ({ children }: { children: ReactNode }) => (
  <Text as="span" size={2} fontWeight="bold" color="default1" className={styles.count}>
    {children}
  </Text>
);

export { styles as actionRowStyles };
