import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { TextLink } from "@saleor/apps-ui";
import { AsideInfoCard, SettingsFieldStack, Skeleton } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { useRouter } from "next/router";

import { AvataxTaxCodeMatcherTable } from "../../../modules/avatax/ui/avatax-tax-code-matcher-table";
import { trpcClient } from "../../../modules/trpc/trpc-client";
import { AppDashboardLink } from "../../../modules/ui/app-dashboard-link";
import { AvataxPageShell } from "../../../modules/ui/avatax-page-shell";

const MatcherLegend = () => (
  <AsideInfoCard title="How matching works">
    <Box display="flex" flexDirection="column" gap={2}>
      <Text size={2} color="default2">
        A product&apos;s Saleor tax class decides which AvaTax tax code it is sent with. Products
        without a match are taxed at the base rate.
      </Text>
      <Text size={2} color="default2">
        Create tax classes in{" "}
        <AppDashboardLink
          data-testid="avatax-matcher-tax-classes-text-link"
          href="/taxes/tax-classes"
        >
          Configuration → Taxes → Tax classes
        </AppDashboardLink>
        . Search tax codes in the{" "}
        <TextLink href="https://taxcode.avatax.avalara.com" newTab>
          AvaTax tax code finder
        </TextLink>
        .
      </Text>
    </Box>
  </AsideInfoCard>
);

const AvataxMatcher = () => {
  const router = useRouter();
  const { notifyError } = useDashboardNotification();

  const { isLoading } = trpcClient.avataxConnection.verifyConnections.useQuery(undefined, {
    onError: () => {
      notifyError("Error", "You must configure AvaTax first.");
      router.push("/configuration");
    },
  });

  return (
    <AvataxPageShell
      title="Tax code matcher"
      back={{ href: "/configuration", title: "AvaTax" }}
      description="Map Saleor tax classes to AvaTax tax codes. Each change saves when you pick a code."
      aside={<MatcherLegend />}
      data-test-id="avatax-matcher-page"
    >
      {isLoading ? (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      ) : (
        <AvataxTaxCodeMatcherTable />
      )}
    </AvataxPageShell>
  );
};

export default AvataxMatcher;
