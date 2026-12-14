# @saleor/migrate-to-saleor

Headless engine that migrates product catalogs into Saleor, shared by Aboard (browser) and the Saleor CLI (Node). It has no DOM, framework, or Node-only dependencies, and is consumed from source within the monorepo; it is not published to npm.

## Features

- **Connectors:** Google Merchant Center RSS XML (string or HTTPS URL), WooCommerce 10.8.1 CSV, and Product CSV v1
- **Draft catalog model:** `SaleorDraftCatalog` with pure `validateDraftCatalog`, `previewDraftCatalog`, and `inspectRequiredSchema`
- **Saleor importer:** `importCatalog` with injected async `auth`, custom `fetch`, configurable limits/concurrency, `onProgress` events, `AbortSignal`, and Configurator-friendly `target` policies (`use-existing` channel, `fail-if-missing` / `reuse-existing` schema policies)
- **Result-based errors:** Returns `neverthrow` `Result` values with tagged `Error` subclasses (`_tag`)

## Usage

```ts
import {
  importCatalog,
  parseProductCsvCatalog,
  previewDraftCatalog,
  validateDraftCatalog,
} from "@saleor/migrate-to-saleor";

const draft = parseProductCsvCatalog(csvContent, { fileName: "products.csv" }).andThen((catalog) =>
  validateDraftCatalog(catalog),
);

if (draft.isOk()) {
  const preview = previewDraftCatalog(draft.value);
  const imported = await importCatalog(draft.value, {
    saleorApiUrl: "https://store.example/graphql/",
    auth: async () => process.env.SALEOR_TOKEN,
    limits: { maxProducts: null, maxVariants: null },
    target: {
      channel: { mode: "use-existing", slug: "default-channel" },
      schemaPolicy: "reuse-existing",
    },
    onProgress: (event) => {
      // handle phase/batch progress
    },
  });
}
```
