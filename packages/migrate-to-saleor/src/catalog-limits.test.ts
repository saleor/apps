import { describe, expect, it } from "vitest";

import {
  CatalogSizeError,
  checkCatalogSize,
  MAX_IMPORT_PRODUCTS,
  MAX_IMPORT_VARIANTS,
} from "./catalog-limits";

describe("catalog limits", () => {
  it("accepts the documented maximum", () => {
    expect(checkCatalogSize(MAX_IMPORT_PRODUCTS, MAX_IMPORT_VARIANTS).isOk()).toBe(true);
  });

  it("rejects catalogs above either maximum", () => {
    const productErr = checkCatalogSize(MAX_IMPORT_PRODUCTS + 1, 0)._unsafeUnwrapErr();

    expect(productErr).toBeInstanceOf(CatalogSizeError);
    expect(productErr._tag).toBe("CatalogSizeError");
    expect(productErr.message).toContain("1000 products");

    const variantErr = checkCatalogSize(1, MAX_IMPORT_VARIANTS + 1)._unsafeUnwrapErr();

    expect(variantErr.message).toContain("5000 variants");
  });

  it("supports custom and unlimited caps", () => {
    expect(checkCatalogSize(50, 200, { maxProducts: 10 }).isErr()).toBe(true);
    expect(checkCatalogSize(50_000, 200_000, { maxProducts: null, maxVariants: null }).isOk()).toBe(
      true,
    );
  });
});
