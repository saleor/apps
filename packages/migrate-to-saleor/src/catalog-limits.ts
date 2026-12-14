import { err, ok, type Result } from "neverthrow";

import { CatalogSizeError } from "./errors";
import { type CatalogLimits } from "./types";

export { CatalogSizeError };

export const MAX_IMPORT_PRODUCTS = 1_000;
export const MAX_IMPORT_VARIANTS = 5_000;

export const DEFAULT_CATALOG_LIMITS: Readonly<{
  maxProducts: number;
  maxVariants: number;
}> = {
  maxProducts: MAX_IMPORT_PRODUCTS,
  maxVariants: MAX_IMPORT_VARIANTS,
};

export const resolveCatalogLimits = (
  limits?: CatalogLimits,
): { maxProducts: number | null; maxVariants: number | null } => {
  const maxProducts =
    limits?.maxProducts === undefined
      ? DEFAULT_CATALOG_LIMITS.maxProducts
      : limits.maxProducts === null || !Number.isFinite(limits.maxProducts)
      ? null
      : limits.maxProducts;

  const maxVariants =
    limits?.maxVariants === undefined
      ? DEFAULT_CATALOG_LIMITS.maxVariants
      : limits.maxVariants === null || !Number.isFinite(limits.maxVariants)
      ? null
      : limits.maxVariants;

  return { maxProducts, maxVariants };
};

export const checkCatalogSize = (
  productCount: number,
  variantCount: number,
  limits?: CatalogLimits,
): Result<void, CatalogSizeError> => {
  const resolved = resolveCatalogLimits(limits);

  if (resolved.maxProducts !== null && productCount > resolved.maxProducts) {
    return err(
      new CatalogSizeError(`Catalog imports are limited to ${resolved.maxProducts} products.`, {
        kind: "products",
        actual: productCount,
        limit: resolved.maxProducts,
      }),
    );
  }

  if (resolved.maxVariants !== null && variantCount > resolved.maxVariants) {
    return err(
      new CatalogSizeError(`Catalog imports are limited to ${resolved.maxVariants} variants.`, {
        kind: "variants",
        actual: variantCount,
        limit: resolved.maxVariants,
      }),
    );
  }

  return ok(undefined);
};
