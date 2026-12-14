import { type ReactNode } from "react";

import { AppPageHeader } from "../app-page-header/app-page-header";
import { DetailPageLayout } from "../detail-page-layout/detail-page-layout";
import { SettingsPageContent } from "../settings-page-content/settings-page-content";

export interface AppPageShellProps {
  title: ReactNode;
  /**
   * Back control in the header: a link to an in-app route, or `onClick` for a page whose previous
   * view is app state, not a route.
   */
  back?: { href: string; title?: ReactNode } | { onClick: () => void; title?: ReactNode };
  /** Header actions, e.g. a Documentation link. */
  actions?: ReactNode;
  /** Left-rail intro copy. */
  description?: ReactNode;
  /**
   * In-page section map (`DetailSectionNav`) in the left rail. Fills the frame height so the
   * sections column scrolls and the rail stays put.
   */
  nav?: ReactNode;
  /** Extra left-rail content below the description, e.g. an `AsideInfoCard` legend. */
  aside?: ReactNode;
  /** A `Savebar`. Reserves room for it at the bottom of the frame. */
  savebar?: ReactNode;
  /** Reserves room for a `Savebar` that a form in `children` renders itself. */
  withSavebar?: boolean;
  /** Sections in the right column. */
  children: ReactNode;
  "data-test-id"?: string;
}

/**
 * Chrome of an app page: header, left rail with intro copy, and the sections column. Render
 * loading and error states inside it too, so the header and rail stay put while data loads.
 */
export const AppPageShell = ({
  title,
  back,
  actions,
  description,
  nav,
  aside,
  savebar,
  withSavebar = false,
  children,
  "data-test-id": dataTestId,
}: AppPageShellProps): JSX.Element => (
  <DetailPageLayout
    withSavebar={withSavebar || savebar != null}
    fillHeight={nav != null}
    data-test-id={dataTestId}
  >
    <AppPageHeader
      title={title}
      href={back && "href" in back ? back.href : undefined}
      onBack={back && "onClick" in back ? back.onClick : undefined}
      hrefTitle={back?.title}
      actions={actions}
    />
    <DetailPageLayout.Content>
      <SettingsPageContent description={description} nav={nav} aside={aside}>
        {children}
      </SettingsPageContent>
    </DetailPageLayout.Content>
    {savebar}
  </DetailPageLayout>
);

AppPageShell.displayName = "AppPageShell";
