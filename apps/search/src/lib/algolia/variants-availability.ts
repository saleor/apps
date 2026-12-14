import { type SaleorSchemaVersion } from "@saleor/app-sdk/types";
import { parseSchemaVersion } from "@saleor/app-sdk/util";
import { BaseError } from "@saleor/errors";
import { type Client } from "urql";

import { ShopVersionDocument, VariantsPurchasabilityDocument } from "../../../generated/graphql";
import { createTraceEffect } from "../trace-effect";

const traceFetchPurchasability = createTraceEffect({ name: "Saleor fetchVariantsPurchasability" });

/**
 * Saleor allows fetching max 100 nodes in a single connection query.
 */
const PAGE_SIZE = 100;

export const SaleorRateLimitError = BaseError.subclass("SaleorRateLimitError", {
  props: { _brand: "SaleorRateLimitError" as const },
});

/** Network failure or a 5xx: retrying the same query later can succeed. */
export const SaleorQueryError = BaseError.subclass("SaleorQueryError", {
  props: { _brand: "SaleorQueryError" as const },
});

/**
 * Saleor answered and rejected the query (query cost, a resolver error, permissions). Retrying the
 * same query fails the same way, so callers should narrow it down instead of retrying.
 */
export const SaleorGraphQLError = BaseError.subclass("SaleorGraphQLError", {
  props: { _brand: "SaleorGraphQLError" as const },
});

/**
 * isAvailableForPurchase per channel slug, per variant ID. Missing entry = no listing in that channel.
 */
export type VariantsPurchasability = Record<string, Record<string, boolean>>;

type FetchVariantsPurchasability = (variantIds: string[]) => Promise<VariantsPurchasability>;

export const chunk = <T>(items: T[], size: number): T[][] => {
  const chunks: T[][] = [];

  for (let i = 0; i < items.length; i += size) {
    chunks.push(items.slice(i, i + size));
  }

  return chunks;
};

export const throwOnQueryError = (
  response: {
    error?: {
      message: string;
      response?: { status?: number };
      graphQLErrors?: unknown[];
      networkError?: unknown;
    };
  },
  queryDescription: string,
) => {
  if (response.error?.response?.status === 429) {
    throw new SaleorRateLimitError(`Saleor rate limited the query for ${queryDescription}`, {
      cause: response.error,
    });
  }

  const { error } = response;

  if (
    error?.graphQLErrors?.length &&
    !error.networkError &&
    (error.response?.status ?? 200) < 500
  ) {
    throw new SaleorGraphQLError(
      `Saleor rejected the query for ${queryDescription}: ${error.message}`,
      {
        cause: error,
      },
    );
  }

  if (response.error) {
    /**
     * Fail the webhook instead of writing a wrong value. Saleor will retry the delivery.
     */
    throw new SaleorQueryError(`Failed to fetch ${queryDescription}: ${response.error.message}`, {
      cause: response.error,
    });
  }
};

/**
 * `ProductVariantChannelListing.isAvailableForPurchase` was added in Saleor 3.23, while the app
 * still supports 3.22. Subscription queries are validated against the instance schema, so the field
 * can't be part of webhook payloads yet - it is fetched separately, only on 3.23+ instances.
 *
 * TODO: once requiredSaleorVersion is >=3.23, add `isAvailableForPurchase` to the
 * `ProductVariantFields` fragment and remove this fetcher.
 */
export const createVariantsPurchasabilityFetcher =
  (apiClient: Pick<Client, "query">): FetchVariantsPurchasability =>
  async (variantIds) => {
    const uniqueVariantIds = [...new Set(variantIds)];

    const edges = [];

    // One page at a time: a product-heavy batch would otherwise burst into Saleor's rate limiter
    for (const ids of chunk(uniqueVariantIds, PAGE_SIZE)) {
      const response = await traceFetchPurchasability(
        () =>
          apiClient.query(VariantsPurchasabilityDocument, { ids, first: PAGE_SIZE }).toPromise(),
        { variantsCount: ids.length },
      );

      throwOnQueryError(response, "variants purchasability");
      edges.push(...(response.data?.productVariants?.edges ?? []));
    }

    const purchasability: VariantsPurchasability = {};

    edges.forEach(({ node }) => {
      node.channelListings?.forEach((listing) => {
        purchasability[listing.channel.slug] ??= {};
        purchasability[listing.channel.slug][node.id] = listing.isAvailableForPurchase;
      });
    });

    return purchasability;
  };

/**
 * TODO: remove once requiredSaleorVersion is >=3.23 - see `createVariantsPurchasabilityFetcher`.
 */
const supportsVariantPurchasability = (schemaVersion: SaleorSchemaVersion | null) =>
  !!schemaVersion && (schemaVersion[0] > 3 || (schemaVersion[0] === 3 && schemaVersion[1] >= 23));

/**
 * For callers without a webhook `schemaVersion` (the sync worker): reads
 * `shop.version` once, then fetches purchasability only on 3.23+ instances.
 *
 * TODO: remove once requiredSaleorVersion is >=3.23 - see `createVariantsPurchasabilityFetcher`.
 */
export const createShopVersionGatedPurchasabilityFetcher = (
  apiClient: Pick<Client, "query">,
): FetchVariantsPurchasability => {
  const fetchPurchasability = createVariantsPurchasabilityFetcher(apiClient);
  let isSupported: Promise<boolean> | undefined;

  const resolveIsSupported = async () => {
    const response = await apiClient.query(ShopVersionDocument, {}).toPromise();

    throwOnQueryError(response, "shop version");

    return supportsVariantPurchasability(parseSchemaVersion(response.data?.shop.version));
  };

  return async (variantIds) => {
    isSupported ??= resolveIsSupported().catch((error) => {
      isSupported = undefined;
      throw error;
    });

    return (await isSupported) ? fetchPurchasability(variantIds) : {};
  };
};
