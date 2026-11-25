import { Box } from "@saleor/macaw-ui";

import styles from "./provider-logo.module.css";

/** CMS vendor logo. Decorative: the vendor name is always next to it. */
export const ProviderLogo = ({
  src,
  size = "small",
}: {
  src: string;
  size?: "small" | "large";
}) => (
  <Box
    as="img"
    src={src}
    alt=""
    className={size === "large" ? `${styles.logo} ${styles.large}` : styles.logo}
  />
);
