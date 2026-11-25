import { err, ok } from "neverthrow";
import { describe, expect, it, vi } from "vitest";

import { fetchAllPages } from "./fetch-all-pages";

const page = (ids: string[], endCursor: string | null, hasNextPage = endCursor !== null) => ({
  edges: ids.map((id) => ({ node: { id } })),
  pageInfo: { hasNextPage, endCursor },
});

describe("fetchAllPages", () => {
  it("Follows the cursor until the last page and returns every node in order", async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(ok(page(["a", "b"], "c1")))
      .mockResolvedValueOnce(ok(page(["c"], null)));

    const result = await fetchAllPages({ fetchPage });

    expect(result._unsafeUnwrap()).toStrictEqual([{ id: "a" }, { id: "b" }, { id: "c" }]);
    expect(fetchPage.mock.calls).toStrictEqual([[null], ["c1"]]);
  });

  it("Starts after the given cursor", async () => {
    const fetchPage = vi.fn().mockResolvedValue(ok(page(["x"], null)));

    await fetchAllPages({ fetchPage, after: "start" });

    expect(fetchPage).toHaveBeenCalledWith("start");
  });

  it("Stops on a page that claims more but has no cursor", async () => {
    const fetchPage = vi.fn().mockResolvedValue(ok(page(["a"], null, true)));

    expect((await fetchAllPages({ fetchPage }))._unsafeUnwrap()).toStrictEqual([{ id: "a" }]);
    expect(fetchPage).toHaveBeenCalledOnce();
  });

  it("Returns the first error and fetches nothing after it", async () => {
    const fetchPage = vi
      .fn()
      .mockResolvedValueOnce(ok(page(["a"], "c1")))
      .mockResolvedValueOnce(err("boom"));

    expect((await fetchAllPages({ fetchPage }))._unsafeUnwrapErr()).toBe("boom");
    expect(fetchPage).toHaveBeenCalledTimes(2);
  });

  it("Treats a missing connection as an empty last page", async () => {
    const fetchPage = vi.fn().mockResolvedValue(ok(null));

    expect((await fetchAllPages({ fetchPage }))._unsafeUnwrap()).toStrictEqual([]);
  });
});
