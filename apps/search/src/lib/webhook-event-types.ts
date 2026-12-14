import type {
  CategoryCreatedSubscription,
  CategoryDeletedSubscription,
  CategoryUpdatedSubscription,
  PageCreatedSubscription,
  PageDeletedSubscription,
  PageUpdatedSubscription,
  ProductCreatedSubscription,
  ProductDeletedSubscription,
  ProductUpdatedSubscription,
  ProductVariantBackInStockSubscription,
  ProductVariantCreatedSubscription,
  ProductVariantDeletedSubscription,
  ProductVariantDiscountedPriceUpdatedSubscription,
  ProductVariantOutOfStockSubscription,
  ProductVariantStockUpdatedSubscription,
  ProductVariantUpdatedSubscription,
  TranslationCreatedSubscription,
  TranslationUpdatedSubscription,
} from "../../generated/graphql";

export type CategoryCreated = Extract<
  NonNullable<CategoryCreatedSubscription["event"]>,
  { __typename: "CategoryCreated" }
>;
export type CategoryDeleted = Extract<
  NonNullable<CategoryDeletedSubscription["event"]>,
  { __typename: "CategoryDeleted" }
>;
export type CategoryUpdated = Extract<
  NonNullable<CategoryUpdatedSubscription["event"]>,
  { __typename: "CategoryUpdated" }
>;
export type ProductCreated = Extract<
  NonNullable<ProductCreatedSubscription["event"]>,
  { __typename: "ProductCreated" }
>;
export type ProductDeleted = Extract<
  NonNullable<ProductDeletedSubscription["event"]>,
  { __typename: "ProductDeleted" }
>;
export type ProductUpdated = Extract<
  NonNullable<ProductUpdatedSubscription["event"]>,
  { __typename: "ProductUpdated" }
>;
export type ProductVariantBackInStock = Extract<
  NonNullable<ProductVariantBackInStockSubscription["event"]>,
  { __typename: "ProductVariantBackInStock" }
>;
export type ProductVariantCreated = Extract<
  NonNullable<ProductVariantCreatedSubscription["event"]>,
  { __typename: "ProductVariantCreated" }
>;
export type ProductVariantDeleted = Extract<
  NonNullable<ProductVariantDeletedSubscription["event"]>,
  { __typename: "ProductVariantDeleted" }
>;
export type ProductVariantOutOfStock = Extract<
  NonNullable<ProductVariantOutOfStockSubscription["event"]>,
  { __typename: "ProductVariantOutOfStock" }
>;
export type ProductVariantStockUpdated = Extract<
  NonNullable<ProductVariantStockUpdatedSubscription["event"]>,
  { __typename: "ProductVariantStockUpdated" }
>;
export type ProductVariantUpdated = Extract<
  NonNullable<ProductVariantUpdatedSubscription["event"]>,
  { __typename: "ProductVariantUpdated" }
>;

export type PageCreated = Extract<
  NonNullable<PageCreatedSubscription["event"]>,
  { __typename: "PageCreated" }
>;
export type PageDeleted = Extract<
  NonNullable<PageDeletedSubscription["event"]>,
  { __typename: "PageDeleted" }
>;
export type PageUpdated = Extract<
  NonNullable<PageUpdatedSubscription["event"]>,
  { __typename: "PageUpdated" }
>;

export type TranslationCreated = Extract<
  NonNullable<TranslationCreatedSubscription["event"]>,
  { __typename: "TranslationCreated" }
>;
export type TranslationUpdated = Extract<
  NonNullable<TranslationUpdatedSubscription["event"]>,
  { __typename: "TranslationUpdated" }
>;

export type { MetadataItemFragment as MetadataItem } from "../../generated/graphql";
export type ProductVariantDiscountedPriceUpdated = Extract<
  NonNullable<ProductVariantDiscountedPriceUpdatedSubscription["event"]>,
  { __typename: "ProductVariantDiscountedPriceUpdated" }
>;
