import { AsideInfoCard } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import styles from "./anonymizer-legend.module.css";

/** Left-rail legend: what an anonymized order keeps, and — folded — what the app cannot reach. */
export const AnonymizerLegend = () => (
  <AsideInfoCard
    title="What gets anonymized"
    fold={{
      title: "What is not covered",
      children: (
        <Text size={2} color="default2">
          Only data in the standard orders, customers, addresses, checkouts and gift cards APIs.
          Personal data in metadata, other apps, exports or third-party integrations such as payment
          providers has to be erased there.
        </Text>
      ),
    }}
  >
    <Box display="flex" flexDirection="column" gap={2}>
      <Box as="ul" className={styles.list}>
        <li>
          <Text size={2} color="default2">
            Names, phone, company and street address lines on orders are cleared or replaced.
          </Text>
        </li>
        <li>
          <Text size={2} color="default2">
            The order email is replaced with a random address.
          </Text>
        </li>
        <li>
          <Text size={2} color="default2">
            City, postal code and country are kept, so addresses stay valid for reporting.
          </Text>
        </li>
        <li>
          <Text size={2} color="default2">
            Checkouts, gift cards and customer accounts are deleted, not scrambled.
          </Text>
        </li>
      </Box>
    </Box>
  </AsideInfoCard>
);
