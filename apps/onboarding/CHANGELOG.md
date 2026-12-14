# saleor-app-onboarding

## 0.1.19

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 0.1.18

### Patch Changes

- Updated dependencies [9fa73d0]
  - @saleor/apps-shared@1.18.0

## 0.1.17

### Patch Changes

- @saleor/apps-shared@1.17.5

## 0.1.16

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 0.1.15

### Patch Changes

- 742b2b7: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.
- Updated dependencies [840a60d]
  - @saleor/apps-shared@1.17.4

## 0.1.14

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 0.1.13

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 0.1.12

### Patch Changes

- @saleor/apps-shared@1.17.3

## 0.1.11

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.

## 0.1.10

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.

## 0.1.9

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 0.1.8

### Patch Changes

- 635e29e: Upgraded Sentry SDK to v10. Previously, Sentry context (breadcrumbs, tags, user) could leak between concurrent requests handled by the same server instance. Now each request gets its own isolated Sentry scope, so error reports only contain data from the request that failed.

  Sentry no longer wraps API route handlers. Previously, this wrapper stopped OpenTelemetry from recording spans created inside handlers. Now those spans appear in traces again. Errors from API routes are still reported to Sentry.

  - @saleor/apps-shared@1.17.2

## 0.1.7

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1

## 0.1.6

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0

## 0.1.5

### Patch Changes

- @saleor/apps-shared@1.16.2

## 0.1.4

### Patch Changes

- 2ec9252: The go-live checklist now points you to the Customer Emails app instead of SMTP. If Customer Emails is already installed, those steps open it; if not, they start the Cloud install.
  - @saleor/apps-shared@1.16.1

## 0.1.3

### Patch Changes

- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0

## 0.1.2

### Patch Changes

- b44a659: The setup checklist now asks the Dashboard to open the Stripe and SMTP apps by their manifest
  identifier, instead of guessing an extensions URL from an app's internal id. On Dashboards that
  don't support this yet, those buttons fall back to the installed apps list rather than doing
  nothing.

## 0.1.1

### Patch Changes

- d78dcb0: The go-live checklist "payments" task now opens the Stripe app configuration directly when the
  Stripe app is installed, instead of always sending merchants to the installed-apps list.
- Updated dependencies [d78dcb0]
  - @saleor/apps-shared@1.15.0

## 0.1.0

### Minor Changes

- d762689: You can now follow a Store Readiness checklist instead of the old “Let’s Get Started” tour. Finish sales channel, first product, and payments so the store can take orders; a test order is optional. Progress comes from your live store, not “Mark as done.”

  Optional sections cover customer email (SMTP) and connecting a Paper storefront. Building with the API (GraphiQL, custom app token, invite staff) stays under “Building with the API?”. The home tab is labeled “Get ready to sell.” Uninstall the app if you want the guide gone.

## 0.0.4

### Patch Changes

- 546b559: Updated Macaw UI to v2. Icons that used to come from Macaw UI (close, trash, edit, chevrons, arrows, copy, external link, and others) now come from Lucide, so a few icons look slightly different but keep the same meaning and placement.

## 0.0.3

### Patch Changes

- 1baff6d: Updated the app description shown in the Saleor Dashboard to clarify that the Onboarding app mounts itself on the Dashboard home page and does not provide a dedicated UI in the extensions view.

## 0.0.2

### Patch Changes

- 64ddff9: Introduce the Onboarding app — a standalone Saleor App that mounts on the Dashboard home page
  (`HOMEPAGE_WIDGETS` extension) and walks new users through first-run tasks: creating a product,
  exploring orders, opening the GraphQL playground, browsing extensions, and inviting staff.
  Completion state persists in user metadata so progress is preserved across sessions.
