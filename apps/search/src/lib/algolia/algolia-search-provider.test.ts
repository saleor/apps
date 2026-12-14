import { beforeEach, describe, expect, it, vi } from "vitest";

import { AlgoliaInvalidAppIdError, AlgoliaUnavailableError } from "./algolia-errors";
import { AlgoliaSearchProvider } from "./algoliaSearchProvider";
import { type AlgoliaObject } from "./algoliaUtils";

const saveObjects = vi.fn().mockResolvedValue(undefined);
const waitForTask = vi.fn().mockResolvedValue(undefined);
const deleteObjects = vi.fn().mockResolvedValue(undefined);
const browsed: Record<string, Array<{ objectID: string; syncRunId?: number }>> = {};
const browseObjects = vi.fn();
const deleteBy = vi.fn().mockResolvedValue(undefined);
const setSettings = vi.fn().mockResolvedValue(undefined);

vi.mock("algoliasearch", () => ({
  default: () => ({
    initIndex: (indexName: string) => ({
      // Algolia's client returns a promise with `wait()` for the indexing task
      saveObjects: (...args: unknown[]) =>
        Object.assign(Promise.resolve(saveObjects(...args)), { wait: waitForTask }),
      deleteObjects: (ids: string[], options: unknown) => deleteObjects(ids, options, indexName),
      deleteBy: (...args: unknown[]) => deleteBy(indexName, ...args),
      setSettings: (settings: unknown) => ({ wait: () => setSettings(indexName, settings) }),
      browseObjects: async (options: { batch: (hits: unknown[]) => void }) => {
        browseObjects(indexName, options);
        if (!browsed[indexName]) {
          throw Object.assign(new Error("Index does not exist"), { name: "ApiError", status: 404 });
        }
        options.batch(browsed[indexName]);
      },
    }),
  }),
}));

vi.mock("../logger", () => ({
  createLogger: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }),
}));

const createProvider = () =>
  new AlgoliaSearchProvider({
    appId: "app-id",
    apiKey: "api-key",
    channels: [{ slug: "usd", currencyCode: "USD" }],
    pageEnabledKeys: [],
  });

describe("AlgoliaSearchProvider unreachable hosts", () => {
  const retryError = (...contents: string[]) => ({
    name: "RetryError",
    message: "Unreachable hosts - your application id may be incorrect.",
    transporterStackTrace: contents.map((content) => ({
      response: { status: 0, content, isTimedOut: false },
    })),
  });
  const save = () => createProvider().saveGroupedByIndex({ index: [{ objectID: "1" }] as never });

  beforeEach(() => {
    saveObjects.mockReset();
  });

  it("Reports an invalid Application ID only when no Algolia host resolves", async () => {
    saveObjects.mockRejectedValue(
      retryError("getaddrinfo ENOTFOUND app-id-dsn.algolia.net", "getaddrinfo ENOTFOUND app-id-1"),
    );

    await expect(save()).rejects.toThrowError(AlgoliaInvalidAppIdError);
  });

  it("Treats dropped connections, timeouts and 5xx as Algolia being unavailable", async () => {
    saveObjects.mockRejectedValue(
      retryError("getaddrinfo ENOTFOUND app-id-dsn.algolia.net", "socket hang up"),
    );
    await expect(save()).rejects.toThrowError(AlgoliaUnavailableError);

    saveObjects.mockRejectedValue({
      name: "RetryError",
      message: "Unreachable hosts",
      transporterStackTrace: [{ response: { status: 503, content: "", isTimedOut: false } }],
    });
    await expect(save()).rejects.toThrowError(AlgoliaUnavailableError);
  });
});

