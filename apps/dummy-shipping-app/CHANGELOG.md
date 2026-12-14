# saleor-app-shipping-dummy

## 1.2.3

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 1.2.2

### Patch Changes

- 4f5fa1d: Only Saleor installing this app can now set up or replace its installation in your store. Before, another app installed in the same store could send its own token to the app's install endpoint and take over the installation, so the app stopped working in that store until you reinstalled it. Installing and reinstalling the app works as before.
- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 1.2.1

### Patch Changes

- Updated dependencies [4717127]
  - @saleor/apps-ui-next@0.3.0

## 1.2.0

### Minor Changes

- 53df80f: Redesigned the app page to match the Dashboard. Before, the app showed a welcome text and a separate "See order details" page. Now one page lists the shipping methods the app serves with their prices, explains the checkout flow, and shows the last order with its shipping method, whether this app served it, and a button to open the order.

### Patch Changes

- Updated dependencies [9fa73d0]
  - @saleor/apps-shared@1.18.0

## 1.1.16

### Patch Changes

- @saleor/apps-shared@1.17.5

## 1.1.15

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 1.1.14

### Patch Changes

- 742b2b7: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.
- Updated dependencies [840a60d]
  - @saleor/apps-shared@1.17.4

## 1.1.13

### Patch Changes

- 88e026b: The app now refuses to start when a secret it sends in HTTP headers (`CRON_SECRET`, `UPSTASH_TOKEN`, `OTEL_ACCESS_TOKEN`) contains non-ASCII characters, and the error names the variable. Before, the app started normally and then the requests using that secret failed at runtime. If one of these secrets has accented or other non-ASCII letters, replace it.

## 1.1.12

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 1.1.11

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 1.1.10

### Patch Changes

- @saleor/apps-shared@1.17.3

## 1.1.9

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.

## 1.1.8

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.

## 1.1.7

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 1.1.6

### Patch Changes

- @saleor/apps-shared@1.17.2

## 1.1.5

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1

## 1.1.4

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0

## 1.1.3

### Patch Changes

- @saleor/apps-shared@1.16.2

## 1.1.2

### Patch Changes

- @saleor/apps-shared@1.16.1

## 1.1.1

### Patch Changes

- 40321e5: Apps now identify themselves when they call the Saleor GraphQL API. Before, requests
  went out with the runtime's default `User-Agent`, so it was impossible to tell from
  Saleor's access logs which app produced them. Now every server-side request carries
  `User-Agent: <app-package-name>/<app-version>`, e.g. `saleor-app-avatax/3.1.0`.
- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0

## 1.1.0

### Minor Changes

- 4e0ce63: Added Dummy Shipping App, previously kept in its own repository. It answers Saleor's
  `SHIPPING_LIST_METHODS_FOR_CHECKOUT` and `ORDER_FILTER_SHIPPING_METHODS` sync webhooks with a
  hardcoded set of shipping methods, so an external carrier integration can be exercised end to end
  without signing up for a real carrier. The bundled Bruno collection walks the full checkout flow.
