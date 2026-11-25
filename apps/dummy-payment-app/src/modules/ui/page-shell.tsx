import { AppPageHeader, DetailPageLayout, SettingsPageContent } from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
import { type ReactNode } from "react";

/**
 * Chrome shared by every app page: header with an optional back link, intro copy and a left-rail
 * aside. Pages own the sections; the shell owns every inset.
 */
export const PageShell = ({
  title,
  back,
  actions,
  description,
  aside,
  children,
}: {
  title: ReactNode;
  back?: { href: string; title: ReactNode };
  actions?: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
}) => (
  <DetailPageLayout>
    <AppPageHeader title={title} href={back?.href} hrefTitle={back?.title} actions={actions} />
    <DetailPageLayout.Content>
      <SettingsPageContent description={description} aside={aside}>
        <Box display="flex" flexDirection="column" gap={6}>
          {children}
        </Box>
      </SettingsPageContent>
    </DetailPageLayout.Content>
  </DetailPageLayout>
);
