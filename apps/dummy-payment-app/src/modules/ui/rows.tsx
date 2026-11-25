import { Box, Text } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

import styles from "./rows.module.css";

/** Full-bleed list inside a `SettingsSection`; rows draw their own dividers. */
export const RowList = ({ children }: { children: ReactNode }) => (
  <Box className={styles.list}>{children}</Box>
);

/** Title with an optional muted line below it on the left, `end` content on the right. */
export const Row = ({
  title,
  description,
  end,
}: {
  title: ReactNode;
  description?: ReactNode;
  end?: ReactNode;
}) => (
  <Box className={styles.row}>
    <Box className={styles.label}>
      <Text size={3}>{title}</Text>
      {description ? (
        <Text size={2} color="default2">
          {description}
        </Text>
      ) : null}
    </Box>
    {end ? <Box className={styles.end}>{end}</Box> : null}
  </Box>
);

/** Padded body for a section that holds a form or a message instead of rows. */
export const SectionBody = ({ children }: { children: ReactNode }) => (
  <Box className={styles.padded}>{children}</Box>
);

export const Code = ({ children }: { children: ReactNode }) => (
  <code className={styles.code}>{children}</code>
);

export const CodeBlock = ({ children }: { children: ReactNode }) => (
  <pre className={styles.codeBlock}>{children}</pre>
);
