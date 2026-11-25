import { AppPageHeader, DetailPageLayout, SettingsPageContent } from "@saleor/apps-ui-next";
import { type ReactNode } from "react";

/**
 * Page chrome shared by every AvaTax screen: header with an optional back link, intro copy and
 * a left-rail aside. Pages own the content; the shell owns every inset.
 */
export const AvataxPageShell = ({
  title,
  back,
  actions,
  description,
  aside,
  withSavebar = false,
  children,
  "data-test-id": dataTestId,
}: {
  title: ReactNode;
  back?: { href: string; title: ReactNode };
  actions?: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  withSavebar?: boolean;
  children: ReactNode;
  "data-test-id"?: string;
}) => (
  <DetailPageLayout withSavebar={withSavebar} data-test-id={dataTestId}>
    <AppPageHeader title={title} href={back?.href} hrefTitle={back?.title} actions={actions} />
    <DetailPageLayout.Content>
      <SettingsPageContent description={description} aside={aside}>
        {children}
      </SettingsPageContent>
    </DetailPageLayout.Content>
  </DetailPageLayout>
);
