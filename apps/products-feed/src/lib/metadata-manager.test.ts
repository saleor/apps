import { CombinedError } from "urql";
import { describe, expect, it, vi } from "vitest";

import { fetchAllMetadata, SaleorInstanceNotFoundError } from "./metadata-manager";

const clientReturning = (error: CombinedError) =>
  ({
    query: vi.fn(() => ({ toPromise: () => Promise.resolve({ error, data: undefined }) })),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  }) as any;

const networkError = (status: number, statusText: string) =>
  new CombinedError({
    networkError: new Error(statusText),
    response: { status, statusText },
  });

describe("fetchAllMetadata", () => {
  it("Throws SaleorInstanceNotFoundError when Saleor API responds 404", async () => {
    await expect(fetchAllMetadata(clientReturning(networkError(404, "Not Found")))).rejects.toThrow(
      SaleorInstanceNotFoundError,
    );
  });

  it("Returns empty metadata for other network errors", async () => {
    await expect(
      fetchAllMetadata(clientReturning(networkError(503, "Service Unavailable"))),
    ).resolves.toStrictEqual([]);
  });
});
