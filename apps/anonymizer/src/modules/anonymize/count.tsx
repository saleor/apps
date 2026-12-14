import { Text } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

import styles from "./count.module.css";

/** Bold tabular number inside running text, e.g. "**12** orders". */
export const Count = ({ children }: { children: ReactNode }) => (
  <Text as="span" size={2} fontWeight="bold" color="default1" className={styles.count}>
    {children}
  </Text>
);
