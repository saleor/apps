import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { Callout, SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Box, Button } from "@saleor/macaw-ui";
import { Input } from "@saleor/react-hook-form-macaw";
import { type AddressResolutionModel } from "avatax/lib/models/AddressResolutionModel";
import React from "react";
import { useFormContext } from "react-hook-form";

import { resolveTrpcClientError } from "../../../lib/error-utils";
import { CountryCombobox } from "../../ui/country-combobox";
import { type AvataxConfig } from "../avatax-connection-schema";
import { AvataxAddressResolutionProcessor } from "./avatax-address-resolution-processor";
import styles from "./avatax-configuration-address-fragment.module.css";
import { useAvataxConfigurationStatus } from "./configuration-status";
import { AddressStatus } from "./verification-status";

export type AddressSuggestions = AvataxConfig["address"];

const avataxAddressResolutionProcessor = new AvataxAddressResolutionProcessor();

type AvataxConfigurationAddressFragmentProps = {
  onValidateAddress: (address: AvataxConfig) => Promise<AddressResolutionModel>;
  isLoading: boolean;
};

const suggestionFields: { key: keyof AddressSuggestions; label: string }[] = [
  { key: "street", label: "Street" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "zip", label: "Zip code" },
  { key: "country", label: "Country" },
];

export const AvataxConfigurationAddressFragment = (
  props: AvataxConfigurationAddressFragmentProps,
) => {
  const { control, formState, getValues, setValue, watch } = useFormContext<AvataxConfig>();
  const { status, setStatus } = useAvataxConfigurationStatus();
  const [suggestions, setSuggestions] = React.useState<AddressSuggestions>();

  const { notifyError, notifySuccess, notifyInfo } = useDashboardNotification();

  React.useEffect(() => {
    const subscription = watch((_, { name, type }) => {
      // Force user to reverify when address is changed
      if (
        /*
         * Type is undefined when the fields change is programmatic, so in "applyClickHandler". We don't want to
         * reverify in this case.
         */
        type !== undefined &&
        (name === "address.city" ||
          name === "address.country" ||
          name === "address.state" ||
          name === "address.street" ||
          name === "address.zip")
      ) {
        setSuggestions(undefined);
        setStatus("authenticated");
      }
    });

    return () => subscription.unsubscribe();
  }, [setStatus, watch]);

  const verifyClickHandler = React.useCallback(async () => {
    const config = getValues();

    try {
      const result = await props.onValidateAddress(config);

      const { type, message } =
        avataxAddressResolutionProcessor.resolveAddressResolutionMessage(result);

      if (type === "info") {
        notifyInfo("Address verified", message);
      }

      if (type === "success") {
        notifySuccess("Address verified", message);
      }

      setSuggestions(avataxAddressResolutionProcessor.extractSuggestionsFromResponse(result));
      setStatus("address_valid");
    } catch (e) {
      setStatus("address_invalid");
      notifyError("Invalid address", resolveTrpcClientError(e));
    }
  }, [getValues, notifyError, notifyInfo, notifySuccess, props, setStatus]);

  const applyClickHandler = React.useCallback(() => {
    setStatus("address_verified");
    setSuggestions(undefined);
    setValue("address", {
      city: suggestions?.city ?? "",
      country: suggestions?.country ?? "",
      state: suggestions?.state ?? "",
      street: suggestions?.street ?? "",
      zip: suggestions?.zip ?? "",
    });
  }, [setStatus, setValue, suggestions]);

  const rejectClickHandler = React.useCallback(() => {
    setStatus("address_verified");
    setSuggestions(undefined);
  }, [setStatus]);

  const disabled = status === "not_authenticated";
  const errors = formState.errors.address;

  return (
    <SettingsSection
      title="Ship-from address"
      ownership="channel"
      description={
        disabled
          ? "Verify your credentials first."
          : "Where orders ship from. AvaTax uses it as the origin for every calculation."
      }
      headerEnd={
        <Box display="flex" alignItems="center" gap={3}>
          {disabled ? null : <AddressStatus />}
          {status !== "address_valid" ? (
            <Button
              variant="secondary"
              disabled={props.isLoading || disabled}
              onClick={verifyClickHandler}
              data-testid="avatax-address-verify-button"
            >
              {props.isLoading ? "Verifying…" : "Verify"}
            </Button>
          ) : null}
        </Box>
      }
    >
      {suggestions ? (
        <Box className={styles.suggestions}>
          <Callout
            type="info"
            title="AvaTax suggests a corrected address"
            action={
              <Box display="flex" gap={2}>
                <Button variant="secondary" size="small" onClick={rejectClickHandler}>
                  Keep mine
                </Button>
                <Button size="small" onClick={applyClickHandler}>
                  Apply
                </Button>
              </Box>
            }
          >
            <Box as="dl" className={styles.diff}>
              {suggestionFields
                .filter(({ key }) => suggestions[key])
                .map(({ key, label }) => (
                  <React.Fragment key={key}>
                    <dt>{label}</dt>
                    <dd>{suggestions[key]}</dd>
                  </React.Fragment>
                ))}
            </Box>
          </Callout>
        </Box>
      ) : null}
      <SettingsFieldStack>
        <Input
          control={control}
          disabled={disabled}
          name="address.street"
          label="Street"
          error={!!errors?.street}
          helperText={errors?.street?.message}
        />
        <Box className={styles.grid}>
          <Input
            control={control}
            disabled={disabled}
            name="address.city"
            label="City"
            error={!!errors?.city}
            helperText={errors?.city?.message}
          />
          <Input
            control={control}
            disabled={disabled}
            name="address.state"
            label="State"
            error={!!errors?.state}
            helperText={errors?.state?.message}
          />
          <Input
            control={control}
            disabled={disabled}
            name="address.zip"
            label="Zip code"
            error={!!errors?.zip}
            helperText={errors?.zip?.message}
          />
          <CountryCombobox
            control={control}
            disabled={disabled}
            name="address.country"
            label="Country"
          />
        </Box>
      </SettingsFieldStack>
    </SettingsSection>
  );
};
