import { StatusLabel } from "@saleor/apps-ui-next";

import { useAvataxConfigurationStatus } from "./configuration-status";

/** Header status for the two steps that have to be verified against Avalara before saving. */
export const CredentialsStatus = () => {
  const { status } = useAvataxConfigurationStatus();

  return status === "not_authenticated" ? (
    <StatusLabel tone="warning">Not verified</StatusLabel>
  ) : (
    <StatusLabel tone="success">Verified</StatusLabel>
  );
};

export const AddressStatus = () => {
  const { status } = useAvataxConfigurationStatus();

  switch (status) {
    case "address_verified":
      return <StatusLabel tone="success">Verified</StatusLabel>;
    case "address_valid":
      return <StatusLabel tone="info">Review suggestions</StatusLabel>;
    case "address_invalid":
      return <StatusLabel tone="error">Invalid</StatusLabel>;
    default:
      return <StatusLabel tone="warning">Not verified</StatusLabel>;
  }
};
