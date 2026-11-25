import { useAppBridge } from "@saleor/app-sdk/app-bridge";
import { TextLink } from "@saleor/apps-ui";
import { Callout } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { type NextPage } from "next";

import { BulkSyncSection } from "@/modules/bulk-sync/bulk-sync-section";
import { ChannelProviderConnectionList } from "@/modules/channel-provider-connection/channels-provider-connection-list";
import { ProvidersList } from "@/modules/providers-listing/providers-list";
import { CmsLegend } from "@/modules/ui/cms-legend";
import { CmsPageShell } from "@/modules/ui/cms-page-shell";

const DOCS_URL = "https://docs.saleor.io/developer/app-store/apps/cms";

const ConfigurationPage: NextPage = () => {
  const { appBridgeState } = useAppBridge();
  const user = appBridgeState?.user;

  return (
    <CmsPageShell
      title="CMS"
      actions={
        <TextLink href={DOCS_URL} newTab size={2}>
          Documentation
        </TextLink>
      }
      description="Sync Saleor products to Contentful, DatoCMS, Strapi, Builder.io or Payload."
      aside={<CmsLegend />}
    >
      {/* `user` arrives with the AppBridge handshake; until then permissions are unknown, not denied. */}
      {user && !user.permissions.includes("MANAGE_APPS") ? (
        <Callout type="error" title="You do not have permission to access this page">
          <Text size={2}>Ask a staff member with the MANAGE_APPS permission.</Text>
        </Callout>
      ) : (
        <Box display="flex" flexDirection="column" gap={6}>
          <ProvidersList />
          <ChannelProviderConnectionList />
          <BulkSyncSection />
        </Box>
      )}
    </CmsPageShell>
  );
};

export default ConfigurationPage;
