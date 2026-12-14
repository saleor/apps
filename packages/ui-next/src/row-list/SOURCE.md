# Upstream source

- **Repo:** none — apps-only.
- **Pattern:** Dashboard `AssignListCard` / `ChannelListItem` full-bleed rows (dividers and hit
  areas reach the card edge; the row owns the inset).

Promoted from the copies apps kept writing by hand (`settings-list.module.css` in AvaTax and NP
Atobarai, Klaviyo and Segment `configuration-view.module.css`, Dummy Payment `rows.tsx`, …).
The inset (`spacing-3` / `spacing-6`) matches `SettingsSection`'s header and `SettingsFieldStack`,
so rows line up with the section title.

## Intentional divergences

- No hover fill: rows are not links. A clickable row is a different component.
- Below 768px the `end` slot wraps under the label.
