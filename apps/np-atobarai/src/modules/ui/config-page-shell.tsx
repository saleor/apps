import { TextLink } from "@saleor/apps-ui";
import { AppPageHeader, DetailPageLayout, SettingsPageContent } from "@saleor/apps-ui-next";
import { type ReactNode } from "react";

import { AtobaraiLegend } from "./atobarai-legend";

const DOCS_URL = "https://docs.saleor.io/developer/app-store/apps/np-atobarai/overview";

export const ConfigPageShell = ({ children }: { children: ReactNode }) => (
  <DetailPageLayout data-test-id="atobarai-config-page">
    <AppPageHeader
      title="NP Atobarai"
      actions={
        <TextLink href={DOCS_URL} newTab size={2}>
          Documentation
        </TextLink>
      }
    />
    <DetailPageLayout.Content>
      <SettingsPageContent
        description="Accept NP Atobarai deferred payments. Add a configuration with your Net Protections credentials, then choose which JPY channels use it."
        aside={<AtobaraiLegend />}
      >
        {children}
      </SettingsPageContent>
    </DetailPageLayout.Content>
  </DetailPageLayout>
);
