import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { ActionDialog, Callout, Savebar, SettingsFieldStack, Skeleton } from "@saleor/apps-ui-next";
import { Text } from "@saleor/macaw-ui";
import { useRouter } from "next/router";
import React from "react";
import { z } from "zod";

import { trpcClient } from "../../trpc/trpc-client";
import { type AvataxConfig, type BaseAvataxConfig } from "../avatax-connection-schema";
import { AvataxObfuscator } from "../avatax-obfuscator";
import { AvataxConfigurationForm } from "./avatax-configuration-form";
import { useAvataxConfigurationStatus } from "./configuration-status";

const avataxObfuscator = new AvataxObfuscator();

export const EditAvataxConfiguration = () => {
  const { setStatus } = useAvataxConfigurationStatus();

  const router = useRouter();
  const { id } = router.query;

  const configurationId = z.string().parse(id ?? "");

  const { refetch: refetchProvidersConfigurationData } =
    trpcClient.providersConfiguration.getAll.useQuery();

  React.useEffect(() => {
    // When editing, we know the address is verified (because it was validated when creating the configuration)
    setStatus("address_verified");
  }, [setStatus]);

  const { notifySuccess, notifyError } = useDashboardNotification();
  const [isDeleteOpen, setIsDeleteOpen] = React.useState(false);
  const {
    mutate: patchMutation,
    isLoading: isPatchLoading,
    isError: isPatchError,
  } = trpcClient.avataxConnection.update.useMutation({
    onSuccess() {
      notifySuccess("Success", "Updated AvaTax configuration");
      refetchProvidersConfigurationData();
    },
    onError(error) {
      notifyError("Error", error.message);
    },
  });

  const { mutate: deleteMutation, isLoading: isDeleteLoading } =
    trpcClient.avataxConnection.delete.useMutation({
      onSuccess() {
        notifySuccess("Success", "Deleted AvaTax configuration");
        refetchProvidersConfigurationData();
        router.push("/configuration");
      },
      onError(error) {
        notifyError("Error", error.message);
      },
    });

  const {
    data,
    isLoading: isGetLoading,
    isError: isGetError,
  } = trpcClient.avataxConnection.getById.useQuery(
    {
      id: configurationId,
    },
    {
      enabled: !!configurationId,
    },
  );

  const submitHandler = React.useCallback(
    (data: AvataxConfig) => {
      patchMutation({
        // todo: remove obfuscation
        value: avataxObfuscator.filterOutObfuscated(data),
        id: configurationId,
      });
    },
    [configurationId, patchMutation],
  );

  const deleteHandler = () => {
    deleteMutation({ id: configurationId });
  };

  const validateAddressMutation = trpcClient.avataxConnection.editValidateAddress.useMutation({});

  const validateAddressHandler = React.useCallback(
    async (config: AvataxConfig) => {
      return validateAddressMutation.mutateAsync({ id: configurationId, value: config });
    },
    [configurationId, validateAddressMutation],
  );

  const validateCredentialsMutation =
    trpcClient.avataxConnection.editValidateCredentials.useMutation({});

  const validateCredentialsHandler = React.useCallback(
    async (config: BaseAvataxConfig) => {
      return validateCredentialsMutation.mutateAsync({ id: configurationId, value: config });
    },
    [configurationId, validateCredentialsMutation],
  );

  const submit = React.useMemo(() => {
    return {
      isLoading: isPatchLoading,
      isError: isPatchError,
      handleFn: submitHandler,
    };
  }, [isPatchLoading, isPatchError, submitHandler]);

  const validateAddress = React.useMemo(() => {
    return {
      isLoading: validateAddressMutation.isLoading,
      handleFn: validateAddressHandler,
    };
  }, [validateAddressHandler, validateAddressMutation]);

  const validateCredentials = React.useMemo(() => {
    return {
      isLoading: validateCredentialsMutation.isLoading,
      handleFn: validateCredentialsHandler,
    };
  }, [validateCredentialsHandler, validateCredentialsMutation]);

  if (isGetLoading) {
    return (
      <SettingsFieldStack>
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} display="block" __height="3rem" __width="100%" borderRadius={2} />
        ))}
      </SettingsFieldStack>
    );
  }

  if (isGetError) {
    return (
      <Callout type="error" title="Could not load this configuration">
        <Text size={2}>Go back to the configuration list and try again.</Text>
      </Callout>
    );
  }

  return (
    <AvataxConfigurationForm
      submit={submit}
      validateAddress={validateAddress}
      validateCredentials={validateCredentials}
      defaultValues={data.config}
      onCancel={() => void router.push("/configuration")}
      savebarStart={
        <>
          <Savebar.DeleteButton
            disabled={isDeleteLoading}
            onClick={() => setIsDeleteOpen(true)}
            data-testid="delete-avatax-button"
          >
            Delete
          </Savebar.DeleteButton>
          <ActionDialog
            open={isDeleteOpen}
            variant="delete"
            title={`Delete ${data.config.name}?`}
            confirmButtonLabel="Delete"
            confirmButtonState={isDeleteLoading ? "loading" : "default"}
            disableClose={isDeleteLoading}
            onClose={() => setIsDeleteOpen(false)}
            onConfirm={deleteHandler}
          >
            <Text size={2} color="default2">
              Channels using this configuration stop calculating taxes with AvaTax until you assign
              another one.
            </Text>
          </ActionDialog>
        </>
      }
    />
  );
};
