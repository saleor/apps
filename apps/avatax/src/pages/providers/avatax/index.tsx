import { AppPageShell } from "@saleor/apps-ui-next";
import { Provider } from "jotai";

import { AvataxInstructions } from "../../../modules/avatax/ui/avatax-instructions";
import { CreateAvataxConfiguration } from "../../../modules/avatax/ui/create-avatax-configuration";

const NewAvataxPage = () => (
  <AppPageShell
    title="New AvaTax configuration"
    back={{ href: "/configuration", title: "AvaTax" }}
    description="Connect an Avalara account. After saving, choose which channels use this configuration."
    aside={<AvataxInstructions />}
    withSavebar
    data-test-id="avatax-new-configuration-page"
  >
    <Provider>
      <CreateAvataxConfiguration />
    </Provider>
  </AppPageShell>
);

export default NewAvataxPage;
