# Upstream source

- **Repo:** saleor-dashboard
- **Pattern:** list and card overflow menus (Macaw `Dropdown` + `List`, tertiary ellipsis trigger,
  critical text for destructive items).

Promoted from the app copies: Saleor Engine `RowActionsMenu`, Square `CardActionsMenu`, Stripe
`StripeConfigActionsMenu`, Customer Emails `NotificationsActionsMenu` / `DeliveryActionsMenu` and
Paper `StorefrontRowActions`.

## Intentional divergences

- Imports from `@saleor/macaw-ui` instead of `@saleor/macaw-ui-next`.
- Items are data (`label`, `onSelect`, optional `icon`, `tone`, `disabled`), not children, so every
  app gets the same item chrome.
