import { zodResolver } from "@hookform/resolvers/zod";
import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { useUnsavedChangesGuard } from "@saleor/apps-shared/use-unsaved-changes-guard";
import { DeleteConfigurationModalContent } from "@saleor/apps-ui";
import {
  Code,
  ExitFormDialog,
  Savebar,
  SettingsFieldStack,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box, Modal } from "@saleor/macaw-ui";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { type StripeFrontendConfigSerializedFields } from "@/modules/app-config/domain/stripe-config";
import { trpcClient } from "@/modules/trpc/trpc-client";
import {
  CustomerCreationSection,
  isMissingCustomersPermissionError,
} from "@/modules/ui/stripe-configs/customer-creation-section";
import { editStripeConfigFormSchema } from "@/modules/ui/stripe-configs/edit-stripe-config-form-schema";
import {
  inferStripeEnvFromKeys,
  stripeEnvFromKeyPrefix,
} from "@/modules/ui/stripe-configs/infer-stripe-env-from-keys";
import {
  FieldHint,
  StripeConfigFields,
  type StripeConfigFormShape,
} from "@/modules/ui/stripe-configs/stripe-config-fields";
import { StripeEnvBadge } from "@/modules/ui/stripe-configs/stripe-env-badge";

const FORM_ID = "edit_stripe_config_form";
const CONFIG_LIST_PATH = "/config";

export const EditStripeConfigView = ({
  config,
}: {
  config: StripeFrontendConfigSerializedFields;
}) => {
  const { notifyError, notifySuccess } = useDashboardNotification();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  /** Set when the server rejected customer creation because the key lacks the Customers scope. */
  const [customerPermissionError, setCustomerPermissionError] = useState<string | null>(null);

  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors, isDirty },
  } = useForm<StripeConfigFormShape>({
    defaultValues: {
      name: config.name,
      publishableKey: config.publishableKey,
      /** Only the last characters of the saved key are known here, so it starts empty. */
      restrictedKey: "",
      customerCreationEnabled: config.customerCreationEnabled,
    },
    resolver: zodResolver(editStripeConfigFormSchema),
  });

  const publishableKey = useWatch({ control, name: "publishableKey" });
  const restrictedKey = useWatch({ control, name: "restrictedKey" });
  const envHint = inferStripeEnvFromKeys({
    publishableKey,
    restrictedKey,
    keptRestrictedKeyEnv: stripeEnvFromKeyPrefix(config.publishableKey),
  });

  /**
   * Submitting is not enough to drop the guard: react-hook-form reports a successful submit as
   * soon as the mutation is fired, while the changes are only safe once the server accepted them.
   */
  const [isSaved, setIsSaved] = useState(false);

  const guard = useUnsavedChangesGuard({ enabled: isDirty && !isSaved });

  const {
    mutate: updateConfig,
    isLoading: isSaving,
    isError: isSaveError,
  } = trpcClient.appConfig.updateStripeConfig.useMutation({
    onSuccess() {
      notifySuccess("Configuration updated");
      setIsSaved(true);

      guard.navigateWithoutGuard(CONFIG_LIST_PATH);
    },
    onError(error) {
      notifyError("Error updating config", error.message);

      if (isMissingCustomersPermissionError(error)) {
        setCustomerPermissionError(error.message);
        setValue("customerCreationEnabled", false, { shouldDirty: true });
      }
    },
  });

  const { mutate: removeConfig, isLoading: isDeleting } =
    trpcClient.appConfig.removeStripeConfig.useMutation({
      onSuccess() {
        notifySuccess("Configuration deleted");
        setIsSaved(true);

        guard.navigateWithoutGuard(CONFIG_LIST_PATH);
      },
      onError(error) {
        notifyError("Error deleting config", error.message);
      },
    });

  const isBusy = isSaving || isDeleting;

  return (
    <>
      <Modal open={isDeleteModalOpen} onChange={() => setIsDeleteModalOpen(false)}>
        <DeleteConfigurationModalContent
          onDeleteClick={() => {
            removeConfig({ configId: config.id });
            setIsDeleteModalOpen(false);
          }}
        />
      </Modal>

      <Box
        as="form"
        id={FORM_ID}
        /* `display: contents` lets the shell space the sections; the form only groups the fields. */
        display="contents"
        onSubmit={handleSubmit((values) =>
          updateConfig({
            configId: config.id,
            name: values.name,
            publishableKey: values.publishableKey,
            restrictedKey: values.restrictedKey === "" ? null : values.restrictedKey,
            customerCreationEnabled: values.customerCreationEnabled ?? false,
          }),
        )}
      >
        <SettingsSection
          title="Stripe keys"
          ownership="channel"
          description="Keys are used by every channel assigned to this configuration."
          headerEnd={envHint ? <StripeEnvBadge env={envHint} /> : undefined}
          data-test-id="stripe-edit-config-card"
        >
          <SettingsFieldStack>
            <StripeConfigFields
              control={control}
              errors={errors}
              disabled={isBusy}
              restrictedKey={{
                optional: true,
                helperText: (
                  <FieldHint term="Restricted key">
                    is already saved and ends with{" "}
                    <Code>{config.restrictedKey.replace(/^\.+/, "")}</Code>. Leave empty to keep it,
                    or paste a new key to replace it.
                  </FieldHint>
                ),
              }}
            />
          </SettingsFieldStack>
        </SettingsSection>

        <CustomerCreationSection
          control={control}
          disabled={isBusy}
          permissionError={customerPermissionError}
          onToggle={() => setCustomerPermissionError(null)}
        />
      </Box>

      <Savebar>
        <Savebar.DeleteButton disabled={isBusy} onClick={() => setIsDeleteModalOpen(true)}>
          Delete
        </Savebar.DeleteButton>
        <Savebar.Spacer />
        <Savebar.CancelButton
          disabled={isBusy}
          onClick={() => guard.navigateWithoutGuard(CONFIG_LIST_PATH)}
        >
          Cancel
        </Savebar.CancelButton>
        <Savebar.ConfirmButton
          form={FORM_ID}
          disabled={!isDirty || isBusy}
          transitionState={isSaving ? "loading" : isSaveError ? "error" : "default"}
        >
          Save
        </Savebar.ConfirmButton>
      </Savebar>

      <ExitFormDialog
        isOpen={guard.isBlocked}
        onClose={guard.keepEditing}
        onLeave={guard.leave}
        description="Changes to this configuration have not been saved yet."
      />
    </>
  );
};
