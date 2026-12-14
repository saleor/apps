import { describe, expect, it } from "vitest";

import { AlgoliaPageFieldsKeys, AlgoliaRootFieldsKeys } from "../algolia-fields";
import { productAndVariantToAlgolia, type SyncProductVariant } from "./algoliaUtils";
import {
  applyCategoryTranslation,
  applyPageTranslation,
  applyProductTranslation,
  type ProductForSync,
} from "./apply-translation";
import { categoryToAlgolia } from "./categoryAlgoliaUtils";
import { pageToAlgolia } from "./pageAlgoliaUtils";

const description = (text: string) =>
  JSON.stringify({ blocks: [{ type: "paragraph", data: { text } }] });

const color = (translation: { attribute?: string; value?: string } | null) => ({
  attribute: {
    name: "Color",
    inputType: "DROPDOWN" as const,
    translation: translation && { name: translation.attribute ?? "" },
  },
  values: [
    {
      name: "Red",
      inputType: "DROPDOWN" as const,
      translation: translation?.value ? { name: translation.value } : null,
    },
  ],
});

type Translations = {
  product?: { name?: string | null; description?: string | null; slug?: string | null } | null;
  variant?: string | null;
  category?: string | null;
  categoryParent?: string | null;
  collection?: string | null;
  attribute?: { attribute?: string; value?: string } | null;
  variantAttribute?: { attribute?: string; value?: string } | null;
};

/** A product node as `ProductsForSync` returns it, with the given translations of each field. */
const productNode = (t: Translations = {}): ProductForSync => ({
  id: "p1",
  name: "Shirt",
  description: description("Soft cotton"),
  slug: "shirt",
  translation: t.product ?? null,
  productType: { id: "pt1", name: "Clothes" },
  category: {
    id: "c1",
    slug: "shirts",
    name: "Shirts",
    translation: t.category ? { name: t.category, slug: "chemises" } : null,
    parent: {
      name: "Apparel",
      translation: t.categoryParent ? { name: t.categoryParent } : null,
      parent: null,
    },
  },
  thumbnail: { url: "https://example.com/thumb.png" },
  media: [{ url: "https://example.com/1.png", type: "IMAGE" as const }],
  attributes: [color(t.attribute ?? null)],
  channelListings: [],
  collections: [{ name: "Summer", translation: t.collection ? { name: t.collection } : null }],
  metadata: [{ key: "brand", value: "acme" }],
  variants: [
    {
      id: "v1",
      name: "Small",
      sku: "SHIRT-S",
      translation: t.variant ? { name: t.variant } : null,
      trackInventory: false,
      quantityAvailable: 3,
      metadata: [],
      channelListings: [{ channel: { slug: "eur" }, price: { amount: 10 } }],
      pricing: null,
      attributes: [
        {
          ...color(t.variantAttribute ?? null),
          attribute: {
            ...color(t.variantAttribute ?? null).attribute,
            name: "Size",
          },
          values: [
            {
              name: "S",
              inputType: "DROPDOWN" as const,
              translation: t.variantAttribute?.value ? { name: t.variantAttribute.value } : null,
            },
          ],
        },
      ],
    },
  ],
});

const toRecord = (node: ProductForSync) => {
  const [variant] = node.variants ?? [];

  return productAndVariantToAlgolia({
    variant: { ...variant, product: node } as unknown as SyncProductVariant,
    channel: "eur",
    enabledKeys: [...AlgoliaRootFieldsKeys],
  });
};

const FULL: Translations = {
  product: { name: "Chemise", description: description("Coton doux"), slug: "chemise" },
  variant: "Petit",
  category: "Chemises",
  categoryParent: "Vêtements",
  collection: "Été",
  attribute: { attribute: "Couleur", value: "Rouge" },
  variantAttribute: { attribute: "Taille", value: "P" },
};

