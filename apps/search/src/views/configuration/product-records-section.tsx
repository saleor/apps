import {
  DetailGroupBox,
  iconSize,
  iconStrokeWidthBySize,
  ListSubheader,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { SlidersHorizontal } from "lucide-react";
import { type Control, useWatch } from "react-hook-form";

import { AlgoliaRootFieldsLabelsMap } from "../../lib/algolia-fields";
import { type ConfigurationFormValues, enabledKeys } from "./configuration-form";
import { FieldToggles } from "./field-toggles";

type Props = {
  control: Control<ConfigurationFormValues>;
  disabled: boolean;
};

export const ProductRecordsSection = ({ control, disabled }: Props) => {
  const productFields = useWatch({ control, name: "productFields" });
  const total = Object.keys(AlgoliaRootFieldsLabelsMap).length;

  return (
    <SettingsSection
      id="products"
      title="Product records"
      ownership="shop"
      description="Fields sent with each product variant. Turn off what your storefront doesn't search or filter by: Algolia limits record size."
    >
      <Box>
        <ListSubheader
          icon={
            <SlidersHorizontal size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
          }
          end={`${enabledKeys(productFields).length} of ${total} sent`}
        >
          Optional fields
        </ListSubheader>
        <FieldToggles
          control={control}
          group="productFields"
          labels={AlgoliaRootFieldsLabelsMap}
          disabled={disabled}
        />
      </Box>
      <DetailGroupBox
        groupId="always-sent"
        variant="flush"
        marginTop={0}
        headerStart={
          <Text size={2}>Always sent: name, SKU, prices, stock, availability, thumbnail</Text>
        }
      >
        <Box paddingX={6} paddingY={4}>
          <Text size={2} color="default2">
            These fields identify the record and power price and stock filters, so they can&apos;t
            be turned off.
          </Text>
        </Box>
      </DetailGroupBox>
    </SettingsSection>
  );
};
