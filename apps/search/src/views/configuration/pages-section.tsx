import {
  Callout,
  DetailGroupBox,
  SettingsSection,
  Skeleton,
  ToggleChip,
} from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { type Control, Controller, useWatch } from "react-hook-form";

import { AlgoliaPageFieldsLabelsMap } from "../../lib/algolia-fields";
import { type ConfigurationFormValues, enabledKeys } from "./configuration-form";
import { FieldToggles } from "./field-toggles";
import styles from "./pages-section.module.css";

type Props = {
  control: Control<ConfigurationFormValues>;
  /** `undefined` while loading. */
  pageTypes: Array<{ id: string; name: string }> | undefined;
  canManagePages: boolean;
  disabled: boolean;
};

export const PagesSection = ({ control, pageTypes, canManagePages, disabled }: Props) => {
  const pageFields = useWatch({ control, name: "pageFields" });
  const total = Object.keys(AlgoliaPageFieldsLabelsMap).length;

  return (
    <SettingsSection
      id="pages"
      title="Pages"
      ownership="shop"
      description="Only pages of the selected types are sent. With no type selected, pages aren't indexed."
    >
      {!canManagePages ? (
        <Box paddingX={6} paddingY={5}>
          <Callout type="warning" title="The app can't read pages">
            Indexing pages needs the MANAGE_PAGES permission. Reinstall the app to grant it; its
            configuration is lost on reinstall.
          </Callout>
        </Box>
      ) : (
        <>
          <Controller
            control={control}
            name="pageTypeIds"
            render={({ field }) => (
              <Box className={styles.chips}>
                {pageTypes === undefined ? (
                  <Skeleton display="block" __height="2rem" __width="100%" borderRadius={2} />
                ) : pageTypes.length === 0 ? (
                  <Text size={2} color="default2">
                    This store has no page types.
                  </Text>
                ) : (
                  pageTypes.map((pageType) => (
                    <ToggleChip
                      key={pageType.id}
                      pressed={field.value.includes(pageType.id)}
                      disabled={disabled}
                      onPressedChange={(pressed) =>
                        field.onChange(
                          pressed
                            ? [...field.value, pageType.id]
                            : field.value.filter((id) => id !== pageType.id),
                        )
                      }
                    >
                      {pageType.name}
                    </ToggleChip>
                  ))
                )}
              </Box>
            )}
          />
          <DetailGroupBox
            groupId="page-fields"
            variant="flush"
            marginTop={0}
            headerStart={
              <Text size={2}>
                Page fields · {enabledKeys(pageFields).length} of {total} sent
              </Text>
            }
          >
            <FieldToggles
              control={control}
              group="pageFields"
              labels={AlgoliaPageFieldsLabelsMap}
              disabled={disabled}
            />
          </DetailGroupBox>
        </>
      )}
    </SettingsSection>
  );
};
