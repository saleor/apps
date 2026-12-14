import { type Client } from "urql";

import {
  AttributeForFanOutDocument,
  CategoriesForFanOutDocument,
  PageIdsForFanOutDocument,
  PageTypesForFanOutDocument,
  type PageWhereInput,
  ProductIdsForFanOutDocument,
  type ProductWhereInput,
  type TranslationWebhookPayloadFragment,
  VariantProductForFanOutDocument,
} from "../../../generated/graphql";
import { throwOnQueryError } from "../../lib/algolia/variants-availability";
import { type DirtyEntity, type FanOutSource } from "./sync-queue-repository";
import { SALEOR_PAGE_SIZE } from "./sync-rows";

/** What one translation event writes to the queue. */
export type QueueWrites = { dirty: DirtyEntity[]; fanOut: FanOutSource[] };

/**
 * Maps a translation to queue rows. Translations of entities that are records (product, page,
 * category) mark them dirty; translations of shared entities fan out to the records using them.
 * Translations the app doesn't index (vouchers, menus, shipping, ...) write nothing.
 */
export const translationToQueue = (
  translation: TranslationWebhookPayloadFragment | null | undefined,
): QueueWrites | null => {
  switch (translation?.__typename) {
    case "ProductTranslation": {
      const id = translation.translatableContent?.productId;

      return id ? { dirty: [{ type: "PRODUCT", id }], fanOut: [] } : null;
    }
    case "ProductVariantTranslation": {
      const id = translation.translatableContent?.productVariantId;

      return id ? { dirty: [], fanOut: [{ type: "VARIANT", id }] } : null;
    }
    case "CategoryTranslation": {
      const id = translation.translatableContent?.categoryId;

      return id
        ? {
            dirty: [{ type: "CATEGORY", id }],
            fanOut: [
              { type: "CATEGORY", id },
              { type: "CATEGORY_DESCENDANTS", id },
            ],
          }
        : null;
    }
    case "CollectionTranslation": {
      const id = translation.translatableContent?.collectionId;

      return id ? { dirty: [], fanOut: [{ type: "COLLECTION", id }] } : null;
    }
    case "PageTranslation": {
      const id = translation.translatableContent?.pageId;

      return id ? { dirty: [{ type: "PAGE", id }], fanOut: [] } : null;
    }
    case "AttributeTranslation": {
      const id = translation.translatableContent?.attributeId;

      return id ? { dirty: [], fanOut: [{ type: "ATTRIBUTE", id }] } : null;
    }
    case "AttributeValueTranslation": {
      const id = translation.translatableContent?.attributeValueId;
      const attributeId = translation.translatableContent?.attribute?.attributeId;

      return id && attributeId
        ? { dirty: [], fanOut: [{ type: "ATTRIBUTE_VALUE", id, attributeId }] }
        : null;
    }
    default:
      return null;
  }
};

type Page = { entities: DirtyEntity[]; next?: string };

type IdConnection =
  | {
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{ node: { id: string } }>;
    }
  | null
  | undefined;

const toPage = (type: "PRODUCT" | "PAGE", connection: IdConnection): Page => ({
  entities: (connection?.edges ?? []).map(({ node }) => ({ type, id: node.id })),
  next:
    connection?.pageInfo.hasNextPage && connection.pageInfo.endCursor
      ? connection.pageInfo.endCursor
      : undefined,
});

const NOTHING: Page = { entities: [] };

type SaleorClient = Pick<Client, "query">;

const listProducts = async (client: SaleorClient, where: ProductWhereInput, after?: string) => {
  const response = await client
    .query(ProductIdsForFanOutDocument, { first: SALEOR_PAGE_SIZE, after, where })
    .toPromise();

  throwOnQueryError(response, "product IDs for a translation");

  return toPage("PRODUCT", response.data?.products);
};

const listPages = async (client: SaleorClient, where: PageWhereInput, after?: string) => {
  const response = await client
    .query(PageIdsForFanOutDocument, { first: SALEOR_PAGE_SIZE, after, where })
    .toPromise();

  throwOnQueryError(response, "page IDs for a translation");

  return toPage("PAGE", response.data?.pages);
};

/*
 * ponytail: scans every category, as Saleor can't filter them by parent; fine for catalogs of
 * thousands of categories, ask Saleor for a parent filter if that grows.
 */