describe("applyProductTranslation", () => {
  it("puts every translated field into the record", () => {
    const record = toRecord(applyProductTranslation(productNode(FULL)));

    expect(record).toMatchObject({
      name: "Chemise - Petit",
      productName: "Chemise",
      variantName: "Petit",
      descriptionPlaintext: "Coton doux",
      slug: "chemise",
      categories: { lvl0: "Vêtements", lvl1: "Vêtements > Chemises" },
      collections: ["Été"],
      attributes: { Couleur: "Rouge", Taille: "P" },
    });
    expect(record.description).toStrictEqual(JSON.parse(description("Coton doux")));
  });

  it("keeps the untranslated value of every field without a translation", () => {
    const record = toRecord(
      applyProductTranslation(
        productNode({
          product: { name: "Chemise", description: null, slug: "" },
          collection: "Été",
        }),
      ),
    );

    expect(record).toMatchObject({
      productName: "Chemise",
      variantName: "Small",
      descriptionPlaintext: "Soft cotton",
      slug: "shirt",
      categories: { lvl0: "Apparel", lvl1: "Apparel > Shirts" },
      collections: ["Été"],
      attributes: { Color: "Red", Size: "S" },
    });
  });

  it("builds the same record as the default index when nothing is translated", () => {
    expect(toRecord(applyProductTranslation(productNode()))).toStrictEqual(toRecord(productNode()));
  });

  it("translates a variant attribute value while its attribute name has no translation", () => {
    const record = toRecord(
      applyProductTranslation(productNode({ variantAttribute: { value: "P" } })),
    );

    expect(record.attributes).toStrictEqual({ Color: "Red", Size: "P" });
  });

  it("names reference values by the referenced object's translation, then the value's own", () => {
    const related = {
      attribute: { name: "Related", inputType: "REFERENCE" as const, translation: null },
      values: [
        { name: "Tee", reference: "Product:1", inputType: "REFERENCE" as const, translation: null },
        {
          name: "Plimsolls",
          reference: "Product:2",
          inputType: "REFERENCE" as const,
          translation: { name: "Own" },
        },
        { name: "Cap", reference: "Product:3", inputType: "REFERENCE" as const, translation: null },
      ],
    };
    const references = new Map([
      ["Product:1", "Koszulka"],
      ["Product:2", "Tenisówki"],
    ]);

    const record = toRecord(
      applyProductTranslation({ ...productNode(), attributes: [related] }, references),
    );

    expect(record.attributes).toMatchObject({ Related: ["Koszulka", "Tenisówki", "Cap"] });
  });

  it("leaves fields that aren't translatable identical to the default index", () => {
    const translatedRecord = toRecord(applyProductTranslation(productNode(FULL)));
    const defaultRecord = toRecord(productNode());
    const untranslatable = [
      "objectID",
      "productId",
      "variantId",
      "sku",
      "media",
      "thumbnail",
      "productTypeId",
      "productTypeName",
      "categoryId",
      "inStock",
      "pricing",
      "productPricing",
      "grossPrice",
      "metadata",
      "variantMetadata",
      "otherVariants",
    ] as const;

    const pick = (record: typeof defaultRecord) =>
      Object.fromEntries(untranslatable.map((field) => [field, record[field]]));

    expect(pick(translatedRecord)).toStrictEqual(pick(defaultRecord));
  });
});

const categoryNode = (translated: boolean) => ({
  id: "c2",
  name: "Shirts",
  slug: "shirts",
  level: 1,
  translation: translated ? { name: "Chemises", slug: "chemises" } : null,
  ancestors: {
    edges: [
      {
        node: {
          id: "c1",
          name: "Apparel",
          slug: "apparel",
          translation: translated ? { name: "Vêtements", slug: null } : null,
        },
      },
    ],
  },
  metadata: [],
});

describe("applyCategoryTranslation", () => {
  it("translates the name, slug and ancestors, falling back per field", () => {
    expect(categoryToAlgolia(applyCategoryTranslation(categoryNode(true)))).toMatchObject({
      objectID: "c2",
      name: "Chemises",
      slug: "chemises",
      ancestors: [{ id: "c1", name: "Vêtements", slug: "apparel" }],
    });
  });

  it("keeps the default record without a translation", () => {
    expect(categoryToAlgolia(applyCategoryTranslation(categoryNode(false)))).toStrictEqual(
      categoryToAlgolia(categoryNode(false)),
    );
  });
});

const pageNode = (translation: Record<string, string | null> | null) => ({
  id: "pg1",
  title: "About us",
  slug: "about",
  content: description("Our story"),
  seoTitle: "About",
  seoDescription: "Who we are",
  translation,
  pageType: { id: "pt1" },
  metadata: [],
  attributes: [color({ value: "Rouge" })],
});

describe("applyPageTranslation", () => {
  it("translates title, content, seo, slug and attribute values, falling back per field", () => {
    const record = pageToAlgolia(
      applyPageTranslation(
        pageNode({
          title: "À propos",
          content: description("Notre histoire"),
          slug: null,
          seoTitle: "",
          seoDescription: "Qui sommes-nous",
        }),
      ),
      [...AlgoliaPageFieldsKeys],
    );

    expect(record).toMatchObject({
      title: "À propos",
      contentPlaintext: "Notre histoire",
      slug: "about",
      seoTitle: "About",
      seoDescription: "Qui sommes-nous",
      attributes: { Color: "Rouge" },
    });
  });
});
