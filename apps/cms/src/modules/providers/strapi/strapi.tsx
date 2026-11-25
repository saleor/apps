import { Text } from "@saleor/macaw-ui";

import { type CMSProviderMeta } from "../cms-provider-meta";
import logo from "./strapi-logo.svg";

export const Strapi = {
  formSideInfo: (
    <Text size={2} color="default2">
      The app identifies products by their Saleor variant ID. Map Variant ID to a field that is
      unique in Strapi, otherwise products can be duplicated.
    </Text>
  ),
  type: "strapi" as const,
  logoUrl: logo.src as string,
  displayName: "Strapi",
  description:
    "Strapi is the leading open-source headless CMS. 100% JavaScript and fully customizable.",
} satisfies CMSProviderMeta;
