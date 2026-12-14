import { zodResolver } from "@hookform/resolvers/zod";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { useUnsavedChangesGuard } from "@saleor/apps-shared/use-unsaved-changes-guard";
import {
  AppPageShell,
  ExitFormDialog,
  Savebar,
  SettingsFieldStack,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
import { type NextPage } from "next";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { newStripeConfigInputSchema } from "@/modules/app-config/trpc-handlers/new-stripe-config-input-schema";
import { trpcClient } from "@/modules/trpc/trpc-client";
import { MissingAppAccess } from "@/modules/ui/missing-app-access";
import {
  CustomerCreationSection,
  isMissingCustomersPermissionError,
} from "@/modules/ui/stripe-configs/customer-creation-section";
import { inferStripeEnvFromKeys } from "@/modules/ui/stripe-configs/infer-stripe-env-from-keys";
import {
  StripeConfigFields,
  type StripeConfigFormShape,
} from "@/modules/ui/stripe-configs/stripe-config-fields";
import { StripeEnvBadge } from "@/modules/ui/stripe-configs/stripe-env-badge";
import { StripeModeLegend } from "@/modules/ui/stripe-setup/stripe-mode-legend";
import { useHasAppAccess } from "@/modules/ui/use-has-app-access";

const FORM_ID = "new_stripe_config_form";
const CONFIG_LIST_PATH = "/config";

const NewConfiguration: NextPage = () => {
  const { haveAccessToApp, isReady } = useHasAppAccess();
  const { notifyError, notifySuccess } = useDashboardNotification();

  /** Set when the server rejected customer creation because the key lacks the Customers scope. */
  const [customerPermissionError, setCustomerPermissionError] = useState<string | null>(null);

  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<StripeConfigFormShape>({
    defaultValues: {
      name: "",
      publishableKey: "",
      restrictedKey: "",
      customerCreationEnabled: false,
    },
    resolver: zodResolver(newStripeConfigInputSchema),
  });

  const publishableKey = useWatch({ control, name: "publishableKey" });
  const restrictedKey = useWatch({ control, name: "restrictedKey" });
  const envHint = inferStripeEnvFromKeys({ publishableKey, restrictedKey });

  /**
   * Submitting is not enough to drop the guard: react-hook-form reports a successful submit as
   * soon as the mutation is fired, while the keys are only safe once the server accepted them.
   */
  const [isSaved, setIsSaved] = useState(false);

  const guard = useUnsavedChangesGuard({ enabled: isDirty && !isSaved });

  /**
   * Saving creates a Stripe webhook, so a second submit would leave an orphaned
   * configuration behind — the savebar and inputs stay locked while it is in flight.
   */
  const {
    mutate: saveConfig,
    isLoading: isSaving,
    isError: isSaveError,
  } = trpcClient.appConfig.saveNewStripeConfig.useMutation({
    onSuccess() {
      notifySuccess("Configuration saved");
      setIsSaved(true);

      guard.navigateWithoutGuard(CONFIG_LIST_PATH);
    },
    onError(error) {
      notifyError("Error saving config", error.message);

      if (isMissingCustomersPermissionError(error)) {
        setCustomerPermissionError(error.message);
        setValue("customerCreationEnabled", false, { shouldDirty: true });
      }
    },
  });

  /*
   * The empty form is safe to show while AppBridge handshakes - Save stays disabled until the
   * user types. Only claim missing access once permissions are actually known.
   */
  if (isReady && !haveAccessToApp) {
    return <MissingAppAccess />;
  }

  return (
    <AppPageShell
      title="New Stripe configuration"
      back={{ href: CONFIG_LIST_PATH, title: "Configuration" }}
      description={
        <>
          Add a Stripe configuration. After saving, assign it to the Saleor channels that should use
          these keys on the configuration card.
        </>
      }
      aside={<StripeModeLegend />}
      savebar={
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
      }
      data-test-id="stripe-config-new-page"
    >
      <Box
        as="form"
        id={FORM_ID}
        /* `display: contents` lets the shell space the sections; the form only groups the fields. */
        display="contents"
        onSubmit={handleSubmit((values) => saveConfig(values))}
      >
        <SettingsSection
          title="Stripe keys"
          ownership="channel"
          description="Keys are used by every channel you assign to this configuration."
          headerEnd={envHint ? <StripeEnvBadge env={envHint} /> : undefined}
          data-test-id="stripe-new-config-card"
        >
          <SettingsFieldStack>
            <StripeConfigFields control={control} errors={errors} disabled={isSaving} />
          </SettingsFieldStack>
        </SettingsSection>

        <CustomerCreationSection
          control={control}
          disabled={isSaving}
          permissionError={customerPermissionError}
          onToggle={() => setCustomerPermissionError(null)}
        />
      </Box>
      <ExitFormDialog
        isOpen={guard.isBlocked}
        onClose={guard.keepEditing}
        onLeave={guard.leave}
        description="The configuration has not been saved yet. Leaving now discards the keys you entered."
      />
    </AppPageShell>
  );
};

export default NewConfiguration;
