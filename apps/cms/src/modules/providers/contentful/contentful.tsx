import { Text } from "@saleor/macaw-ui";

import { type CMSProviderMeta } from "../cms-provider-meta";
import logo from "./contentful-logo.svg";

export const Contentful = {
  formSideInfo: (
    <Text size={2} color="default2">
      The app identifies products by their Saleor variant ID. Map Variant ID to a field that is
      unique in Contentful, otherwise products can be duplicated.
    </Text>
  ),
  type: "contentful" as const,
  logoUrl: logo.src as string,
  displayName: "Contentful",
  description:
    "More than a headless CMS, Contentful is the API-first composable content platform to create, manage and publish content on any digital channel.",
} satisfies CMSProviderMeta;
