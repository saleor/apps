# saleor-app-aboard

## 1.1.2

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 1.1.1

### Patch Changes

- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 1.1.0

### Minor Changes

- 4717127: Redesigned the app to match the Dashboard. Before, Aboard used its own page header, cards and form controls. Now:

  - The start page lists the catalog sources in one Dashboard-style card.
  - The import page shows the selected source's format and upload limit in the left column. The three steps (choose source, preview, import) are numbered, and finished steps show a check mark.
  - Source and decimal-separator pickers use Dashboard dropdowns. The Product CSV schema opens in a Dashboard dialog.
  - CSV validation errors and the "open from Saleor Dashboard" notice are shown as callouts.
  - The layout works on narrow screens.

### Patch Changes

- Updated dependencies [4717127]
  - @saleor/apps-ui-next@0.3.0

## 1.0.3

### Patch Changes

- Updated dependencies [9fa73d0]
  - @saleor/apps-shared@1.18.0

## 1.0.2

### Patch Changes

- @saleor/apps-shared@1.17.5

## 1.0.1

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 1.0.0

### Major Changes

- 2166f3b: Introduce Aboard, a Saleor app for importing product catalogs from Google Merchant feeds, WooCommerce CSV exports, and Product CSV files. Preview your catalog and import products and variants directly from the Saleor Dashboard. Requires Saleor 3.23 or newer.
