import { AsideInfoCard, FlowSteps } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import { AtobaraiEnvPill } from "./atobarai-env-pill";
import styles from "./atobarai-legend.module.css";

/** Left-rail legend shared by the configuration list and the new configuration form. */
export const AtobaraiLegend = () => (
  <AsideInfoCard
    title="Sandbox vs live"
    fold={{
      title: "Before you start",
      children: (
        <FlowSteps
          steps={[
            {
              text: (
                <>
                  Enroll with Net Protections. They send the{" "}
                  <Text as="span" size={2} fontWeight="medium" color="default1">
                    Merchant code, SP code and Terminal ID
                  </Text>{" "}
                  — one set for the test environment and one for production.
                </>
              ),
            },
            {
              text: (
                <>
                  Make sure the Saleor channel uses{" "}
                  <Text as="span" size={2} fontWeight="medium" color="default1">
                    JPY
                  </Text>
                  . Channels in other currencies cannot take NP Atobarai payments and are not
                  listed.
                </>
              ),
            },
          ]}
        />
      ),
    }}
  >
    <Text size={2} color="default2">
      Each configuration talks to one Net Protections environment. Use a sandbox configuration on a
      test channel before assigning a live one.
    </Text>
    <Box as="ul" className={styles.modes}>
      <Box as="li" className={styles.mode}>
        <Box>
          <AtobaraiEnvPill useSandbox />
        </Box>
        <Text size={1} color="default2">
          Test environment — no real invoices are issued to customers.
        </Text>
      </Box>
      <Box as="li" className={styles.mode}>
        <Box>
          <AtobaraiEnvPill useSandbox={false} />
        </Box>
        <Text size={1} color="default2">
          Production — customers receive real deferred-payment invoices.
        </Text>
      </Box>
    </Box>
  </AsideInfoCard>
);
