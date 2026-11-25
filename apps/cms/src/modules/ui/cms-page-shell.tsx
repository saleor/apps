import { AppPageHeader, DetailPageLayout, SettingsPageContent } from "@saleor/apps-ui-next";
import { type ReactNode } from "react";

/**
 * Page chrome shared by every CMS screen: header with an optional back link, intro copy and a
 * left-rail aside. Pages own the content; the shell owns every inset.
 */
export const CmsPageShell = ({
  title,
  back,
  actions,
  description,
  aside,
  withSavebar = false,
  children,
}: {
  title: ReactNode;
  back?: { href: string; title: ReactNode };
  actions?: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  withSavebar?: boolean;
  children: ReactNode;
}) => (
  <DetailPageLayout withSavebar={withSavebar}>
    <AppPageHeader title={title} href={back?.href} hrefTitle={back?.title} actions={actions} />
    <DetailPageLayout.Content>
      <SettingsPageContent description={description} aside={aside}>
        {children}
      </SettingsPageContent>
    </DetailPageLayout.Content>
  </DetailPageLayout>
);