const listDescendantCategories = async (
  client: SaleorClient,
  categoryId: string,
  after?: string,
): Promise<Page> => {
  const response = await client
    .query(CategoriesForFanOutDocument, { first: SALEOR_PAGE_SIZE, after })
    .toPromise();

  throwOnQueryError(response, "categories for a translation");

  const connection = response.data?.categories;

  return {
    entities: (connection?.edges ?? [])
      .filter(({ node }) => node.ancestors?.edges.some(({ node: { id } }) => id === categoryId))
      .map(({ node }) => ({ type: "CATEGORY", id: node.id })),
    next:
      connection?.pageInfo.hasNextPage && connection.pageInfo.endCursor
        ? connection.pageInfo.endCursor
        : undefined,
  };
};

/*
 * ponytail: the attribute is resolved again for every page; cache it on the row if attribute
 * fan-outs get long. Only the first 100 product types and page types are considered.
 */
const expandAttribute = async (
  client: SaleorClient,
  source: Extract<FanOutSource, { type: "ATTRIBUTE" | "ATTRIBUTE_VALUE" }>,
  after?: string,
): Promise<Page> => {
  const valueId = source.type === "ATTRIBUTE_VALUE" ? source.id : undefined;
  const attributeId = source.type === "ATTRIBUTE_VALUE" ? source.attributeId : source.id;
  const response = await client
    .query(AttributeForFanOutDocument, {
      id: attributeId,
      valueIds: valueId ? [valueId] : [],
      withValue: Boolean(valueId),
    })
    .toPromise();

  throwOnQueryError(response, "attribute for a translation");

  const attribute = response.data?.attribute;

  if (!attribute) return NOTHING;

  /*
   * Plain and rich text values aren't choices, so Saleor lists none: those fall through to
   * everything using the attribute, wider than needed but complete.
   */
  const valueSlug = valueId && attribute.choices?.edges[0]?.node.slug;

  if (valueSlug) {
    const byValue = [{ slug: attribute.slug, value: { slug: { oneOf: [valueSlug] } } }];

    return attribute.type === "PAGE_TYPE"
      ? listPages(client, { attributes: byValue }, after)
      : listProducts(client, { attributes: byValue }, after);
  }

  if (attribute.type === "PAGE_TYPE") {
    const pageTypes = await client.query(PageTypesForFanOutDocument, {}).toPromise();

    throwOnQueryError(pageTypes, "page types for a translation");

    const pageTypeIds = (pageTypes.data?.pageTypes?.edges ?? [])
      .filter(({ node }) => node.attributes?.some(({ id }) => id === attributeId))
      .map(({ node }) => node.id);

    return pageTypeIds.length > 0
      ? listPages(client, { pageType: { oneOf: pageTypeIds } }, after)
      : NOTHING;
  }

  const productTypeIds = [
    ...new Set(
      [...attribute.productTypes.edges, ...attribute.productVariantTypes.edges].map(
        ({ node }) => node.id,
      ),
    ),
  ];

  return productTypeIds.length > 0
    ? listProducts(client, { productType: { oneOf: productTypeIds } }, after)
    : NOTHING;
};

/** One page of the entities a fan-out reaches, and the cursor of the next page if any. */
export const expandFanOutPage = async (
  client: SaleorClient,
  source: FanOutSource,
  after?: string,
): Promise<Page> => {
  switch (source.type) {
    case "CATEGORY":
      // Includes products of subcategories
      return listProducts(client, { category: { oneOf: [source.id] } }, after);
    case "CATEGORY_DESCENDANTS":
      return listDescendantCategories(client, source.id, after);
    case "COLLECTION":
      return listProducts(client, { collection: { oneOf: [source.id] } }, after);
    case "VARIANT": {
      const response = await client
        .query(VariantProductForFanOutDocument, { id: source.id })
        .toPromise();

      throwOnQueryError(response, "variant for a translation");

      const productId = response.data?.productVariant?.product.id;

      return productId ? { entities: [{ type: "PRODUCT", id: productId }] } : NOTHING;
    }
    case "ATTRIBUTE":
    case "ATTRIBUTE_VALUE":
      return expandAttribute(client, source, after);
  }
};
