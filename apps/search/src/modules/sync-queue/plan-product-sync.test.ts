import { describe, expect, it } from "vitest";

import { type SyncProduct, type SyncProductVariant } from "../../lib/algolia/algoliaUtils";
import { planProductSync, type SyncChannel } from "./plan-product-sync";

const USD: SyncChannel = { slug: "usd", currencyCode: "USD" };
const EUR: SyncChannel = { slug: "eur", currencyCode: "EUR" };
const NOW = new Date("2026-11-17T10:00:00.000Z");

const listing = (channel: SyncChannel, overrides: Record<string, unknown> = {}) => ({
  channel,
  visibleInListings: true,
  isPublished: true,
  publishedAt: null,
  isAvailableForPurchase: true,
  ...overrides,
});

/** One product as Saleor returns it in one channel's query, with that channel's price. */
const productInChannel = ({
  channel,
  grossPrice,
  variantIds = ["v1"],
  variantChannels = [channel],
  productListing = listing(channel),
}: {
  channel: SyncChannel;
  grossPrice: number;
  variantIds?: string[];
  variantChannels?: SyncChannel[];
  productListing?: ReturnType<typeof listing> | null;
}) => {
  const product = {
    id: "p1",
    name: "Shirt",
    slug: "shirt",
    metadata: [],
    attributes: [],
    channelListings: productListing ? [productListing] : [],
  };

  return {
    id: "p1",
    variants: variantIds.map(
      (id) =>
        ({
          id,
          name: id,
          trackInventory: false,
          metadata: [],
          attributes: [],
          channelListings: variantChannels.map((c) => ({ channel: c })),
          pricing: { price: { gross: { amount: grossPrice }, net: { amount: grossPrice } } },
          product,
        }) as unknown as SyncProductVariant,
    ),
  } as SyncProduct;
};

const plan = (
  fetched: Parameters<typeof planProductSync>[0]["fetched"],
  deletedVariantIds: string[] = [],
) =>
  planProductSync({
    requested: [{ id: "p1", deletedVariantIds }],
    fetched,
    indexNamePrefix: "test",
    enabledKeys: [],
    purchasability: undefined,
    now: NOW,
  });

describe("planProductSync", () => {
  it("indexes only the product fields the merchant enabled", () => {
    const result = planProductSync({
      requested: [{ id: "p1", deletedVariantIds: [] }],
      fetched: [{ channel: USD, products: [productInChannel({ channel: USD, grossPrice: 10 })] }],
      indexNamePrefix: "test",
      enabledKeys: ["collections", "metadata"],
      purchasability: undefined,
      now: NOW,
    });

    const [record] = result.save["test.usd.USD.products"];

    expect(record).toHaveProperty("collections");
    expect(record).toHaveProperty("metadata");
    expect(record).not.toHaveProperty("attributes");
    expect(record).not.toHaveProperty("media");
    expect(record).not.toHaveProperty("otherVariants");
  });

  it("writes each channel's index with the price fetched in that channel", () => {
    const result = plan([
      { channel: USD, products: [productInChannel({ channel: USD, grossPrice: 10 })] },
      { channel: EUR, products: [productInChannel({ channel: EUR, grossPrice: 9 })] },
    ]);

    expect(result.save["test.usd.USD.products"].map((o) => o.pricing.price.gross)).toStrictEqual([
      10,
    ]);
    expect(result.save["test.eur.EUR.products"].map((o) => o.pricing.price.gross)).toStrictEqual([
      9,
    ]);
    expect(result.delete).toStrictEqual({});
    expect(result.deleteByProductId).toStrictEqual([]);
  });

  it("deletes the product's variants from channels where customers can't see it", () => {
    const result = plan([
      { channel: USD, products: [productInChannel({ channel: USD, grossPrice: 10 })] },
      {
        channel: EUR,
        products: [
          productInChannel({
            channel: EUR,
            grossPrice: 9,
            productListing: listing(EUR, { isPublished: false }),
          }),
        ],
      },
    ]);

    expect(Object.keys(result.save)).toStrictEqual(["test.usd.USD.products"]);
    expect(result.delete).toStrictEqual({ "test.eur.EUR.products": ["p1_v1"] });
  });

  it("deletes the product's variants from channels that didn't return it", () => {
    const result = plan([
      { channel: USD, products: [productInChannel({ channel: USD, grossPrice: 10 })] },
      { channel: EUR, products: [] },
    ]);

    expect(result.delete).toStrictEqual({ "test.eur.EUR.products": ["p1_v1"] });
  });

  it("deletes a variant reported deleted by a webhook from every index", () => {
    const result = plan(
      [
        { channel: USD, products: [productInChannel({ channel: USD, grossPrice: 10 })] },
        { channel: EUR, products: [] },
      ],
      ["v-gone"],
    );

    expect(result.save["test.usd.USD.products"].map((o) => o.variantId)).toStrictEqual(["v1"]);
    expect(result.delete).toStrictEqual({
      "test.usd.USD.products": ["p1_v-gone"],
      "test.eur.EUR.products": ["p1_v-gone", "p1_v1"],
    });
  });

  it("deletes all variants of a deleted product from every index, using the IDs from the webhook", () => {
    const result = plan(
      [
        { channel: USD, products: [] },
        { channel: EUR, products: [] },
      ],
      ["v1", "v2"],
    );

    expect(result.save).toStrictEqual({});
    expect(result.delete).toStrictEqual({
      "test.usd.USD.products": ["p1_v1", "p1_v2"],
      "test.eur.EUR.products": ["p1_v1", "p1_v2"],
    });
    expect(result.deleteByProductId).toStrictEqual([]);
  });

  it("falls back to deleting by product ID when Saleor returns the product nowhere and no variant IDs are known", () => {
    const result = plan([
      { channel: USD, products: [] },
      { channel: EUR, products: [] },
    ]);

    expect(result.deleteByProductId).toStrictEqual(["p1"]);
    expect(result.delete).toStrictEqual({});
  });

  it("skips a variant not purchasable in a channel (Saleor 3.23+)", () => {
    const result = planProductSync({
      requested: [{ id: "p1", deletedVariantIds: [] }],
      fetched: [{ channel: USD, products: [productInChannel({ channel: USD, grossPrice: 10 })] }],
      indexNamePrefix: "test",
      enabledKeys: [],
      purchasability: { usd: { v1: false } },
      now: NOW,
    });

    expect(result.save).toStrictEqual({});
    expect(result.delete).toStrictEqual({ "test.usd.USD.products": ["p1_v1"] });
  });

  it("does not index a product scheduled for later publication", () => {
    const result = plan([
      {
        channel: USD,
        products: [
          productInChannel({
            channel: USD,
            grossPrice: 10,
            productListing: listing(USD, { publishedAt: "2027-01-01T00:00:00.000Z" }),
          }),
        ],
      },
    ]);

    expect(result.save).toStrictEqual({});
    expect(result.delete).toStrictEqual({ "test.usd.USD.products": ["p1_v1"] });
  });

  it("keeps a product that can't be bought indexed with the flag, as Saleor still shows it", () => {
    const result = plan([
      {
        channel: USD,
        products: [
          productInChannel({
            channel: USD,
            grossPrice: 10,
            productListing: listing(USD, { isAvailableForPurchase: false }),
          }),
        ],
      },
    ]);

    expect(result.save["test.usd.USD.products"].map((o) => o.isAvailableForPurchase)).toStrictEqual(
      [false],
    );
  });
});
