import {
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { Tags } from "lucide-react";

import styles from "../../ui/settings-list.module.css";
import { TaxCodeCombobox } from "./tax-code-combobox";
import { useTaxClassesWithMatches } from "./use-tax-classes-with-matches";

export const AvataxTaxCodeMatcherTable = () => {
  const { taxClasses, isLoading, findOptionMatchForTaxClass } = useTaxClassesWithMatches();

  return (
    <SettingsSection
      title="Tax classes"
      ownership="shop"
      description="Applies to every channel that uses AvaTax."
    >
      {isLoading ? (
        <Box className={styles.padded}>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </Box>
      ) : taxClasses.length === 0 ? (
        <Box className={styles.padded}>
          <EmptyAssignCallout
            icon={<Tags size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No tax classes"
            description="Create tax classes in Configuration → Taxes → Tax classes, then map them here."
          />
        </Box>
      ) : (
        <Box className={styles.list}>
          {taxClasses.map((taxClass) => (
            <Box key={taxClass.id} className={styles.row}>
              <Box className={styles.label}>
                <Text size={3} fontWeight="medium">
                  {taxClass.name}
                </Text>
              </Box>
              <Box className={styles.control}>
                <TaxCodeCombobox
                  taxClassId={taxClass.id}
                  initialValue={findOptionMatchForTaxClass(taxClass.id)}
                />
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </SettingsSection>
  );
};
