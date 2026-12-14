import { RowList, RowListItem, SettingsSection } from "@saleor/apps-ui-next";
import { Button } from "@saleor/macaw-ui";
import { useRouter } from "next/router";

import { trpcClient } from "../trpc/trpc-client";

export const MATCHER_PATH = "/providers/avatax/matcher";

export const MatcherSection = () => {
  const router = useRouter();
  const { data: connections = [], isLoading } = trpcClient.providersConfiguration.getAll.useQuery();
  const hasConfiguration = connections.some(({ provider }) => provider === "avatax");

  return (
    <SettingsSection
      title="Tax code matcher"
      ownership="shop"
      description="Map Saleor tax classes to AvaTax tax codes, so products are taxed by what they are rather than at the base rate."
      data-test-id="matcher-table"
    >
      <RowList>
        <RowListItem
          title="Tax class mapping"
          description={
            hasConfiguration
              ? "Applies to every channel that uses AvaTax."
              : "Needs at least one AvaTax configuration."
          }
          end={
            <Button
              variant="secondary"
              disabled={isLoading || !hasConfiguration}
              onClick={() => void router.push(MATCHER_PATH)}
              data-testid="avatax-matcher-configure-button"
            >
              Map tax classes
            </Button>
          }
        />
      </RowList>
    </SettingsSection>
  );
};
