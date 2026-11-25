import { TextLink } from "@saleor/apps-ui";
import { Text } from "@saleor/macaw-ui";

import { type CMSProviderMeta } from "../cms-provider-meta";
import logo from "./logo.png";

export const PayloadCMS = {
  formSideInfo: (
    <Text size={2} color="default2">
      The app does not validate these values, so check them before saving. See the{" "}
      <TextLink newTab href="https://docs.saleor.io/developer/app-store/apps/cms">
        CMS app docs
      </TextLink>{" "}
      for how to set up Payload.
    </Text>
  ),
  type: "payloadcms" as const,
  logoUrl: logo.src,
  displayName: "Payload",
  description: "Open source, typescript first headless CMS. GraphQL included.",
} satisfies CMSProviderMeta;
