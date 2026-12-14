# Upstream source

- **Repo:** none — apps-only composition of `DetailPageLayout`, `AppPageHeader` and
  `SettingsPageContent`.

Promoted from the per-app shells (`AvataxPageShell`, Dummy Payment `PageShell`, the
`ConfigPageShell`s in Stripe, Square, NP Atobarai and Google Merchant Center). Same props as
those, plus `nav` and a `savebar` slot so pages with a form don't fall back to the primitives.
