import { afterEach, describe, expect, it, vi } from "vitest";

import { ExistingImportChannelDocument } from "../generated/graphql";
import {
  createSaleorImportClient,
  ImportAbortedError,
  SaleorAuthError,
  SaleorRequestError,
} from "./saleor-client";

const saleorApiUrl = "https://saleor.example/graphql/";
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("createSaleorImportClient", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends operations as POST with the current async auth token", async () => {
    const fetchMock = vi.fn(
      async (_input: Parameters<typeof globalThis.fetch>[0], _init?: RequestInit) =>
        json({ data: { channels: [] } }),
    );
    let token = "first-token";
    const client = createSaleorImportClient({
      saleorApiUrl,
      auth: async () => token,
      fetch: fetchMock,
      userAgent: "migrate-to-saleor-test/1.0",
    });

    await client.query(ExistingImportChannelDocument, {});
    token = "renewed-token";
    const result = await client.query(ExistingImportChannelDocument, {});

    expect(result._unsafeUnwrap()).toStrictEqual({ channels: [] });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const [url, init] = fetchMock.mock.calls[1];

    expect(url).toBe(saleorApiUrl);
    expect(init?.method).toBe("POST");
    expect(new Headers(init?.headers).get("authorization-bearer")).toBe("renewed-token");
    expect(new Headers(init?.headers).get("user-agent")).toBe("migrate-to-saleor-test/1.0");
  });

  it("stops before sending a request when auth returns undefined", async () => {
    const fetchMock = vi.fn();
    const client = createSaleorImportClient({
      saleorApiUrl,
      auth: () => undefined,
      fetch: fetchMock,
    });

    const error = (await client.query(ExistingImportChannelDocument, {}))._unsafeUnwrapErr();

    expect(error).toBeInstanceOf(SaleorAuthError);
    expect(error._tag).toBe("SaleorAuthError");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns GraphQL errors as a request error", async () => {
    const fetchMock = vi.fn(async () =>
      json({ data: null, errors: [{ message: "Permission denied" }] }),
    );
    const client = createSaleorImportClient({
      saleorApiUrl,
      auth: () => "token",
      fetch: fetchMock,
    });

    const error = (await client.query(ExistingImportChannelDocument, {}))._unsafeUnwrapErr();

    expect(error).toBeInstanceOf(SaleorRequestError);
    expect(error._tag).toBe("SaleorRequestError");
    expect(error.message).toBe("Permission denied");
  });

  it("returns ImportAbortedError when signal is already aborted", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn();

    controller.abort();

    const client = createSaleorImportClient({
      saleorApiUrl,
      auth: () => "token",
      fetch: fetchMock,
      signal: controller.signal,
    });

    const error = (await client.query(ExistingImportChannelDocument, {}))._unsafeUnwrapErr();

    expect(error).toBeInstanceOf(ImportAbortedError);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
