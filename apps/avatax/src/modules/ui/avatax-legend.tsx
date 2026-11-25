import { TextLink } from "@saleor/apps-ui";
import { AsideInfoCard } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import { AppDashboardLink } from "./app-dashboard-link";

/** Left-rail legend for the configuration hub: how a channel ends up using AvaTax. */
export const AvataxLegend = () => (
  <AsideInfoCard
    title="How AvaTax calculates taxes"
    fold={{
      title: "Flat vs dynamic rates",
      children: (
        <Text size={2} color="default2">
          Saleor can use flat rates you enter yourself, or delegate calculation to an app. AvaTax is
          the second kind: Saleor asks the app for taxes on every checkout and order in channels set
          to use it. Read more in the{" "}
          <TextLink newTab href="https://docs.saleor.io/developer/taxes">
            Saleor taxes documentation
          </TextLink>
          .
        </Text>
      ),
    }}
  >
    <Box display="flex" flexDirection="column" gap={2}>
      <Text size={2} color="default2">
        A channel uses AvaTax once two things are true:
      </Text>
      <Text size={2} color="default2">
        1. In <AppDashboardLink href="/taxes/channels">Configuration → Taxes</AppDashboardLink>, the
        channel calculates taxes with this app.
      </Text>
      <Text size={2} color="default2">
        2. Here, the channel is assigned an AvaTax configuration.
      </Text>
    </Box>
  </AsideInfoCard>
);
