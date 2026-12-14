import { describe, expect, it } from "vitest";

import { inspectRequiredSchema } from "./inspect-required-schema";
import { type SaleorDraftCatalog } from "./types";

describe("inspectRequiredSchema", () => {
  it("reports channel, categories, attributes, and product types needed for import", () => {
    const catalog: SaleorDraftCatalog = {
      source: { connectorId: "product-csv", version: "v1", name: "CSV", instanceId: "i1" },
      channel: { name: "Import", slug: "import-usd-123", currencyCode: "USD" },
      categories: [{ id: "cat:apparel", name: "Apparel", slug: "apparel" }],
      products: [
        {
          id: "p-1",
          name: "Shirt",
          productType: "Apparel",
          categoryId: "cat:apparel",
          attributes: [{ attribute: "Brand", value: "Acme" }],
          variants: [
            {
              id: "v-1",
              attributes: [{ attribute: "Size", value: "M" }],
              price: { currency: "USD", amount: 20 },
            },
          ],
        },
      ],
    };

    const schema = inspectRequiredSchema(catalog, {
      channel: { mode: "use-existing", slug: "default-channel" },
      slugOverrides: { productTypes: { Apparel: "apparel" } },
    });

    expect(schema).toStrictEqual({
      channel: { name: "Import", slug: "default-channel", currencyCode: "USD" },
      categories: [{ id: "cat:apparel", name: "Apparel", slug: "apparel" }],
      productAttributes: [
        {
          name: "Brand",
          slug: "aboard-product-brand",
          externalReference: "aboard:product-attribute:brand",
          values: ["Acme"],
        },
      ],
      variantAttributes: [
        {
          name: "Size",
          slug: "aboard-size",
          externalReference: "aboard:attribute:size",
          values: ["M"],
        },
      ],
      productTypes: [
        {
          name: "Apparel",
          slug: "apparel",
          productAttributes: ["Brand"],
          variantAttributes: ["Size"],
        },
      ],
    });
  });
});
