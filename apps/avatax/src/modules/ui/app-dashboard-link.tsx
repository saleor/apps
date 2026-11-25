import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import { Text } from "@saleor/macaw-ui";
import { type PropsWithChildren } from "react";

import styles from "./app-dashboard-link.module.css";

/*
 * * ui/TextLink currently supports either in-app links or external links. This is in-dashboard link.
 * // todo: move the logic to TextLink
 */
export const AppDashboardLink = ({
  children,
  href,
  ...rest
}: PropsWithChildren<{ href: string }>) => {
  const appBridge = useAppBridge();

  const redirectToDashboardPath = () => {
    appBridge.appBridge?.dispatch(actions.Redirect({ to: href }));
  };

  return (
    <Text
      as="a"
      href={href}
      className={styles.link}
      color="default1"
      onClick={(event) => {
        event.preventDefault();
        redirectToDashboardPath();
      }}
      {...rest}
    >
      {children}
    </Text>
  );
};
