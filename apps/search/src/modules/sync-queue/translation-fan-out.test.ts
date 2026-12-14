import { describe, expect, it } from "vitest";

import { expandFanOutPage, translationToQueue } from "./translation-fan-out";

describe("translationToQueue", () => {
  it.each([
    [
      "a product translation marks the product dirty",
      { __typename: "ProductTranslation", translatableContent: { productId: "p1" } },
      { dirty: [{ type: "PRODUCT", id: "p1" }], fanOut: [] },
    ],
    [
      "a variant translation fans out to its product",
      { __typename: "ProductVariantTranslation", translatableContent: { productVariantId: "v1" } },
      { dirty: [], fanOut: [{ type: "VARIANT", id: "v1" }] },
    ],
    [
      "a page translation marks only that page dirty",
      { __typename: "PageTranslation", translatableContent: { pageId: "pg1" } },
      { dirty: [{ type: "PAGE", id: "pg1" }], fanOut: [] },
    ],
    [
      "a category translation marks the category dirty and fans out to its products and subcategories",
      { __typename: "CategoryTranslation", translatableContent: { categoryId: "c1" } },
      {
        dirty: [{ type: "CATEGORY", id: "c1" }],
        fanOut: [
          { type: "CATEGORY", id: "c1" },
          { type: "CATEGORY_DESCENDANTS", id: "c1" },
        ],
      },
    ],
    [
      "a collection translation fans out to its products",
      { __typename: "CollectionTranslation", translatableContent: { collectionId: "col1" } },
      { dirty: [], fanOut: [{ type: "COLLECTION", id: "col1" }] },
    ],
    [
      "an attribute translation fans out to its users",
      { __typename: "AttributeTranslation", translatableContent: { attributeId: "a1" } },
      { dirty: [], fanOut: [{ type: "ATTRIBUTE", id: "a1" }] },
    ],
    [
      "an attribute value translation fans out with its attribute",
      {
        __typename: "AttributeValueTranslation",
        translatableContent: { attributeValueId: "av1", attribute: { attributeId: "a1" } },
      },
      { dirty: [], fanOut: [{ type: "ATTRIBUTE_VALUE", id: "av1", attributeId: "a1" }] },
    ],
  ])("%s", (_, translation, expected) => {
    expect(translationToQueue(translation as never)).toStrictEqual(expected);
  });

  it.each(["VoucherTranslation", "MenuItemTranslation", "ShippingMethodTranslation"])(
    "ignores a %s",
    (__typename) => {
      expect(translationToQueue({ __typename } as never)).toBeNull();
    },
  );
});

type Call = { document: string; variables: Record<string, unknown> };

/** Saleor answering the fan-out queries with the given data, recording what it was asked. */
const saleor = (answers: Record<string, unknown>) => {
  const calls: Call[] = [];
  const client = {
    query: (document: { definitions: Array<{ name?: { value: string } }> }, variables: never) => {
      const name = document.definitions.find((d) => d.name)?.name?.value ?? "";

      calls.push({ document: name, variables });

      return { toPromise: async () => ({ data: answers[name] }) };
    },
  };

  return { client: client as never, calls };
};

const ids = (count: number, hasNextPage: boolean) => ({
  pageInfo: { hasNextPage, endCursor: hasNextPage ? "next-cursor" : null },
  edges: Array.from({ length: count }, (_, i) => ({ node: { id: `id${i}` } })),
});