describe("AlgoliaSearchProvider bulk sync", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    saveObjects.mockResolvedValue(undefined);
  });

  const records = (...objectIDs: string[]) =>
    objectIDs.map((objectID) => ({ objectID })) as unknown as AlgoliaObject[];

  const createBulkProvider = (syncRunId?: number) =>
    new AlgoliaSearchProvider({
      appId: "app-id",
      apiKey: "api-key",
      indexNamePrefix: "shop",
      channels: [
        { slug: "usd", currencyCode: "USD" },
        { slug: "pln", currencyCode: "PLN" },
      ],
      pageEnabledKeys: [],
      syncRunId,
    });

  it("stamps every saved record with the run ID", async () => {
    await createBulkProvider(42).saveGroupedByIndex({
      "shop.usd.USD.products": records("a", "b"),
    });

    expect(saveObjects).toHaveBeenCalledWith(
      [
        { objectID: "a", syncRunId: 42 },
        { objectID: "b", syncRunId: 42 },
      ],
      expect.anything(),
    );
  });

  it("waits until Algolia applied each write, so the sweep sees the new records", async () => {
    await createBulkProvider(42).saveGroupedByIndex({ "shop.usd.USD.products": records("a") });

    expect(waitForTask).toHaveBeenCalledOnce();
  });

  it("doesn't wait for writes outside a bulk sync", async () => {
    await createBulkProvider().saveGroupedByIndex({ "shop.usd.USD.products": records("a") });

    expect(waitForTask).not.toHaveBeenCalled();
  });

  it("leaves records unstamped outside a bulk sync", async () => {
    await createBulkProvider().saveGroupedByIndex({ "shop.usd.USD.products": records("a") });

    expect(saveObjects).toHaveBeenCalledWith([{ objectID: "a" }], expect.anything());
  });

  it("sweeps records of other runs, and records without a run ID, from every channel's index", async () => {
    browsed["shop.usd.USD.products"] = [
      { objectID: "kept", syncRunId: 42 },
      { objectID: "older-run", syncRunId: 41 },
      { objectID: "from-import" },
    ];
    browsed["shop.pln.PLN.products"] = [{ objectID: "kept", syncRunId: 42 }];

    await createBulkProvider(42).deleteNotWrittenInRun("PRODUCT");

    expect(browseObjects.mock.calls.map(([indexName]) => indexName)).toStrictEqual([
      "shop.usd.USD.products",
      "shop.pln.PLN.products",
    ]);
    expect(deleteObjects).toHaveBeenCalledExactlyOnceWith(
      ["older-run", "from-import"],
      expect.anything(),
      "shop.usd.USD.products",
    );
  });

  it("treats a missing index as nothing to sweep", async () => {
    delete browsed["shop.categories"];

    await expect(createBulkProvider(42).deleteNotWrittenInRun("CATEGORY")).resolves.toBeUndefined();
    expect(deleteObjects).not.toHaveBeenCalled();
  });

  it("never empties an index, even when every record looks stale", async () => {
    browsed["shop.usd.USD.products"] = [
      { objectID: "a", syncRunId: 41 },
      { objectID: "b", syncRunId: 41 },
    ];
    browsed["shop.pln.PLN.products"] = [];

    await createBulkProvider(42).deleteNotWrittenInRun("PRODUCT");

    expect(deleteObjects).not.toHaveBeenCalled();
  });

  it("counts what it deletes, for the sync run log", async () => {
    const deletions = { records: 0, products: 0 };
    const provider = new AlgoliaSearchProvider({
      appId: "app-id",
      apiKey: "api-key",
      channels: [{ slug: "usd", currencyCode: "USD" }],
      pageEnabledKeys: [],
      deletions,
    });

    await provider.deleteGroupedByIndex({ "usd.USD.products": ["a", "b"], categories: ["c"] });
    await provider.deleteProduct({ id: "product-1" });

    expect(deletions).toStrictEqual({ records: 3, products: 1 });
  });
});

describe("AlgoliaSearchProvider language indexes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    saveObjects.mockResolvedValue(undefined);
  });

  const createLanguageProvider = (syncRunId?: number) =>
    new AlgoliaSearchProvider({
      appId: "app-id",
      apiKey: "api-key",
      indexNamePrefix: "shop",
      channels: [
        { slug: "belgium", currencyCode: "EUR" },
        { slug: "usa", currencyCode: "USD" },
      ],
      pageEnabledKeys: [],
      languages: { productLanguages: { belgium: ["FR", "NL"] }, contentLanguages: ["FR"] },
      syncRunId,
    });

  it("removes a deleted product from the default and language indexes of every channel", async () => {
    await createLanguageProvider().deleteProduct({ id: "p1" });

    expect(deleteBy.mock.calls.map(([indexName]) => indexName)).toStrictEqual([
      "shop.belgium.EUR.products",
      "shop.belgium.fr.EUR.products",
      "shop.belgium.nl.EUR.products",
      "shop.usa.USD.products",
    ]);
  });

  it("sweeps stale records from language indexes too", async () => {
    browsed["shop.belgium.fr.EUR.products"] = [
      { objectID: "kept", syncRunId: 42 },
      { objectID: "stale", syncRunId: 41 },
    ];

    await createLanguageProvider(42).deleteNotWrittenInRun("PRODUCT");

    expect(deleteObjects).toHaveBeenCalledWith(
      ["stale"],
      expect.anything(),
      "shop.belgium.fr.EUR.products",
    );
  });

  it("deletes categories and pages from every language index", async () => {
    const provider = createLanguageProvider();

    await provider.deleteCategories(["c1"]);
    await provider.deletePages(["pg1"]);

    expect(deleteObjects.mock.calls.map(([ids, , indexName]) => [indexName, ids])).toStrictEqual([
      ["shop.categories", ["c1"]],
      ["shop.categories.fr", ["c1"]],
      ["shop.pages", ["pg1"]],
      ["shop.pages.fr", ["pg1"]],
    ]);
  });

  it("gives a language index its default index's settings plus the language", async () => {
    await createLanguageProvider().updateIndicesSettings();

    const settingsOf = (indexName: string) =>
      setSettings.mock.calls.find(([name]) => name === indexName)?.[1];

    expect(settingsOf("shop.belgium.fr.EUR.products")).toStrictEqual({
      ...settingsOf("shop.belgium.EUR.products"),
      indexLanguages: ["fr"],
      queryLanguages: ["fr"],
    });
    expect(settingsOf("shop.categories.fr")).toStrictEqual({
      ...settingsOf("shop.categories"),
      indexLanguages: ["fr"],
      queryLanguages: ["fr"],
    });
    expect(settingsOf("shop.belgium.EUR.products")).not.toHaveProperty("indexLanguages");
    expect(setSettings).toHaveBeenCalledTimes(8);
  });

  it("leaves the default indexes alone when asked for language indexes only", async () => {
    await createLanguageProvider().updateIndicesSettings({ languageIndexesOnly: true });

    expect(setSettings.mock.calls.map(([indexName]) => indexName).sort()).toStrictEqual([
      "shop.belgium.fr.EUR.products",
      "shop.belgium.nl.EUR.products",
      "shop.categories.fr",
      "shop.pages.fr",
    ]);
  });
});
