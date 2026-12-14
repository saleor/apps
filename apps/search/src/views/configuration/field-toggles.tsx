import { Code, RowList, RowListItem } from "@saleor/apps-ui-next";
import { Toggle } from "@saleor/macaw-ui";
import { type Control, Controller, type FieldPath } from "react-hook-form";

import { type ConfigurationFormValues } from "./configuration-form";

type Props = {
  control: Control<ConfigurationFormValues>;
  group: "productFields" | "pageFields";
  labels: Record<string, string>;
  disabled: boolean;
};

/** One toggle row per optional Algolia field, with its record key under the label. */
export const FieldToggles = ({ control, group, labels, disabled }: Props) => (
  <RowList>
    {Object.entries(labels).map(([key, label]) => (
      <RowListItem
        key={key}
        title={label}
        description={<Code>{key}</Code>}
        end={
          <Controller
            control={control}
            name={`${group}.${key}` as FieldPath<ConfigurationFormValues>}
            render={({ field }) => (
              <Toggle
                pressed={Boolean(field.value)}
                disabled={disabled}
                onPressedChange={field.onChange}
                aria-label={label}
              />
            )}
          />
        }
      />
    ))}
  </RowList>
);
