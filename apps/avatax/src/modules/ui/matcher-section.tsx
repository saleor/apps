import { SettingsSection } from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { useRouter } from "next/router";

import { trpcClient } from "../trpc/trpc-client";
import styles from "./settings-list.module.css";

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
      <Box className={styles.row}>
        <Box className={styles.label}>
          <Text size={3} fontWeight="medium">
            Tax class mapping
          </Text>
          <Text size={1} color="default2">
            {hasConfiguration
              ? "Applies to every channel that uses AvaTax."
              : "Needs at least one AvaTax configuration."}
          </Text>
        </Box>
        <Button
          variant="secondary"
          disabled={isLoading || !hasConfiguration}
          onClick={() => void router.push(MATCHER_PATH)}
          data-testid="avatax-matcher-configure-button"
        >
          Map tax classes
        </Button>
      </Box>
    </SettingsSection>
  );
};
