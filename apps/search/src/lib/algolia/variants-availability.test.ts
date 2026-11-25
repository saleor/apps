import { type Client } from "urql";
import { describe, expect, it, type Mock, vi } from "vitest";

import {
  createShopVersionGatedPurchasabilityFetcher,
  createVariantsPurchasabilityFetcher,
  SaleorGraphQLError,
  SaleorQueryError,
  SaleorRateLimitError,
  throwOnQueryError,
} from "./variants-availability";

vi.mock("../logger", () => ({
  createLogger: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }),
}));

const createApiClient = (
  respond: (variables: { channel: string; ids: string[] }) => {
    data?: unknown;
    error?: { message: string; response?: { status: number } };
  },
) =>
  ({
    query: vi.fn((_document: unknown, variables: { channel: string; ids: string[] }) => ({
      toPromise: async () => respond(variables),
    })),
  }) as unknown as Pick<Client, "query"> & { query: Mock };

const variantsResponse = (nodes: Array<{ id: string; quantityAvailable: number | null }>) => ({
  data: { productVariants: { edges: nodes.map((node) => ({ node })) } },
});

describe("createVariantsPurchasabilityFetcher", () => {
  it("Maps variant listing isAvailableForPurchase per channel and variant", async () => {
    const apiClient = createApiClient(() => ({
      data: {
        productVariants: {
          edges: [
            {
              node: {
                id: "variant-1",
                channelListings: [
                  { channel: { slug: "usd" }, isAvailableForPurchase: true },
                  { channel: { slug: "eur" }, isAvailableForPurchase: false },
                ],
              },
            },
          ],
        },
      },
    }));

    const result = await createVariantsPurchasabilityFetcher(apiClient)(["variant-1", "variant-1"]);

    expect(result).toStrictEqual({ usd: { "variant-1": true }, eur: { "variant-1": false } });
    expect(apiClient.query).toHaveBeenCalledTimes(1);
  });

  it("Throws instead of indexing a wrong value when Saleor returns an error", async () => {
    const fetch = createVariantsPurchasabilityFetcher(
      createApiClient(() => ({ error: { message: "boom" } })),
    );

    await expect(fetch(["variant-1"])).rejects.toThrowError(/boom/);
  });
});

describe("throwOnQueryError", () => {
  const throwing = (error: Parameters<typeof throwOnQueryError>[0]["error"]) => () =>
    throwOnQueryError({ error }, "products");

  it("Classifies a rejected query as SaleorGraphQLError, which retrying doesn't fix", () => {
    expect(
      throwing({ message: "query cost exceeded", graphQLErrors: [{}], response: { status: 400 } }),
    ).toThrowError(SaleorGraphQLError);
    expect(throwing({ message: "resolver failed", graphQLErrors: [{}] })).toThrowError(
      SaleorGraphQLError,
    );
  });

  it("Classifies network failures and 5xx as SaleorQueryError, which a retry can fix", () => {
    expect(throwing({ message: "fetch failed", networkError: new Error("x") })).toThrowError(
      SaleorQueryError,
    );
    expect(
      throwing({ message: "bad gateway", graphQLErrors: [{}], response: { status: 502 } }),
    ).toThrowError(SaleorQueryError);
  });

  it("Classifies 429 as SaleorRateLimitError", () => {
    expect(throwing({ message: "slow down", response: { status: 429 } })).toThrowError(
      SaleorRateLimitError,
    );
  });

  it("Doesn't throw without an error", () => {
    expect(throwing(undefined)).not.toThrow();
  });
});

describe("createShopVersionGatedPurchasabilityFetcher", () => {
  const purchasabilityResponse = {
    data: {
      productVariants: {
        edges: [
          {
            node: {
              id: "variant-1",
              channelListings: [{ channel: { slug: "usd" }, isAvailableForPurchase: false }],
            },
          },
        ],
      },
    },
  };

  const createClient = (version: string) => {
    const query = vi.fn((document: { definitions: Array<{ name?: { value: string } }> }) => ({
      toPromise: async () =>
        document.definitions[0].name?.value === "ShopVersion"
          ? { data: { shop: { version } } }
          : purchasabilityResponse,
    }));

    return { query } as unknown as Pick<Client, "query"> & { query: Mock };
  };

  it("Fetches purchasability on Saleor 3.23+ and reads the version only once", async () => {
    const apiClient = createClient("3.23.1");
    const fetch = createShopVersionGatedPurchasabilityFetcher(apiClient);

    expect(await fetch(["variant-1"])).toStrictEqual({ usd: { "variant-1": false } });
    await fetch(["variant-1"]);

    // 1 shop version query + 2 purchasability queries
    expect(apiClient.query).toHaveBeenCalledTimes(3);
  });

  it("Skips the query on Saleor 3.22, where the field does not exist", async () => {
    const apiClient = createClient("3.22.5");
    const fetch = createShopVersionGatedPurchasabilityFetcher(apiClient);

    expect(await fetch(["variant-1"])).toStrictEqual({});
    expect(apiClient.query).toHaveBeenCalledTimes(1);
  });

  it("Throws and retries the version on next call when the shop version query fails", async () => {
    const query = vi
      .fn()
      .mockReturnValueOnce({ toPromise: async () => ({ error: { message: "boom" } }) })
      .mockReturnValue({ toPromise: async () => ({ data: { shop: { version: "3.22.0" } } }) });
    const fetch = createShopVersionGatedPurchasabilityFetcher({ query } as never);

    await expect(fetch(["variant-1"])).rejects.toThrowError(/boom/);
    expect(await fetch(["variant-1"])).toStrictEqual({});
  });
});
