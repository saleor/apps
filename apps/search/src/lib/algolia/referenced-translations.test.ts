import { type Client } from "urql";
import { describe, expect, it, vi } from "vitest";

import { fetchReferenceTranslations } from "./referenced-translations";

const id = (type: string, pk: number) => btoa(`${type}:${pk}`);

const clientReturning = (data: Record<string, unknown>) => {
  const query = vi.fn(() => ({ toPromise: async () => ({ data }) }));

  return { client: { query } as unknown as Client, query };
};

const edges = (nodes: unknown[]) => ({ edges: nodes.map((node) => ({ node })) });

describe("fetchReferenceTranslations", () => {
  it("asks for each referenced type by ID and maps translated names, Saleor's way for variants", async () => {
    const { client, query } = clientReturning({
      products: edges([{ id: id("Product", 1), translation: { name: "Koszulka" } }]),
      productVariants: edges([
        {
          id: id("ProductVariant", 2),
          name: "S",
          translation: null,
          product: { name: "Tee", translation: { name: "Koszulka" } },
        },
      ]),
      pages: edges([{ id: id("Page", 3), translation: { title: "Frutello" } }]),
      categories: edges([{ id: id("Category", 4), translation: null }]),
    });

    const translations = await fetchReferenceTranslations(
      client,
      [
        id("Product", 1),
        id("ProductVariant", 2),
        id("Page", 3),
        id("Category", 4),
        id("Product", 1),
      ],
      "PL",
    );

    expect(Object.fromEntries(translations)).toStrictEqual({
      [id("Product", 1)]: "Koszulka",
      [id("ProductVariant", 2)]: "Koszulka: S",
      [id("Page", 3)]: "Frutello",
    });
    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0]).toContainEqual(
      expect.objectContaining({
        productIds: [id("Product", 1)],
        withProducts: true,
        variantIds: [id("ProductVariant", 2)],
        collectionIds: [],
        withCollections: false,
      }),
    );
  });

  it("queries nothing without references and splits more than 100 into several queries", async () => {
    const { client, query } = clientReturning({});

    await fetchReferenceTranslations(client, [], "PL");
    expect(query).not.toHaveBeenCalled();

    await fetchReferenceTranslations(
      client,
      Array.from({ length: 101 }, (_, pk) => id("Product", pk)),
      "PL",
    );
    expect(query).toHaveBeenCalledTimes(2);
  });
});
