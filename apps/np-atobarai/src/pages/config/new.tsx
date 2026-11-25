import { zodResolver } from "@hookform/resolvers/zod";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { useUnsavedChangesGuard } from "@saleor/apps-shared/use-unsaved-changes-guard";
import {
  AppPageHeader,
  Callout,
  DetailPageLayout,
  DetailSettingToggleRow,
  ExitFormDialog,
  Savebar,
  SettingsFieldStack,
  SettingsPageContent,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { Combobox, Input } from "@saleor/react-hook-form-macaw";
import { type NextPage } from "next";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import {
  type NewConfigInput,
  newConfigInputSchema,
} from "@/modules/app-config/trpc-handlers/new-config-input-schema";
import { SHIPPING_COMPANY_CODES } from "@/modules/atobarai/atobarai-shipping-company-code";
import { trpcClient } from "@/modules/trpc/trpc-client";
import { AtobaraiEnvPill } from "@/modules/ui/atobarai-env-pill";
import { AtobaraiLegend } from "@/modules/ui/atobarai-legend";
import { useHasAppAccess } from "@/modules/ui/use-has-app-access";

const FORM_ID = "new_atobarai_config_form";
const CONFIG_LIST_PATH = "/config";

const shippingCompanyOptions = SHIPPING_COMPANY_CODES.map(([code, companyName]) => ({
  value: code as string,
  label: `${companyName} (${code})` as string,
}));

const NewConfiguration: NextPage = () => {
  const { haveAccessToApp, isReady } = useHasAppAccess();
  const { notifyError, notifySuccess } = useDashboardNotification();

  const {
    handleSubmit,
    control,
    formState: { errors, isDirty },
  } = useForm<NewConfigInput>({
    defaultValues: {
      name: "",
      merchantCode: "",
      shippingCompanyCode: "",
      skuAsName: false,
      secretSpCode: "",
      terminalId: "",
      useSandbox: true,
    },
    resolver: zodResolver(newConfigInputSchema),
  });

  const useSandbox = useWatch({ control, name: "useSandbox" });

  /* Dropped only once the server accepted the configuration, not when the submit fires. */
  const [isSaved, setIsSaved] = useState(false);
  const guard = useUnsavedChangesGuard({ enabled: isDirty && !isSaved });

  const {
    mutate: saveConfig,
    isLoading: isSaving,
    isError: isSaveError,
  } = trpcClient.appConfig.saveNewConfig.useMutation({
    onSuccess() {
      notifySuccess("Configuration saved");
      setIsSaved(true);
      guard.navigateWithoutGuard(CONFIG_LIST_PATH);
    },
    onError(error) {
      notifyError("Error saving configuration", error.message);
    },
  });

  if (isReady && !haveAccessToApp) {
    return (
      <Box padding={6}>
        <Callout type="error" title="You do not have permission to access this page">
          <Text size={2}>
            Ask a staff member with the MANAGE_APPS and HANDLE_PAYMENTS permissions.
          </Text>
        </Callout>
      </Box>
    );
  }

  return (
    <DetailPageLayout withSavebar data-test-id="atobarai-config-new-page">
      <AppPageHeader title="New configuration" href={CONFIG_LIST_PATH} hrefTitle="NP Atobarai" />
      <DetailPageLayout.Content>
        <SettingsPageContent
          description="Add your Net Protections credentials. After saving, choose which JPY channels use this configuration."
          aside={<AtobaraiLegend />}
        >
          <Box
            as="form"
            id={FORM_ID}
            display="flex"
            flexDirection="column"
            gap={6}
            onSubmit={handleSubmit((values) => saveConfig(values))}
          >
            <SettingsSection
              title="Net Protections credentials"
              ownership="channel"
              description="Used by every channel you assign to this configuration."
              headerEnd={<AtobaraiEnvPill useSandbox={useSandbox} />}
            >
              <SettingsFieldStack>
                <Input
                  control={control}
                  name="name"
                  label="Configuration name"
                  disabled={isSaving}
                  error={!!errors.name}
                  helperText={
                    errors.name?.message ?? "Only shown in Saleor, e.g. “JP live” or “JP test”."
                  }
                />
                <Input
                  control={control}
                  name="merchantCode"
                  label="Merchant code"
                  disabled={isSaving}
                  error={!!errors.merchantCode}
                  helperText={errors.merchantCode?.message}
                />
                <Input
                  control={control}
                  name="secretSpCode"
                  label="SP code"
                  type="password"
                  disabled={isSaving}
                  error={!!errors.secretSpCode}
                  helperText={errors.secretSpCode?.message}
                />
                <Input
                  control={control}
                  name="terminalId"
                  label="Terminal ID"
                  disabled={isSaving}
                  error={!!errors.terminalId}
                  helperText={errors.terminalId?.message}
                />
              </SettingsFieldStack>
              <Controller
                control={control}
                name="useSandbox"
                render={({ field }) => (
                  <DetailSettingToggleRow
                    title="Use sandbox"
                    description="Send transactions to the Net Protections test environment. Turn off only with production credentials."
                    pressed={field.value}
                    onPressedChange={field.onChange}
                    disabled={isSaving}
                    testId="atobarai-use-sandbox-toggle"
                  />
                )}
              />
            </SettingsSection>

            <SettingsSection
              title="Orders and fulfillment"
              ownership="channel"
              description="What Net Protections receives about each order and shipment."
            >
              <SettingsFieldStack>
                <Combobox
                  control={control}
                  name="shippingCompanyCode"
                  label="Shipping company"
                  options={shippingCompanyOptions}
                  disabled={isSaving}
                  helperText={
                    errors.shippingCompanyCode
                      ? "Choose a shipping company."
                      : "The carrier shown on fulfillment reports sent to Net Protections."
                  }
                />
              </SettingsFieldStack>
              <Controller
                control={control}
                name="skuAsName"
                render={({ field }) => (
                  <DetailSettingToggleRow
                    title="Use SKU as line item name"
                    description="Line items are described by product name by default. Turn on to send the SKU instead."
                    pressed={field.value}
                    onPressedChange={field.onChange}
                    disabled={isSaving}
                    testId="atobarai-sku-as-name-toggle"
                  />
                )}
              />
            </SettingsSection>
          </Box>
        </SettingsPageContent>
      </DetailPageLayout.Content>
      <Savebar>
        <Savebar.Spacer />
        <Savebar.CancelButton
          disabled={isSaving}
          onClick={() => guard.navigateWithoutGuard(CONFIG_LIST_PATH)}
        >
          Cancel
        </Savebar.CancelButton>
        <Savebar.ConfirmButton
          form={FORM_ID}
          disabled={!isDirty || isSaving}
          transitionState={isSaving ? "loading" : isSaveError ? "error" : "default"}
        >
          Save
        </Savebar.ConfirmButton>
      </Savebar>
      <ExitFormDialog
        isOpen={guard.isBlocked}
        onClose={guard.keepEditing}
        onLeave={guard.leave}
        description="The configuration has not been saved yet. Leaving now discards the credentials you entered."
      />
    </DetailPageLayout>
  );
};

export default NewConfiguration;
