import { useAppBridge } from "@saleor/app-sdk/app-bridge";
import { TextLink } from "@saleor/apps-ui";
import { Callout, iconSize, iconStrokeWidthBySize } from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { ScrollText } from "lucide-react";
import { useRouter } from "next/router";

import { ChannelSection } from "../modules/channel-configuration/ui/channel-section";
import { ProvidersSection } from "../modules/provider-connections/ui/providers-section";
import { AvataxLegend } from "../modules/ui/avatax-legend";
import { AvataxPageShell } from "../modules/ui/avatax-page-shell";
import { AvataxSetupCard } from "../modules/ui/avatax-setup-card";
import { MatcherSection } from "../modules/ui/matcher-section";
import styles from "../modules/ui/settings-list.module.css";

const DOCS_URL = "https://docs.saleor.io/developer/app-store/apps/avatax/overview";

const ConfigurationPage = () => {
  const { appBridgeState } = useAppBridge();
  const { push } = useRouter();

  const user = appBridgeState?.user;

  return (
    <AvataxPageShell
      title="AvaTax"
      data-test-id="avatax-configuration-page"
      actions={
        <Box display="flex" alignItems="center" gap={4}>
          <TextLink href={DOCS_URL} newTab size={2}>
            Documentation
          </TextLink>
          <Button
            variant="secondary"
            icon={<ScrollText size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            onClick={() => void push("/logs")}
          >
            Logs
          </Button>
        </Box>
      }
      description="Calculate taxes with Avalara AvaTax. Add a configuration with your Avalara credentials, then choose which channels use it."
      aside={<AvataxLegend />}
    >
      {/* `user` arrives with the AppBridge handshake; until then permissions are unknown, not denied. */}
      {user && !user.permissions.includes("MANAGE_APPS") ? (
        <Callout type="error" title="You do not have permission to access this page">
          <Text size={2}>Ask a staff member with the MANAGE_APPS permission.</Text>
        </Callout>
      ) : (
        <Box className={styles.stack}>
          <AvataxSetupCard />
          <ProvidersSection />
          <ChannelSection />
          <MatcherSection />
        </Box>
      )}
    </AvataxPageShell>
  );
};

export default ConfigurationPage;
