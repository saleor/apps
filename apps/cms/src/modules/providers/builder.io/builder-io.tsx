import { TextLink } from "@saleor/apps-ui";
import { Text } from "@saleor/macaw-ui";

import { type CMSProviderMeta } from "../cms-provider-meta";
import logo from "./builder-logo.svg";

export const BuilderIo = {
  formSideInfo: (
    <Text size={2} color="default2">
      Map each Saleor field to a field of your{" "}
      <TextLink newTab href="https://www.builder.io/c/docs/models-data">
        Builder.io data model
      </TextLink>
      . Map Variant ID to a field that is unique, otherwise products can be duplicated.
    </Text>
  ),
  type: "builder.io" as const,
  logoUrl: logo.src as string,
  displayName: "Builder.io",
  description:
    "Builder.io is the only headless CMS that gives developers, marketers, and product managers the freedom they need to ship fast, flexible, multi-channel experiences without overwhelming your backlog.",
} satisfies CMSProviderMeta;
