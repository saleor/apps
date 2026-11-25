import { Box, Text } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

import styles from "./widget-section.module.css";

/** Titled block of the order widget; consecutive sections are split by a divider. */
export const WidgetSection = ({
  title,
  description,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}) => (
  <Box as="section" className={styles.section}>
    <Box display="flex" flexDirection="column" gap={1}>
      <Text size={3} fontWeight="medium" as="h2">
        {title}
      </Text>
      {description ? (
        <Text size={2} color="default2">
          {description}
        </Text>
      ) : null}
    </Box>
    {children}
  </Box>
);
