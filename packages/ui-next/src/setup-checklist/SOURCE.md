# Upstream source

- **Repo:** saleor-dashboard
- **Path:** `src/components/SetupChecklist/`
- **Commit:** `1f2391dcec285d5dc067e9ca6ceb574b159f9d73`

## Intentional divergences

- Imports from `@saleor/macaw-ui` instead of `@saleor/macaw-ui-next`.
- Progress counter renders `{done} of {total}` as plain text (no `react-intl`).
- Success status icon uses the same hardcoded green as Dashboard’s `getDotColor("success")`
  (`hsla(173, 100%, 26%, 1)`) instead of importing `@dashboard/misc`.
- `elevated` lifts the checklist through `ElevatedBox` (ChannelSetupCard smooth shadow ring).
  `setupChecklistStyles` still exports its class names for apps that build them by hand.
- Apps-only `ParkedSetupChecklist`: compact restore affordance for dismissed checklists
  (no Dashboard upstream). Lives in the main column; replaces page-header “Show checklist”
  buttons.
