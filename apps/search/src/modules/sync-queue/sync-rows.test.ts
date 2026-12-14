import { describe, expect, it, vi } from "vitest";

import { type SyncContext } from "./sync-context";
import { syncEntities } from "./sync-rows";

vi.mock("../../lib/logger", () => ({
  createLogger: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }),
}));

const NOW = new Date("2026-12-01T00:00:00.000Z");
const belgium = { slug: "belgium", currencyCode: "EUR" };

type Variables = { languageCode?: string; withTranslation?: boolean; channel?: string };

const product = (translation: { name: string } | null) => ({
  id: "p1",
  name: "Shirt",
  slug: "shirt",
  description: null,
  translation,
  productType: { id: "pt1", name: "Clothes" },
  category: null,
  attributes: [],
  collections: [],
  metadata: [],
  channelListings: [
    {
      channel: { slug: "belgium" },
      visibleInListings: true,
      isPublished: true,
      publishedAt: null,
      isAvailableForPurchase: true,
    },
  ],
  variants: [
    {
      id: "v1",
      name: "S",
      sku: "SKU-1",
      translation: null,
      trackInventory: false,
      metadata: [],
      attributes: [],
      channelListings: [{ channel: { slug: "belgium" }, price: { amount: 10 } }],
    },
  ],
});

const category = (translation: { name: string; slug: string | null } | null) => ({
  id: "c1",
  name: "Shirts",
  slug: "shirts",
  level: 0,
  translation,
  ancestors: { edges: [] },
  metadata: [],
});

/** Saleor answering in the language it's asked for, French only. */
const createContext = (languages: SyncContext["languages"]) => {
  const queries: Variables[] = [];
  const algolia = {
    saveGroupedByIndex: vi.fn(),
    deleteGroupedByIndex: vi.fn(),
    deleteProduct: vi.fn(),
    updatedBatchCategories: vi.fn(),
    deleteCategories: vi.fn(),
  };
  const french = (variables: Variables) =>
    variables.withTranslation === true && variables.languageCode === "FR";
  const ctx = {
    channels: [belgium],
    languages,
    settings: {
      appConfig: { indexNamePrefix: "shop" },
      fieldsMapping: { enabledAlgoliaFields: [] },
    },
    bulkSyncRunId: undefined,
    fetchPurchasability: async () => undefined,
    algolia,
    apiClient: {
      query: (_document: unknown, variables: Variables) => ({
        toPromise: async () => {
          queries.push(variables);

          return {
            data: variables.channel
              ? {
                  products: {
                    edges: [{ node: product(french(variables) ? { name: "Chemise" } : null) }],
                  },
                }
              : {
                  categories: {
                    edges: [
                      {
                        node: category(french(variables) ? { name: "Chemises", slug: null } : null),
                      },
                    ],
                  },
                },
          };
        },
      }),
    },
  } as unknown as SyncContext;

  return { ctx, algolia, queries };
};

describe("syncEntities with language indexes", () => {
  it("writes a changed product to its channel's default and language indexes", async () => {
    const { ctx, algolia } = createContext({
      productLanguages: { belgium: ["FR", "DE"] },
      contentLanguages: [],
    });

    await syncEntities(ctx, [{ type: "PRODUCT", id: "p1", deletedVariantIds: [] }], NOW);

    const [saved] = algolia.saveGroupedByIndex.mock.calls[0];
    const productNames = Object.fromEntries(
      Object.entries(saved as Record<string, Array<{ productName: string }>>).map(
        ([indexName, records]) => [indexName, records.map((record) => record.productName)],
      ),
    );

    expect(productNames).toStrictEqual({
      "shop.belgium.EUR.products": ["Shirt"],
      "shop.belgium.fr.EUR.products": ["Chemise"],
      // German isn't translated: the record keeps the untranslated name
      "shop.belgium.de.EUR.products": ["Shirt"],
    });
  });

  it("asks Saleor for translations only for language indexes", async () => {
    const { ctx, queries } = createContext({
      productLanguages: { belgium: ["FR"] },
      contentLanguages: [],
    });

    await syncEntities(ctx, [{ type: "PRODUCT", id: "p1", deletedVariantIds: [] }], NOW);

    expect(
      queries.map(({ languageCode, withTranslation }) => [languageCode, withTranslation]),
    ).toStrictEqual([
      // Saleor rejects an omitted non-null variable, so the default index sends both too
      ["EN", false],
      ["FR", true],
    ]);
  });

  it("writes only the default index for a channel without languages", async () => {
    const { ctx, algolia, queries } = createContext({ productLanguages: {}, contentLanguages: [] });

    await syncEntities(ctx, [{ type: "PRODUCT", id: "p1", deletedVariantIds: [] }], NOW);

    expect(Object.keys(algolia.saveGroupedByIndex.mock.calls[0][0])).toStrictEqual([
      "shop.belgium.EUR.products",
    ]);
    expect(queries).toHaveLength(1);
  });

  it("writes a changed category to the default and every content language index", async () => {
    const { ctx, algolia } = createContext({ productLanguages: {}, contentLanguages: ["FR"] });

    await syncEntities(ctx, [{ type: "CATEGORY", id: "c1" }], NOW);

    expect(
      algolia.updatedBatchCategories.mock.calls.map(([categories, languageCode]) => [
        languageCode,
        categories.map((c: { name: string; slug: string }) => `${c.name}/${c.slug}`),
      ]),
    ).toStrictEqual([
      [null, ["Shirts/shirts"]],
      ["FR", ["Chemises/shirts"]],
    ]);
    expect(algolia.deleteCategories).not.toHaveBeenCalled();
  });
});
