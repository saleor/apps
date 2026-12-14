import {
  type CategoryDataFragment,
  type PageDataFragment,
  type ProductAttributesDataFragment,
  type ProductDataFragment,
  type ProductsForSyncQuery,
} from "../../../generated/graphql";
import { type ReferenceTranslations } from "./referenced-translations";

/*
 * Language indexes are built by the same record builders as the default index. These overlays put
 * each translated field in place of its base value, so the fallback to the untranslated value
 * lives here and nowhere else. Saleor returns null (or, for some fields, "") for a field that
 * isn't translated.
 */

const translated = <T>(base: T, translation: T | null | undefined): T =>
  translation === null || translation === undefined || translation === "" ? base : translation;

type CategoryName = { name: string; translation?: { name?: string | null } | null };

const translateName = <T extends CategoryName>(category: T): T => ({
  ...category,
  name: translated(category.name, category.translation?.name),
});

const NO_REFERENCES: ReferenceTranslations = new Map();

/*
 * A reference value's name is the referenced object's name, so the object's translation (fetched
 * separately) wins over the value's own, which merchants rarely set.
 */
const translateAttributes = (
  attributes: ProductAttributesDataFragment[],
  references: ReferenceTranslations,
): ProductAttributesDataFragment[] =>
  attributes.map((selected) => ({
    ...selected,
    attribute: {
      ...selected.attribute,
      name: translated(selected.attribute.name, selected.attribute.translation?.name),
    },
    values: selected.values.map((value) => ({
      ...value,
      name: translated(
        translated(value.name, value.translation?.name),
        value.reference ? references.get(value.reference) : undefined,
      ),
    })),
  }));

type ProductCategory = NonNullable<ProductDataFragment["category"]>;
type CategoryParent = CategoryName & { parent?: CategoryParent | null };

const translateParent = (
  parent: CategoryParent | null | undefined,
): CategoryParent | null | undefined =>
  parent && { ...translateName(parent), parent: translateParent(parent.parent) };

const translateProductCategory = (category: ProductCategory): ProductCategory => ({
  ...translateName(category),
  slug: translated(category.slug, category.translation?.slug),
  parent: translateParent(category.parent) as ProductCategory["parent"],
});

/** A product as `ProductsForSync` returns it. */
export type ProductForSync = NonNullable<ProductsForSyncQuery["products"]>["edges"][number]["node"];

export const applyProductTranslation = (
  product: ProductForSync,
  references: ReferenceTranslations = NO_REFERENCES,
): ProductForSync => ({
  ...product,
  name: translated(product.name, product.translation?.name),
  description: translated(product.description, product.translation?.description),
  slug: translated(product.slug, product.translation?.slug),
  category: product.category && translateProductCategory(product.category),
  collections: product.collections?.map(translateName),
  attributes: translateAttributes(product.attributes, references),
  variants: product.variants?.map((variant) => ({
    ...variant,
    name: translated(variant.name, variant.translation?.name),
    attributes: translateAttributes(variant.attributes, references),
  })),
});

export const applyCategoryTranslation = (category: CategoryDataFragment): CategoryDataFragment => ({
  ...category,
  name: translated(category.name, category.translation?.name),
  slug: translated(category.slug, category.translation?.slug),
  ancestors: category.ancestors && {
    ...category.ancestors,
    edges: category.ancestors.edges.map((edge) => ({
      ...edge,
      node: {
        ...edge.node,
        name: translated(edge.node.name, edge.node.translation?.name),
        slug: translated(edge.node.slug, edge.node.translation?.slug),
      },
    })),
  },
});

export const applyPageTranslation = (
  page: PageDataFragment,
  references: ReferenceTranslations = NO_REFERENCES,
): PageDataFragment => ({
  ...page,
  title: translated(page.title, page.translation?.title),
  content: translated(page.content, page.translation?.content),
  slug: translated(page.slug, page.translation?.slug),
  seoTitle: translated(page.seoTitle, page.translation?.seoTitle),
  seoDescription: translated(page.seoDescription, page.translation?.seoDescription),
  attributes: translateAttributes(page.attributes, references),
});
