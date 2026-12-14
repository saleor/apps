# Upstream source

- **Repo:** none — apps-only.

Promoted from Square's `CopyableField` (webhook notification URL). `copy-to-clipboard.ts` is
Saleor Engine's helper, the one of the three app copies (Square, Google Merchant Center, Engine)
that copies inside the Dashboard iframe: it runs `execCommand("copy")` on the click stack before
trying `navigator.clipboard`, whose rejection there would use up the click.

## Intentional divergences

- No Dashboard notification inside the package (it has no AppBridge). The button shows a check
  for two seconds; `onCopy` lets the app add a notification.
