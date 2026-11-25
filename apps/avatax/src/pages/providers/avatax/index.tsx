import { Provider } from "jotai";

import { AvataxInstructions } from "../../../modules/avatax/ui/avatax-instructions";
import { CreateAvataxConfiguration } from "../../../modules/avatax/ui/create-avatax-configuration";
import { AvataxPageShell } from "../../../modules/ui/avatax-page-shell";

const NewAvataxPage = () => (
  <AvataxPageShell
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
  </AvataxPageShell>
);

export default NewAvataxPage;
