# saleor-app-anonymizer

## 1.3.4

### Patch Changes

- 1791f4f: Upgraded Next.js from v16.4.5 to v16.5.1

## 1.3.3

### Patch Changes

- 4f5fa1d: Only Saleor installing this app can now set up or replace its installation in your store. Before, another app installed in the same store could send its own token to the app's install endpoint and take over the installation, so the app stopped working in that store until you reinstalled it. Installing and reinstalling the app works as before.
- Updated dependencies [4921b95]
  - @saleor/apps-ui-next@0.4.0

## 1.3.2

### Patch Changes

- Updated dependencies [4717127]
  - @saleor/apps-ui-next@0.3.0

## 1.3.1

### Patch Changes

- Updated dependencies [66e51de]
- Updated dependencies [9fa73d0]
  - @saleor/apps-otel@2.5.0
  - @saleor/apps-shared@1.18.0
  - @saleor/apps-logger@1.6.11

## 1.3.0

### Minor Changes

- b40d2a5: The Anonymizer pages now match the Saleor Dashboard. Each tool shows what it found as a short list of counts, with its action right next to them. Results and failures appear in place. A side panel explains what is anonymized and what the app cannot reach. The GDPR removal popup on a customer's page shows a clear summary before you confirm and a checklist of what was verified afterwards. Nothing changes in how data is anonymized or deleted.

## 1.2.18

### Patch Changes

- Updated dependencies [1053c98]
  - @saleor/apps-logger@1.6.10
  - @saleor/apps-shared@1.17.5

## 1.2.17

### Patch Changes

- d34f4d9: Upgraded Next.js to v16.4.5

## 1.2.16

### Patch Changes

- fa2a728: The app is now built with Turbopack instead of webpack, so builds and local development are faster. App behavior is unchanged.

## 1.2.15

### Patch Changes

- Updated dependencies [c1a728f]
- Updated dependencies [840a60d]
  - @saleor/apps-logger@1.6.9
  - @saleor/apps-shared@1.17.4

## 1.2.14

### Patch Changes

- 88e026b: The app now refuses to start when a secret it sends in HTTP headers (`CRON_SECRET`, `UPSTASH_TOKEN`, `OTEL_ACCESS_TOKEN`) contains non-ASCII characters, and the error names the variable. Before, the app started normally and then the requests using that secret failed at runtime. If one of these secrets has accented or other non-ASCII letters, replace it.

## 1.2.13

### Patch Changes

- 4cff73c: Updated Macaw UI to v3. Configuration screens keep the same layout and behavior; dialogs, dropdowns, tooltips and popovers now run on newer versions of their underlying components.

## 1.2.12

### Patch Changes

- 7783337: Upgraded next.js v16.4.1

## 1.2.11

### Patch Changes

- Updated dependencies [ab5a656]
  - @saleor/apps-logger@1.6.8
  - @saleor/apps-shared@1.17.3

## 1.2.10

### Patch Changes

- 14691bc: Upgraded neverthrow from v6.2.1 to v8.1.1 and zod from v3.21.4 to v3.24.1. App behavior doesn't change.

## 1.2.9

### Patch Changes

- a2fbe4a: Upgraded Next.js from v15.5.27 to v16.3.8. Apps keep building with Webpack for now; the switch to Turbopack will ship separately.

## 1.2.8

### Patch Changes

- 60f11e2: Upgrade next.js to 16.3.8 or 15.5.27

## 1.2.7

### Patch Changes

- 635e29e: Upgraded Sentry SDK to v10. Previously, Sentry context (breadcrumbs, tags, user) could leak between concurrent requests handled by the same server instance. Now each request gets its own isolated Sentry scope, so error reports only contain data from the request that failed.

  Sentry no longer wraps API route handlers. Previously, this wrapper stopped OpenTelemetry from recording spans created inside handlers. Now those spans appear in traces again. Errors from API routes are still reported to Sentry.

- abdba39: Fixed OpenTelemetry spans that could go missing when a route was loaded before instrumentation was registered. Previously, tracers created at module load (e.g. DynamoDB APL) could stay silent; now they share the same OpenTelemetry instance as instrumentation and always record spans. This also prepares the apps for the Next.js 16 upgrade, where this load order happens on Vercel.
- Updated dependencies [4c5c512]
  - @saleor/apps-logger@1.6.7
  - @saleor/apps-shared@1.17.2

## 1.2.6

