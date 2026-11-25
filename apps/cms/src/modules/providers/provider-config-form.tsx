import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { useUnsavedChangesGuard } from "@saleor/apps-shared/use-unsaved-changes-guard";
import { ActionDialog, ExitFormDialog, Savebar } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { useRouter } from "next/router";
import { type ReactNode, useState } from "react";
import { type FieldValues, FormProvider, type UseFormReturn } from "react-hook-form";

import { type ProvidersConfig } from "../configuration";
import { trpcClient } from "../trpc/trpc-client";

const FORM_ID = "provider-config-form";
const CONFIGURATION_PATH = "/configuration";

/**
 * Everything around a provider's fields: the `<form>`, the bottom save bar, the unsaved-changes
 * guard and, on edit, the delete confirmation. Each provider form only renders its sections.
 */
export const ProviderConfigForm = <T extends FieldValues>({
  form,
  configId,
  toInput,
  canSave = true,
  children,
}: {
  form: UseFormReturn<T>;
  /** Set on the edit page. Without it the form creates a new configuration. */
  configId?: string;
  toInput(values: T): ProvidersConfig.AnyInputShape;
  /** False while the form still lacks what saving needs, e.g. the CMS schema is not loaded yet. */
  canSave?: boolean;
  children: ReactNode;
}) => {
  const { notifySuccess, notifyError } = useDashboardNotification();
  const router = useRouter();
  const utils = trpcClient.useContext();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const guard = useUnsavedChangesGuard({ enabled: form.formState.isDirty });

  const leaveToConfiguration = async () => {
    await Promise.all([
      utils.providersConfigs.getAll.invalidate(),
      utils.channelsProvidersConnection.fetchConnections.invalidate(),
    ]);
    guard.navigateWithoutGuard(CONFIGURATION_PATH);
  };

  const onError = (error: { message: string }) => notifyError("Error", error.message);

  const addMutation = trpcClient.providersConfigs.addOne.useMutation({
    onSuccess: async () => {
      notifySuccess("Configuration saved");
      await leaveToConfiguration();
    },
    onError,
  });

  const updateMutation = trpcClient.providersConfigs.updateOne.useMutation({
    onSuccess: async () => {
      notifySuccess("Configuration saved");
      await leaveToConfiguration();
    },
    onError,
  });

  const deleteMutation = trpcClient.providersConfigs.deleteOne.useMutation({
    onSuccess: async () => {
      setDeleteOpen(false);
      notifySuccess("Configuration deleted");
      await leaveToConfiguration();
    },
    onError,
  });

  const saveMutation = configId ? updateMutation : addMutation;

  const submit = form.handleSubmit((values) => {
    const input = toInput(values);

    if (configId) {
      updateMutation.mutate({ ...input, id: configId });
    } else {
      addMutation.mutate(input);
    }
  });

  return (
    <FormProvider {...form}>
      <Box as="form" id={FORM_ID} onSubmit={submit} display="flex" flexDirection="column" gap={6}>
        {children}
      </Box>
      <Savebar>
        {configId && (
          <Savebar.DeleteButton onClick={() => setDeleteOpen(true)}>Delete</Savebar.DeleteButton>
        )}
        <Savebar.Spacer />
        <Savebar.CancelButton onClick={() => void router.push(CONFIGURATION_PATH)}>
          Cancel
        </Savebar.CancelButton>
        <Savebar.ConfirmButton
          form={FORM_ID}
          disabled={!canSave || !form.formState.isDirty || saveMutation.isLoading}
          transitionState={
            saveMutation.isLoading ? "loading" : saveMutation.isError ? "error" : "default"
          }
        >
          Save
        </Savebar.ConfirmButton>
      </Savebar>
      <ExitFormDialog isOpen={guard.isBlocked} onClose={guard.keepEditing} onLeave={guard.leave} />
      {configId && (
        <ActionDialog
          open={deleteOpen}
          variant="delete"
          title="Delete configuration?"
          onClose={() => setDeleteOpen(false)}
          onConfirm={() => deleteMutation.mutate({ id: configId })}
          confirmButtonState={deleteMutation.isLoading ? "loading" : "default"}
          disableClose={deleteMutation.isLoading}
        >
          <Text size={3}>
            Its channel connections are deleted too, so those channels stop syncing products.
            Content already in the CMS stays.
          </Text>
        </ActionDialog>
      )}
    </FormProvider>
  );
};
