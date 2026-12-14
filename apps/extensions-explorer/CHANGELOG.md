# saleor-app-extensions-explorer

## 0.2.2

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 0.2.1

### Patch Changes

- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 0.2.0

### Minor Changes

- 22e551d: Redesigned the configurator to match the Dashboard. Before, it was one long page with large headings, rows of fields that wrapped unevenly, and a JSON editor in a hand-built dialog. Now:

  - Presets, Extensions and Manifest are separate cards, with a "How it works" note in the left column.
  - Each extension row shows mount, target and options on one line and label and identifier on the next. Edit-as-JSON and remove are icon buttons with accessible names.
  - The extension count is shown next to the title, and an empty list shows a callout with an "Add extension" button.
  - The JSON editor opens in a Dashboard dialog with a monospace editor, and invalid JSON shows the parser error and disables Save.

### Patch Changes

- Updated dependencies [4717127]
  - @saleor/apps-ui-next@0.3.0

## 0.1.16

### Patch Changes

- Updated dependencies [9fa73d0]
  - @saleor/apps-shared@1.18.0

## 0.1.15

### Patch Changes

- @saleor/apps-shared@1.17.5

## 0.1.14

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 0.1.13

### Patch Changes

- 742b2b7: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.
- Updated dependencies [840a60d]
  - @saleor/apps-shared@1.17.4

## 0.1.12

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 0.1.11

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 0.1.10

### Patch Changes

- @saleor/apps-shared@1.17.3

## 0.1.9

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.

## 0.1.8

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.

## 0.1.7

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 0.1.6

### Patch Changes

- @saleor/apps-shared@1.17.2

## 0.1.5

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1

## 0.1.4

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0

## 0.1.3

### Patch Changes

- @saleor/apps-shared@1.16.2

## 0.1.2

### Patch Changes

- @saleor/apps-shared@1.16.1

## 0.1.1

### Patch Changes

- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0

## 0.1.0

### Minor Changes

- cf146d0: Added Extensions Explorer app — a playground for Saleor Dashboard extensions. Pick presets or build
  your own set of extensions in the browser, copy the generated manifest URL and install it in Saleor.
  Every extension renders a placeholder that shows the context Saleor passed to it, so mounts, targets
  and options can be tried out without writing an app first.
