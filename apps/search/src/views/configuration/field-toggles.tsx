import { Box, Text, Toggle } from "@saleor/macaw-ui";
import { type Control, Controller, type FieldPath } from "react-hook-form";

import { type ConfigurationFormValues } from "./configuration-form";
import styles from "./field-toggles.module.css";

type Props = {
  control: Control<ConfigurationFormValues>;
  group: "productFields" | "pageFields";
  labels: Record<string, string>;
  disabled: boolean;
};

/** One toggle row per optional Algolia field, with its record key next to the label. */
export const FieldToggles = ({ control, group, labels, disabled }: Props) => (
  <Box className={styles.list}>
    {Object.entries(labels).map(([key, label]) => (
      <Box key={key} className={styles.row}>
        <Box className={styles.label}>
          <Text size={3}>{label}</Text>
          <Box>
            <span className={styles.fieldKey}>{key}</span>
          </Box>
        </Box>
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
      </Box>
    ))}
  </Box>
);
