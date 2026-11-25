import { BaseError } from "@saleor/errors";

export const AlgoliaInvalidAppIdError = BaseError.subclass("AlgoliaInvalidAppIdError", {
  props: { _brand: "AlgoliaInvalidAppIdError" as const },
});

/** Every Algolia host timed out, answered 5xx or dropped the connection: retry later. */
export const AlgoliaUnavailableError = BaseError.subclass("AlgoliaUnavailableError", {
  props: { _brand: "AlgoliaUnavailableError" as const },
});
