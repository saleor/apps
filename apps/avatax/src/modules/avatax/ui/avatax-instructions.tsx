import { TextLink } from "@saleor/apps-ui";
import { AsideInfoCard } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import styles from "./avatax-instructions.module.css";

/** Left-rail legend for the configuration form: what has to be verified before saving. */
export const AvataxInstructions = () => (
  <AsideInfoCard
    title="Verify before saving"
    fold={{
      title: "Why verification fails",
      children: (
        <Box as="ul" className={styles.list}>
          <li>
            <Text size={2} color="default2">
              Credentials: wrong account number or license key, or keys that do not match the
              sandbox setting.
            </Text>
          </li>
          <li>
            <Text size={2} color="default2">
              Address: not in{" "}
              <TextLink href="https://developer.avalara.com/avatax/address-validation/" newTab>
                the format AvaTax expects
              </TextLink>
              . If AvaTax cannot resolve it, tax calculation fails.
            </Text>
          </li>
        </Box>
      ),
    }}
  >
    <Box as="ol" className={styles.list}>
      <li>
        <Text size={2} color="default2">
          Enter your Avalara credentials and click{" "}
          <Text as="span" size={2} fontWeight="medium" color="default1">
            Verify
          </Text>
          . Settings and address unlock after that.
        </Text>
      </li>
      <li>
        <Text size={2} color="default2">
          Enter the ship-from address and click{" "}
          <Text as="span" size={2} fontWeight="medium" color="default1">
            Verify
          </Text>
          . AvaTax may suggest a corrected address — applying it is recommended.
        </Text>
      </li>
      <li>
        <Text size={2} color="default2">
          Save. Changing credentials or the address later asks you to verify again.
        </Text>
      </li>
    </Box>
  </AsideInfoCard>
);