### Patch Changes

- ce36410: Upgraded Next.js to v15.5.26
- Updated dependencies [c12c623]
  - @saleor/apps-shared@1.17.1

## 1.2.5

### Patch Changes

- Updated dependencies [831f396]
  - @saleor/apps-shared@1.17.0

## 1.2.4

### Patch Changes

- Updated dependencies [9c585ac]
  - @saleor/apps-otel@2.4.2
  - @saleor/apps-logger@1.6.6
  - @saleor/apps-shared@1.16.2

## 1.2.3

### Patch Changes

- Updated dependencies [53fa836]
  - @saleor/apps-logger@1.6.5
  - @saleor/apps-shared@1.16.1

## 1.2.2

### Patch Changes

- Updated dependencies [40321e5]
  - @saleor/apps-shared@1.16.0

## 1.2.1

### Patch Changes

- Updated dependencies [d78dcb0]
- Updated dependencies [d78dcb0]
  - @saleor/apps-shared@1.15.0
  - @saleor/apps-ui@1.4.0

## 1.2.0

### Minor Changes

- 4e5ec45: Added a "GDPR removal" action to the customer detail page in the Dashboard. Before, erasing a customer required opening the app and typing their email by hand. Now you can open the action directly from a customer, scan their orders, checkouts and gift cards, review the exact list, and — after a red confirmation — anonymize the orders and delete the checkouts, gift cards and account in one step. The flow then re-checks the store and shows a per-type pass/fail summary so you can confirm nothing was left behind. Staff accounts are blocked from removal.

### Patch Changes

- @saleor/errors@1.0.2
- @saleor/apps-logger@1.6.4
- @saleor/apps-otel@2.4.1
- @saleor/apps-shared@1.14.5
- @saleor/apps-ui@1.3.3

## 1.1.0

### Minor Changes

- ff55014: Added the Anonymizer app to the monorepo. It lets you anonymize a customer's personal data directly from the Saleor Dashboard.

  - **Single customer:** look up a customer by email and scramble the billing and shipping details on all of their orders (names and phone cleared; street address line 2, company and district cleared; street address line 1 replaced with a placeholder; email replaced with a random address under a configurable domain; city/postal code/country area/country kept), then delete the customer account. Customers with more than one page of orders are fully covered, and accounts with no orders can still be erased.
  - **Bulk:** scan the whole store and anonymize every not-yet-processed order or delete all non-staff customer accounts in one run, with a progress bar. Anonymized orders are flagged so re-runs skip them and retry only failures.

  Destructive actions ask for confirmation first, and the app surfaces a warning that erasure covers only the standard orders, customers and addresses APIs. The app uses the shared monorepo tooling (ESLint, TypeScript and dependency catalog) and observability stack (Sentry, OpenTelemetry, structured logging, env validation).

- eec82ce: Anonymizer can now also erase checkouts and gift cards, so personal data held outside orders is removed too.

  - **Checkouts:** the single-customer flow now also deletes that customer's checkouts (guest and registered, matched by the checkout email) before deleting the account, and the bulk flow gains a "Delete checkouts" action. Deleting a checkout removes all of its PII (email, billing/shipping address, linked user, metadata). This requires Saleor 3.23+ (where `checkoutDelete` exists); on older stores the checkout actions are skipped and shown disabled with a note. Checkouts with attached payment transactions cannot be deleted by Saleor and are reported as failures.
  - **Gift cards:** a new "Gift cards" section with two explicitly-triggered, confirmation-gated actions. Gift card personal data is read-only in Saleor and cannot be scrubbed in place, so the card is deleted instead — which also permanently destroys its remaining balance, so the per-currency balance at risk is shown before you confirm. "Delete a customer's gift cards by email" matches on `createdByEmail` or `usedByEmail` (covering cards the customer redeemed as well as bought) for erasure requests; "Delete ALL gift cards" wipes every gift card, for sanitizing data copied to a dev/staging environment.

  The app now requests two additional permissions, `MANAGE_CHECKOUTS` and `MANAGE_GIFT_CARD`.

### Patch Changes

- eec82ce: Fixed the gift card by-email search missing cards sent to a customer. When a gift card is issued with "send to customer", the recipient email is stored only on a gift card event (not on `createdByEmail`/`usedByEmail`), so searching by that email returned nothing. The by-email flow now also matches the email recorded on the card's events, so recipient-only cards are found and erased.