describe("expandFanOutPage", () => {
  it("lists a category's products, subcategories included, 50 at a time", async () => {
    const { client, calls } = saleor({ ProductIdsForFanOut: { products: ids(50, true) } });

    const page = await expandFanOutPage(client, { type: "CATEGORY", id: "c1" }, "cursor-1");

    expect(calls[0].variables).toStrictEqual({
      first: 50,
      after: "cursor-1",
      where: { category: { oneOf: ["c1"] } },
    });
    expect(page.entities).toHaveLength(50);
    expect(page.entities[0]).toStrictEqual({ type: "PRODUCT", id: "id0" });
    expect(page.next).toBe("next-cursor");
  });

  it("lists the subcategories at any depth, whose records carry the category's name", async () => {
    const category = (id: string, ancestorIds: string[]) => ({
      node: {
        id,
        ancestors: { edges: ancestorIds.map((ancestorId) => ({ node: { id: ancestorId } })) },
      },
    });
    const { client, calls } = saleor({
      CategoriesForFanOut: {
        categories: {
          pageInfo: { hasNextPage: true, endCursor: "next-cursor" },
          edges: [
            category("c1", []),
            category("child", ["c1"]),
            category("grandchild", ["child", "c1"]),
            category("other", ["root2"]),
          ],
        },
      },
    });

    const page = await expandFanOutPage(client, { type: "CATEGORY_DESCENDANTS", id: "c1" }, "c");

    expect(calls[0].variables).toStrictEqual({ first: 50, after: "c" });
    expect(page).toStrictEqual({
      entities: [
        { type: "CATEGORY", id: "child" },
        { type: "CATEGORY", id: "grandchild" },
      ],
      next: "next-cursor",
    });
  });

  it("lists only a collection's products", async () => {
    const { client, calls } = saleor({ ProductIdsForFanOut: { products: ids(2, false) } });

    const page = await expandFanOutPage(client, { type: "COLLECTION", id: "col1" });

    expect(calls[0].variables.where).toStrictEqual({ collection: { oneOf: ["col1"] } });
    expect(page.next).toBeUndefined();
  });

  it("resolves a variant to its product", async () => {
    const { client } = saleor({
      VariantProductForFanOut: { productVariant: { product: { id: "p1" } } },
    });

    expect(await expandFanOutPage(client, { type: "VARIANT", id: "v1" })).toStrictEqual({
      entities: [{ type: "PRODUCT", id: "p1" }],
    });
  });

  const attribute = (type: "PRODUCT_TYPE" | "PAGE_TYPE") => ({
    slug: "color",
    type,
    choices: { edges: [{ node: { slug: "red" } }] },
    productTypes: { edges: [{ node: { id: "pt1" } }] },
    productVariantTypes: { edges: [{ node: { id: "pt2" } }, { node: { id: "pt1" } }] },
  });

  it("lists products with a translated value, product and variant attributes alike", async () => {
    const { client, calls } = saleor({
      AttributeForFanOut: { attribute: attribute("PRODUCT_TYPE") },
      ProductIdsForFanOut: { products: ids(1, false) },
    });

    const page = await expandFanOutPage(client, {
      type: "ATTRIBUTE_VALUE",
      id: "av1",
      attributeId: "a1",
    });

    expect(calls[0].variables).toStrictEqual({ id: "a1", valueIds: ["av1"], withValue: true });
    expect(calls[1].variables.where).toStrictEqual({
      attributes: [{ slug: "color", value: { slug: { oneOf: ["red"] } } }],
    });
    expect(page.entities).toStrictEqual([{ type: "PRODUCT", id: "id0" }]);
  });

  it("lists products of the attribute's product types for a value without choices (plain or rich text)", async () => {
    const { client, calls } = saleor({
      AttributeForFanOut: { attribute: { ...attribute("PRODUCT_TYPE"), choices: { edges: [] } } },
      ProductIdsForFanOut: { products: ids(1, false) },
    });

    const page = await expandFanOutPage(client, {
      type: "ATTRIBUTE_VALUE",
      id: "av1",
      attributeId: "a1",
    });

    expect(calls[1].variables.where).toStrictEqual({ productType: { oneOf: ["pt1", "pt2"] } });
    expect(page.entities).toStrictEqual([{ type: "PRODUCT", id: "id0" }]);
  });

  it("lists pages of the page types using the attribute for a page value without choices", async () => {
    const { client, calls } = saleor({
      AttributeForFanOut: { attribute: { ...attribute("PAGE_TYPE"), choices: { edges: [] } } },
      PageTypesForFanOut: {
        pageTypes: { edges: [{ node: { id: "blog", attributes: [{ id: "a1" }] } }] },
      },
      PageIdsForFanOut: { pages: ids(1, false) },
    });

    await expandFanOutPage(client, { type: "ATTRIBUTE_VALUE", id: "av1", attributeId: "a1" });

    expect(calls[2].variables.where).toStrictEqual({ pageType: { oneOf: ["blog"] } });
  });

  it("lists pages with a translated value of a page attribute", async () => {
    const { client, calls } = saleor({
      AttributeForFanOut: { attribute: attribute("PAGE_TYPE") },
      PageIdsForFanOut: { pages: ids(1, false) },
    });

    const page = await expandFanOutPage(client, {
      type: "ATTRIBUTE_VALUE",
      id: "av1",
      attributeId: "a1",
    });

    expect(calls[1].document).toBe("PageIdsForFanOut");
    expect(page.entities).toStrictEqual([{ type: "PAGE", id: "id0" }]);
  });

  it("lists products of every product type using a translated attribute", async () => {
    const { client, calls } = saleor({
      AttributeForFanOut: { attribute: attribute("PRODUCT_TYPE") },
      ProductIdsForFanOut: { products: ids(1, false) },
    });

    await expandFanOutPage(client, { type: "ATTRIBUTE", id: "a1" });

    expect(calls[1].variables.where).toStrictEqual({ productType: { oneOf: ["pt1", "pt2"] } });
  });

  it("lists pages of the page types using a translated page attribute", async () => {
    const { client, calls } = saleor({
      AttributeForFanOut: { attribute: attribute("PAGE_TYPE") },
      PageTypesForFanOut: {
        pageTypes: {
          edges: [
            { node: { id: "blog", attributes: [{ id: "a1" }] } },
            { node: { id: "faq", attributes: [{ id: "other" }] } },
          ],
        },
      },
      PageIdsForFanOut: { pages: ids(1, false) },
    });

    await expandFanOutPage(client, { type: "ATTRIBUTE", id: "a1" });

    expect(calls[2].variables.where).toStrictEqual({ pageType: { oneOf: ["blog"] } });
  });

  it("reaches nothing when the attribute was deleted meanwhile", async () => {
    const { client, calls } = saleor({ AttributeForFanOut: { attribute: null } });

    expect(await expandFanOutPage(client, { type: "ATTRIBUTE", id: "a1" })).toStrictEqual({
      entities: [],
    });
    expect(calls).toHaveLength(1);
  });
});
