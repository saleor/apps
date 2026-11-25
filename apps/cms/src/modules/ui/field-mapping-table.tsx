import { Box, Text } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

import {
  type SaleorProviderFieldsMappingKey,
  SaleorProviderFieldsMappingKeys,
} from "../configuration";
import { printSaleorProductFields } from "../configuration/print-saleor-product-fields";
import styles from "./field-mapping-table.module.css";

/**
 * Saleor variant field → CMS field, one row per field. Every provider maps the same Saleor fields;
 * only the control on the right differs (free text, or a select filled from the CMS schema).
 */
export const FieldMappingTable = ({
  providerName,
  renderControl,
}: {
  providerName: string;
  renderControl(field: SaleorProviderFieldsMappingKey): ReactNode;
}) => (
  <Box>
    <Box className={`${styles.row} ${styles.head}`}>
      <Text size={2} color="default2">
        Saleor field
      </Text>
      <Text size={2} color="default2">
        {providerName} field
      </Text>
    </Box>
    {SaleorProviderFieldsMappingKeys.map((field) => (
      <Box key={field} className={styles.row}>
        <Box display="flex" flexDirection="column">
          <Text size={3} fontWeight="medium">
            {printSaleorProductFields(field)}
          </Text>
          <Text size={2} color="default2">
            {field === "channels" ? "JSON field" : "Text field"}
          </Text>
        </Box>
        {renderControl(field)}
      </Box>
    ))}
  </Box>
);

/** Description for the mapping section: the field type rule is what merchants get wrong. */
export const fieldMappingDescription = (providerName: string) =>
  `Choose the ${providerName} field that stores each Saleor value. Use Text fields, except Channels, which needs a JSON field.`;
