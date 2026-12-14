import {
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  RowList,
  RowListItem,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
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
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      ) : taxClasses.length === 0 ? (
        <SettingsFieldStack>
          <EmptyAssignCallout
            icon={<Tags size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
            title="No tax classes"
            description="Create tax classes in Configuration → Taxes → Tax classes, then map them here."
          />
        </SettingsFieldStack>
      ) : (
        <RowList>
          {taxClasses.map((taxClass) => (
            <RowListItem
              key={taxClass.id}
              title={taxClass.name}
              end={
                <Box className={styles.control}>
                  <TaxCodeCombobox
                    taxClassId={taxClass.id}
                    initialValue={findOptionMatchForTaxClass(taxClass.id)}
                  />
                </Box>
              }
            />
          ))}
        </RowList>
      )}
    </SettingsSection>
  );
};
