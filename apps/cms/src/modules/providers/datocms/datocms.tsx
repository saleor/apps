import { Text } from "@saleor/macaw-ui";

import { type CMSProviderMeta } from "../cms-provider-meta";
import logo from "./datocms.svg";

export const Datocms = {
  formSideInfo: (
    <Text size={2} color="default2">
      The app identifies products by their Saleor variant ID. Map Variant ID to a field that is
      unique in DatoCMS, otherwise products can be duplicated.
    </Text>
  ),
  type: "datocms" as const,
  logoUrl: logo.src,
  displayName: "DatoCMS",
  description:
    "It's the headless CMS for the modern web. More than 25,000 businesses use DatoCMS to create online content at scale from a central hub and distribute it via API.",
} satisfies CMSProviderMeta;
