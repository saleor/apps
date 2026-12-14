import { slugify } from "./slugify";
import {
  type ImportTargetOptions,
  type RequiredCatalogSchema,
  type SaleorDraftCatalog,
} from "./types";

const collectAttributes = (
  catalog: SaleorDraftCatalog,
  scope: "product" | "variant",
  slugOverrides?: Readonly<Record<string, string>>,
) => {
  const byName = new Map<string, Set<string>>();

  for (const product of catalog.products) {
    const attributes =
      scope === "product"
        ? product.attributes ?? []
        : (product.variants ?? []).flatMap((variant) => variant.attributes ?? []);

    for (const attribute of attributes) {
      let values = byName.get(attribute.attribute);

      if (!values) {
        values = new Set();
        byName.set(attribute.attribute, values);
      }

      values.add(attribute.value);
    }
  }

  return [...byName.entries()].map(([name, values]) => {
    const baseSlug = slugify(name);
    const defaultSlug = scope === "variant" ? `aboard-${baseSlug}` : `aboard-product-${baseSlug}`;
    const externalReference =
      scope === "variant" ? `aboard:attribute:${baseSlug}` : `aboard:product-attribute:${baseSlug}`;

    return {
      name,
      slug: slugOverrides?.[name] ?? defaultSlug,
      externalReference,
      values: [...values],
    };
  });
};

/**
 * Computes the Saleor schema entities (channel, categories, attributes, product types) required to
 * import a draft catalog. Useful for previewing schema impact or reconciling against `config.yml`.
 */
export const inspectRequiredSchema = (
  catalog: SaleorDraftCatalog,
  target?: ImportTargetOptions,
): RequiredCatalogSchema => {
  const channelSlug =
    target?.channel?.mode === "use-existing" ? target.channel.slug : catalog.channel.slug;
  const productTypesMap = new Map<
    string,
    { productAttributes: Set<string>; variantAttributes: Set<string> }
  >();

  for (const product of catalog.products) {
    const typeName = product.productType?.trim() || "Default";
    let entry = productTypesMap.get(typeName);

    if (!entry) {
      entry = { productAttributes: new Set(), variantAttributes: new Set() };
      productTypesMap.set(typeName, entry);
    }

    for (const attribute of product.attributes ?? []) {
      entry.productAttributes.add(attribute.attribute);
    }

    for (const variant of product.variants ?? []) {
      for (const attribute of variant.attributes ?? []) {
        entry.variantAttributes.add(attribute.attribute);
      }
    }
  }

  return {
    channel: {
      name: catalog.channel.name,
      slug: channelSlug,
      currencyCode: catalog.channel.currencyCode,
    },
    categories: (catalog.categories ?? []).map((category) => ({
      id: category.id,
      name: category.name,
      slug:
        target?.slugOverrides?.categories?.[category.id] ?? category.slug ?? slugify(category.name),
      ...(category.parentId ? { parentId: category.parentId } : {}),
    })),
    productAttributes: collectAttributes(catalog, "product", target?.slugOverrides?.attributes),
    variantAttributes: collectAttributes(catalog, "variant", target?.slugOverrides?.attributes),
    productTypes: [...productTypesMap.entries()].map(([name, attrs]) => ({
      name,
      slug: target?.slugOverrides?.productTypes?.[name] ?? `aboard-${slugify(name)}`,
      productAttributes: [...attrs.productAttributes],
      variantAttributes: [...attrs.variantAttributes],
    })),
  };
};
