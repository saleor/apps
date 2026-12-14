import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import { Callout } from "@saleor/apps-ui-next";
import { Box, Button } from "@saleor/macaw-ui";
import { useEffect } from "react";

import { trpcClient } from "../../modules/trpc/trpc-client";

/** Dashboard reloads the app at this path after staff approves or denies the permission. */
const PERMISSION_REQUEST_REDIRECT_PATH = "/";

/**
 * Installations from before language indexes lack MANAGE_TRANSLATIONS, so translation edits don't
 * reach language indexes until the next full sync. Asks staff for the permission and registers the
 * translation webhooks once it's granted. Hidden when both are in place.
 */
export const TranslationSyncCallout = () => {
  const { appBridge, appBridgeState } = useAppBridge();
  const utils = trpcClient.useUtils();
  const statusQuery = trpcClient.translationSync.getStatus.useQuery();
  const enableMutation = trpcClient.translationSync.enable.useMutation({
    onSuccess: (status) => utils.translationSync.getStatus.setData(undefined, status),
  });

  const status = statusQuery.data;
  const needsWebhooks = status?.hasPermission === true && !status.hasWebhooks;

  useEffect(() => {
    if (needsWebhooks && enableMutation.isIdle) {
      enableMutation.mutate();
    }
  }, [needsWebhooks, enableMutation]);

  if (!status || (status.hasPermission && status.hasWebhooks)) {
    return null;
  }

  if (needsWebhooks) {
    if (!enableMutation.isError) {
      return null;
    }

    return (
      <Box paddingX={6} paddingY={5}>
        <Callout
          type="error"
          title="Couldn't turn on translation updates"
          action={
            <Button variant="secondary" size="small" onClick={() => enableMutation.mutate()}>
              Try again
            </Button>
          }
        >
          The permission is granted, but the app failed to subscribe to translation changes.
        </Callout>
      </Box>
    );
  }

  // Dashboard only lets staff with MANAGE_APPS change app permissions
  const canGrantPermission = appBridgeState?.user?.permissions.includes("MANAGE_APPS") ?? false;

  return (
    <Box paddingX={6} paddingY={5}>
      <Callout
        type="info"
        title="Translation edits don't reach language indexes yet"
        action={
          canGrantPermission ? (
            <Button
              variant="secondary"
              size="small"
              type="button"
              onClick={() =>
                appBridge?.dispatch(
                  actions.RequestPermissions(
                    ["MANAGE_TRANSLATIONS"],
                    PERMISSION_REQUEST_REDIRECT_PATH,
                  ),
                )
              }
            >
              Grant permission
            </Button>
          ) : undefined
        }
      >
        Language indexes are filled by full syncs and by product, category and page changes. To also
        update them when a translation changes, the app needs the Manage translations permission.
        {canGrantPermission
          ? null
          : " Ask a staff member with the Manage apps permission to grant it."}
      </Callout>
    </Box>
  );
};
