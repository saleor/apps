import { zodResolver } from "@hookform/resolvers/zod";
import { Savebar, SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
import { Input } from "@saleor/react-hook-form-macaw";
import { type AddressResolutionModel } from "avatax/lib/models/AddressResolutionModel";
import React from "react";
import { FormProvider, useForm } from "react-hook-form";

import {
  type AvataxConfig,
  avataxConfigSchema,
  type BaseAvataxConfig,
  defaultAvataxConfig,
} from "../avatax-connection-schema";
import { AvataxConfigurationAddressFragment } from "./avatax-configuration-address-fragment";
import { AvataxConfigurationCredentialsFragment } from "./avatax-configuration-credentials-fragment";
import { AvataxConfigurationSettingsFragment } from "./avatax-configuration-settings-fragment";
import { useAvataxConfigurationStatus } from "./configuration-status";

const FORM_ID = "avatax-configuration-form";

type AvataxConfigurationFormProps = {
  submit: {
    handleFn: (data: AvataxConfig) => void;
    isLoading: boolean;
    isError?: boolean;
  };
  validateAddress: {
    handleFn: (config: AvataxConfig) => Promise<AddressResolutionModel>;
    isLoading: boolean;
  };
  validateCredentials: {
    handleFn: (config: BaseAvataxConfig) => Promise<unknown>;
    isLoading: boolean;
  };
  defaultValues: AvataxConfig;
  /** Left side of the save bar: Delete on the edit page, nothing on create. */
  savebarStart?: React.ReactNode;
  onCancel: () => void;
};

/**
 * Save stays disabled until the address is verified — the same gate as before, now explained by
 * the status labels in the Credentials and Address section headers.
 */
export const AvataxConfigurationForm = (props: AvataxConfigurationFormProps) => {
  const { status } = useAvataxConfigurationStatus();
  const formMethods = useForm({
    defaultValues: defaultAvataxConfig,
    resolver: zodResolver(avataxConfigSchema),
  });

  const { handleSubmit, control, formState, reset } = formMethods;

  React.useEffect(() => {
    reset(props.defaultValues);
  }, [props.defaultValues, reset]);

  const submitHandler = React.useCallback(
    (data: AvataxConfig) => {
      props.submit.handleFn(data);
    },
    [props],
  );

  return (
    <FormProvider {...formMethods}>
      <Box
        as="form"
        id={FORM_ID}
        onSubmit={handleSubmit(submitHandler)}
        data-testid="avatax-configuration-form"
        /* `display: contents` lets the shell space the sections; the form only groups the fields. */
        display="contents"
      >
        <SettingsSection
          title="General"
          ownership="channel"
          description="Only shown in Saleor, to tell configurations apart."
        >
          <SettingsFieldStack>
            <Input
              control={control}
              name="name"
              label="Configuration name"
              error={!!formState.errors.name}
              helperText={formState.errors.name?.message ?? "For example “US production”."}
            />
          </SettingsFieldStack>
        </SettingsSection>
        <AvataxConfigurationCredentialsFragment
          onValidateCredentials={props.validateCredentials.handleFn}
          isLoading={props.validateCredentials.isLoading}
        />
        <AvataxConfigurationSettingsFragment />
        <AvataxConfigurationAddressFragment
          onValidateAddress={props.validateAddress.handleFn}
          isLoading={props.validateAddress.isLoading}
        />
      </Box>
      <Savebar>
        {props.savebarStart}
        <Savebar.Spacer />
        <Savebar.CancelButton disabled={props.submit.isLoading} onClick={props.onCancel}>
          Cancel
        </Savebar.CancelButton>
        <Savebar.ConfirmButton
          form={FORM_ID}
          disabled={props.submit.isLoading || status !== "address_verified"}
          transitionState={
            props.submit.isLoading ? "loading" : props.submit.isError ? "error" : "default"
          }
          data-testid="avatax-configuration-save-button"
        >
          Save
        </Savebar.ConfirmButton>
      </Savebar>
    </FormProvider>
  );
};
