import { describe, expect, it } from "vitest";

import { previewDraftCatalog } from "./preview-draft-catalog";
import { type SaleorDraftCatalog } from "./types";

describe("previewDraftCatalog", () => {
  it("summarizes product counts, variant counts, and example products", () => {
    const catalog: SaleorDraftCatalog = {
      source: {
        connectorId: "product-csv",
        version: "v1",
        name: "Product CSV: catalog.csv",
        instanceId: "inst-1",
      },
      channel: {
        name: "Product CSV Import",
        slug: "product-csv-import-usd-123",
        currencyCode: "USD",
      },
      products: Array.from({ length: 7 }, (_, index) => ({
        id: `p-${index + 1}`,
        name: `Product ${index + 1}`,
        productType: "Apparel",
        variants: [{ id: `v-${index + 1}-a` }, { id: `v-${index + 1}-b` }],
      })),
    };

    const preview = previewDraftCatalog(catalog);

    expect(preview).toStrictEqual({
      source: { name: "Product CSV: catalog.csv", version: "v1" },
      channel: catalog.channel,
      productCount: 7,
      variantCount: 14,
      exampleProducts: [
        { id: "p-1", name: "Product 1", productType: "Apparel", variantCount: 2 },
        { id: "p-2", name: "Product 2", productType: "Apparel", variantCount: 2 },
        { id: "p-3", name: "Product 3", productType: "Apparel", variantCount: 2 },
        { id: "p-4", name: "Product 4", productType: "Apparel", variantCount: 2 },
        { id: "p-5", name: "Product 5", productType: "Apparel", variantCount: 2 },
      ],
    });
  });
});
