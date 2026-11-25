import { useRouter } from "next/router";
import { useEffect } from "react";

import { NEW_CONFIGURATION_PATH } from "../../modules/provider-connections/ui/providers-section";

/**
 * AvaTax is the only provider, so the old "choose a provider" step had one option. Kept as a
 * redirect so existing links and bookmarks still land on the form.
 */
const ProvidersPage = () => {
  const { replace } = useRouter();

  useEffect(() => {
    void replace(NEW_CONFIGURATION_PATH);
  }, [replace]);

  return null;
};

export default ProvidersPage;
