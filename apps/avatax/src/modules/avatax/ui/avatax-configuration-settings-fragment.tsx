import { TextLink } from "@saleor/apps-ui";
import { DetailSettingToggleRow, SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Input } from "@saleor/react-hook-form-macaw";
import { type ReactNode } from "react";
import { Controller, type FieldPath, useFormContext } from "react-hook-form";

import { type AvataxConfig } from "../avatax-connection-schema";
import { useAvataxConfigurationStatus } from "./configuration-status";

type BooleanField = Extract<
  FieldPath<AvataxConfig>,
  "isDocumentRecordingEnabled" | "isAutocommit" | "isExemptionStatusPublicMetadataEnabled"
>;

const toggles: { name: BooleanField; title: string; description: ReactNode }[] = [
  {
    name: "isDocumentRecordingEnabled",
    title: "Document recording",
    description: (
      <>
        When off, documents are always sent as <i>SalesOrder</i>, so no transactions are recorded in
        AvaTax.{" "}
        <TextLink
          href="https://developer.avalara.com/ecommerce-integration-guide/sales-tax-badge/designing/disable-document-recording/"
          newTab
        >
          Learn more
        </TextLink>
      </>
    ),
  },
  {
    name: "isAutocommit",
    title: "Autocommit",
    description: (
      <>
        Commit orders to AvaTax automatically.{" "}
        <TextLink
          href="https://developer.avalara.com/communications/dev-guide_rest_v2/commit-uncommit/"
          newTab
        >
          About committing
        </TextLink>
      </>
    ),
  },
  {
    name: "isExemptionStatusPublicMetadataEnabled",
    title: "Write tax exemption status to metadata",
    description: (
      <>
        After calculating taxes, store on the checkout or order whether an exemption applied — for a
        storefront badge or reporting.{" "}
        <TextLink
          newTab
          href="https://docs.saleor.io/developer/app-store/apps/avatax/configuration#tax-exemption-status-metadata"
        >
          Read docs
        </TextLink>
      </>
    ),
  },
];

export const AvataxConfigurationSettingsFragment = () => {
  const { control, formState } = useFormContext<AvataxConfig>();
  const { status } = useAvataxConfigurationStatus();

  const disabled = status === "not_authenticated";

  return (
    <SettingsSection
      title="Tax calculation"
      ownership="channel"
      description={
        disabled ? "Verify your credentials first." : "How orders are recorded in AvaTax."
      }
    >
      <SettingsFieldStack>
        <Input
          disabled={disabled}
          control={control}
          name="shippingTaxCode"
          label="Shipping tax code (optional)"
          error={!!formState.errors.shippingTaxCode}
          helperText={
            formState.errors.shippingTaxCode?.message ?? (
              <>
                Sent for the shipping line.{" "}
                <TextLink newTab href="https://taxcode.avatax.avalara.com">
                  Find AvaTax tax codes
                </TextLink>
              </>
            )
          }
        />
      </SettingsFieldStack>
      {toggles.map((toggle) => (
        <Controller
          key={toggle.name}
          control={control}
          name={toggle.name}
          render={({ field }) => (
            <DetailSettingToggleRow
              title={toggle.title}
              description={toggle.description}
              pressed={Boolean(field.value)}
              onPressedChange={field.onChange}
              disabled={disabled}
              testId={`avatax-${toggle.name}-toggle`}
            />
          )}
        />
      ))}
    </SettingsSection>
  );
};
