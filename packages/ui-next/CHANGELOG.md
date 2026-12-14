# @saleor/apps-ui-next

## 0.4.0

### Minor Changes

- 4921b95: Added components that apps were copying from each other: `AppPageShell` (header, left rail and sections, with an optional save bar), `RowList` and `RowListItem` (full-bleed rows inside a settings section), `ActionsMenu` (⋮ overflow menu), `FlowSteps` (numbered steps for an info card), and `CopyableField` with `copyToClipboard` (a copy button that works inside the Dashboard frame). `SetupChecklist` takes `elevated` and switches its shadow ring in dark mode on its own; `ElevatedBox` is a `Box` lifted the same way, for other surfaces. Before, each app had to read the theme and build this class name itself.

## 0.3.0

### Minor Changes

- 4717127: `AppPageHeader` accepts `onBack`, for a page whose previous view is app state rather than a route. It renders the same back control as `href`, as a button.

## 0.2.2

### Patch Changes

- acb92fe: Loading placeholders (`Skeleton`) stay visible on tinted surfaces. Before, a bar inside an empty-state callout or a grey card footer was lighter than the surface around it and almost disappeared. Now the bar shades whatever surface it sits on. On white pages it looks the same as before.

## 0.2.1

### Patch Changes

- c12c623: Counts can use the same compact pill the Dashboard puts on its Filters button, including a longer-than-counted list (`99+`).
- c12c623: Add Pill, StatusDot and StatusLabel, and let settings cards drop their title or sit as a secondary well. Section nav can carry an icon, a trailing control, and a nested submenu.

## 0.2.0

### Minor Changes

- 831f396: Added the components apps need to build a Dashboard-style detail page: `ActionDialog`, `AppLink`, `Callout`, `ConfirmButton`, `DashboardModal`, `DetailSectionNav`, `DetailSettingToggleRow`, `InfoTooltip`, `ListSubheader`, `Skeleton`, `StatusChip`, `SaleorThrobber`, `ToggleChip`, and helpers for scrolling within `DetailPageLayout`.

  `Savebar` now composes the shared `ConfirmButton` instead of its own copy, and gained `Savebar.Changes` — a hint naming which areas of the form are unsaved, so the save bar rather than a locked control is what tells the merchant what Save will persist. Its in-progress spinner is now `SaleorThrobber`, matching Dashboard.

  `AppPageHeader` takes an optional `titleControl` for pages whose subject the user can switch from the header, and its back link now goes through `AppLink`.

  Existing exports keep their current API.

## 0.1.0

### Minor Changes

- d78dcb0: Added `@saleor/apps-ui-next`: shared building blocks for app pages that follow Saleor Dashboard
  layout and styling — page header, detail page layout, settings page content and sections,
  save bar, foldable group box, channel rows, setup checklist (with a parked variant) and icon
  sizing helpers. Each component documents its upstream Dashboard source in a `SOURCE.md`.

  The save bar's confirm button reports progress the way Dashboard does: a spinner while saving and
  a checkmark when it succeeds, instead of a relabelled button. `ExitFormDialog` asks before leaving
  a form with unsaved changes, which apps need because the Dashboard iframe suppresses the browser's
  own "leave site?" prompt.

  Also ships `@saleor/apps-ui-next/style`, a document reset that makes app pages full bleed inside
  the Dashboard iframe, so page content lines up with Dashboard content instead of sitting inside
  the browser's default body margin.
