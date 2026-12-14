import { AppPageShell } from "@saleor/apps-ui-next";
import { Provider } from "jotai";

import { AvataxInstructions } from "../../../../modules/avatax/ui/avatax-instructions";
import { EditAvataxConfiguration } from "../../../../modules/avatax/ui/edit-avatax-configuration";

const EditAvataxPage = () => (
  <AppPageShell
    title="Edit AvaTax configuration"
    back={{ href: "/configuration", title: "AvaTax" }}
    description="Changing credentials or the address asks you to verify them again before saving."
    aside={<AvataxInstructions />}
    withSavebar
    data-test-id="avatax-edit-configuration-page"
  >
    <Provider>
      <EditAvataxConfiguration />
    </Provider>
  </AppPageShell>
);

export default EditAvataxPage;
