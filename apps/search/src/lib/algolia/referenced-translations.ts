import { type Client } from "urql";

import {
  type LanguageCodeEnum,
  type ProductAttributesDataFragment,
  ReferencedObjectTranslationsDocument,
} from "../../../generated/graphql";
import { chunk, throwOnQueryError } from "./variants-availability";

/** Translated name per referenced object ID. Missing entry = no translation, keep the base name. */
export type ReferenceTranslations = ReadonlyMap<string, string>;

const TYPES = ["Product", "ProductVariant", "Page", "Category", "Collection"] as const;

type ReferenceType = (typeof TYPES)[number];

/** Saleor global IDs are base64 of "<Type>:<pk>". */
const typeOf = (id: string): ReferenceType | undefined => {
  const type = atob(id).split(":")[0];

  return TYPES.find((known) => known === type);
};

export const referenceIdsOf = (attributes: ProductAttributesDataFragment[]): string[] =>
  attributes.flatMap((selected) => selected.values.flatMap((value) => value.reference ?? []));

/** Saleor's connection limit. */
const PAGE_SIZE = 100;

export const fetchReferenceTranslations = async (
  client: Client,
  referenceIds: string[],
  languageCode: LanguageCodeEnum,
): Promise<ReferenceTranslations> => {
  const translations = new Map<string, string>();
  const put = (id: string, name: string | null | undefined) => name && translations.set(id, name);

  for (const ids of chunk([...new Set(referenceIds)], PAGE_SIZE)) {
    const ofType = (type: ReferenceType) => ids.filter((id) => typeOf(id) === type);
    const [productIds, variantIds, pageIds, categoryIds, collectionIds] = TYPES.map(ofType);

    const response = await client
      .query(ReferencedObjectTranslationsDocument, {
        first: PAGE_SIZE,
        languageCode,
        productIds,
        withProducts: productIds.length > 0,
        variantIds,
        withVariants: variantIds.length > 0,
        pageIds,
        withPages: pageIds.length > 0,
        categoryIds,
        withCategories: categoryIds.length > 0,
        collectionIds,
        withCollections: collectionIds.length > 0,
      })
      .toPromise();

    throwOnQueryError(response, "referenced objects' translations");

    const data = response.data;

    data?.products?.edges.forEach(({ node }) => put(node.id, node.translation?.name));
    data?.pages?.edges.forEach(({ node }) => put(node.id, node.translation?.title));
    data?.categories?.edges.forEach(({ node }) => put(node.id, node.translation?.name));
    data?.collections?.edges.forEach(({ node }) => put(node.id, node.translation?.name));
    // Saleor names a variant reference "<product name>: <variant name>"
    data?.productVariants?.edges.forEach(({ node }) => {
      if (node.translation?.name || node.product.translation?.name) {
        put(
          node.id,
          `${node.product.translation?.name || node.product.name}: ${
            node.translation?.name || node.name
          }`,
        );
      }
    });
  }

  return translations;
};
