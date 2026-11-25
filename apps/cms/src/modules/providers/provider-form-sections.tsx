import {
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Input } from "@saleor/react-hook-form-macaw";
import { Columns2 } from "lucide-react";
import { useFormContext } from "react-hook-form";

import { SettingsListPadded } from "../ui/settings-list";

/** First section of every provider form. Reads the form from `ProviderConfigForm`'s context. */
export const ConfigNameSection = () => {
  const { control } = useFormContext<{ configName: string }>();

  return (
    <SettingsSection
      title="General"
      ownership="channel"
      description="Only shown in this app, to tell configurations apart."
    >
      <SettingsFieldStack>
        <Input
          control={control}
          name="configName"
          label="Configuration name"
          helperText="For example “staging” or “production”."
        />
      </SettingsFieldStack>
    </SettingsSection>
  );
};

/** Placeholder while the edit page loads the stored configuration. */
export const ProviderFormSkeleton = () => (
  <Skeleton display="block" __height="12rem" __width="100%" borderRadius={2} />
);

/** Fields-mapping body until the CMS schema is loaded: the select options come from it. */
export const FieldMappingPending = ({
  title = "Fields not loaded yet",
  description,
}: {
  title?: string;
  description: string;
}) => (
  <SettingsListPadded>
    <EmptyAssignCallout
      icon={<Columns2 size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
      title={title}
      description={description}
    />
  </SettingsListPadded>
);
