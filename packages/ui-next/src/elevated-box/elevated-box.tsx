import { Box, useTheme } from "@saleor/macaw-ui";
import clsx from "clsx";
import { type ComponentProps } from "react";

import styles from "./elevated-box.module.css";

export type ElevatedBoxProps = ComponentProps<typeof Box>;

/**
 * A Macaw `Box` lifted off the page with the smooth shadow ring an elevated `SetupChecklist` uses.
 * Dark mode swaps the ring color. Don't give it a `borderWidth`: the ring is the border.
 *
 * Needs a Macaw `ThemeProvider` above it, like every app page has.
 */
export const ElevatedBox = ({ className, ...props }: ElevatedBoxProps) => {
  const { theme } = useTheme();

  return (
    <Box
      className={clsx(styles.elevated, theme === "defaultDark" && styles.elevatedDark, className)}
      {...props}
    />
  );
};

ElevatedBox.displayName = "ElevatedBox";

/**
 * Class names behind `ElevatedBox`. Public only as `setupChecklistStyles`, for apps that still build
 * the class name by hand.
 */
export const elevatedBoxStyles = {
  elevated: styles.elevated,
  elevatedDark: styles.elevatedDark,
};
