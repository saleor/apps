import { useDashboardNotification } from "@saleor/apps-shared/use-dashboard-notification";
import { TextLink } from "@saleor/apps-ui";
import { DetailSettingToggleRow, SettingsFieldStack, SettingsSection } from "@saleor/apps-ui-next";
import { Box, Button } from "@saleor/macaw-ui";
import { Input } from "@saleor/react-hook-form-macaw";
import React from "react";
import { Controller, useFormContext } from "react-hook-form";

import { resolveTrpcClientError } from "../../../lib/error-utils";
import { type AvataxConfig, type BaseAvataxConfig } from "../avatax-connection-schema";
import { useAvataxConfigurationStatus } from "./configuration-status";
import { CredentialsStatus } from "./verification-status";

type AvataxConfigurationCredentialsFragmentProps = {
  onValidateCredentials: (input: BaseAvataxConfig) => Promise<unknown>;
  isLoading: boolean;
};

const API_KEYS_HINT = "Avalara → Settings → License → API Keys.";

export const AvataxConfigurationCredentialsFragment = (
  props: AvataxConfigurationCredentialsFragmentProps,
) => {
  const { control, formState, getValues, watch } = useFormContext<AvataxConfig>();
  const { setStatus } = useAvataxConfigurationStatus();

  const { notifyError, notifySuccess } = useDashboardNotification();

  React.useEffect(() => {
    const subscription = watch((_, { name }) => {
      // Force user to reverify when credentials are changed
      if (name === "credentials.password" || name === "credentials.username") {
        setStatus("not_authenticated");
      }
    });

    return () => subscription.unsubscribe();
  }, [setStatus, watch]);

  const verifyCredentials = React.useCallback(async () => {
    const value = getValues();

    try {
      await props.onValidateCredentials({
        credentials: value.credentials,
        isSandbox: value.isSandbox,
      });
      notifySuccess("Credentials verified");
      setStatus("authenticated");
    } catch (e) {
      notifyError("Invalid credentials", resolveTrpcClientError(e));

      setStatus("not_authenticated");
    }
  }, [getValues, notifyError, notifySuccess, props, setStatus]);

  return (
    <SettingsSection
      title="Avalara credentials"
      ownership="channel"
      description="Used by every channel you assign to this configuration. Verify them before anything else."
      headerEnd={
        <Box display="flex" alignItems="center" gap={3}>
          <CredentialsStatus />
          <Button
            variant="secondary"
            disabled={props.isLoading}
            onClick={verifyCredentials}
            data-testid="avatax-credentials-verify-button"
          >
            {props.isLoading ? "Verifying…" : "Verify"}
          </Button>
        </Box>
      }
    >
      <SettingsFieldStack>
        <Input
          control={control}
          name="credentials.username"
          label="Account number"
          helperText={formState.errors.credentials?.username?.message ?? API_KEYS_HINT}
          error={!!formState.errors.credentials?.username}
        />
        <Input
          control={control}
          name="credentials.password"
          type="password"
          label="License key"
          helperText={formState.errors.credentials?.password?.message ?? API_KEYS_HINT}
          error={!!formState.errors.credentials?.password}
        />
        <Input
          control={control}
          name="companyCode"
          label="Company code"
          error={!!formState.errors.companyCode}
          helperText={
            formState.errors.companyCode?.message ?? (
              <>
                The company in Avalara to record transactions under. Prefilled with <i>DEFAULT</i>.{" "}
                <TextLink
                  newTab
                  href="https://developer.avalara.com/erp-integration-guide/sales-tax-badge/transactions/simple-transactions/company-codes/"
                >
                  About company codes
                </TextLink>
              </>
            )
          }
        />
      </SettingsFieldStack>
      <Controller
        control={control}
        name="isSandbox"
        render={({ field }) => (
          <DetailSettingToggleRow
            title="Use sandbox"
            description={
              <>
                Send requests to the Avalara sandbox. Must match your credentials —{" "}
                <TextLink
                  href="https://developer.avalara.com/erp-integration-guide/sales-tax-badge/authentication-in-avatax/sandbox-vs-production/"
                  newTab
                >
                  sandbox vs production
                </TextLink>
                .
              </>
            }
            pressed={field.value}
            onPressedChange={field.onChange}
            testId="avatax-sandbox-toggle"
          />
        )}
      />
    </SettingsSection>
  );
};
