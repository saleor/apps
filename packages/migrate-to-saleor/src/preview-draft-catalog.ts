import { type CatalogPreview, type SaleorDraftCatalog } from "./types";

export const DEFAULT_PREVIEW_EXAMPLE_LIMIT = 5;

export const previewDraftCatalog = (
  catalog: SaleorDraftCatalog,
  { exampleLimit = DEFAULT_PREVIEW_EXAMPLE_LIMIT }: { exampleLimit?: number } = {},
): CatalogPreview => ({
  source: {
    name: catalog.source.name,
    version: catalog.source.version,
  },
  channel: {
    name: catalog.channel.name,
    slug: catalog.channel.slug,
    currencyCode: catalog.channel.currencyCode,
  },
  productCount: catalog.products.length,
  variantCount: catalog.products.reduce(
    (count, product) => count + (product.variants?.length ?? 0),
    0,
  ),
  exampleProducts: catalog.products.slice(0, Math.max(0, exampleLimit)).map((product) => ({
    id: product.id,
    name: product.name,
    productType: product.productType,
    variantCount: product.variants?.length ?? 0,
  })),
});
