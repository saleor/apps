import { describe, expect, it } from "vitest";

import {
  addedLanguages,
  AppConfig,
  bulkSyncsForAddedLanguages,
  savedSubset,
  toClientAppConfig,
} from "./configuration";

describe("language config", () => {
  const savedBeforeLanguages = JSON.stringify({
    appConfig: { appId: "APP", secretKey: "secret-key", indexNamePrefix: "shop" },
    fieldsMapping: { enabledAlgoliaFields: ["sku"] },
  });

  it("reads a config saved before language indexes as having no languages", () => {
    const config = AppConfig.parse(savedBeforeLanguages);

    expect(config.getLanguages()).toStrictEqual({ productLanguages: {}, contentLanguages: [] });
    expect(config.getConfig().fieldsMapping.enabledAlgoliaFields).toStrictEqual(["sku"]);
  });

  it("saves product languages per channel and content languages separately", () => {
    const config = AppConfig.parse(savedBeforeLanguages);

    config.setLanguages({ productLanguages: { belgium: ["FR", "NL"] }, contentLanguages: ["DE"] });

    expect(AppConfig.parse(config.serialize()).getLanguages()).toStrictEqual({
      productLanguages: { belgium: ["FR", "NL"] },
      contentLanguages: ["DE"],
    });
  });

  it("rejects something that isn't a language code", () => {
    expect(() =>
      AppConfig.parse(savedBeforeLanguages).setLanguages({
        productLanguages: {},
        contentLanguages: ["french" as "FR"],
      }),
    ).toThrow();
  });
});

describe("bulkSyncsForAddedLanguages", () => {
  const none = { productLanguages: {}, contentLanguages: [] };

  it("syncs products when a channel gets a language", () => {
    expect(
      bulkSyncsForAddedLanguages(none, {
        productLanguages: { belgium: ["FR"] },
        contentLanguages: [],
      }),
    ).toStrictEqual(["PRODUCT"]);
  });

  it("syncs categories and pages when the app-wide list gets a language", () => {
    expect(
      bulkSyncsForAddedLanguages(none, { productLanguages: {}, contentLanguages: ["FR"] }),
    ).toStrictEqual(["CATEGORY", "PAGE"]);
  });

  it("starts nothing when languages are only removed", () => {
    expect(
      bulkSyncsForAddedLanguages(
        { productLanguages: { belgium: ["FR", "NL"] }, contentLanguages: ["FR"] },
        { productLanguages: { belgium: ["NL"] }, contentLanguages: [] },
      ),
    ).toStrictEqual([]);
  });
});

describe("addedLanguages", () => {
  it("keeps only languages the save added, per channel and app-wide", () => {
    expect(
      addedLanguages(
        { productLanguages: { be: ["FR"], pl: ["PL"] }, contentLanguages: ["DE"] },
        { productLanguages: { be: ["FR", "NL"], pl: [] }, contentLanguages: ["DE", "PL"] },
      ),
    ).toStrictEqual({ productLanguages: { be: ["NL"] }, contentLanguages: ["PL"] });
  });
});

describe("savedSubset", () => {
  it("drops requested languages the config doesn't hold", () => {
    expect(
      savedSubset(
        { productLanguages: { be: ["NL", "DE"], other: ["FR"] }, contentLanguages: ["PL", "IT"] },
        { productLanguages: { be: ["FR", "NL"] }, contentLanguages: ["PL"] },
      ),
    ).toStrictEqual({ productLanguages: { be: ["NL"] }, contentLanguages: ["PL"] });
  });
});

describe("toClientAppConfig", () => {
  it("Never hands the Algolia key to the browser, only its last characters", () => {
    const client = toClientAppConfig({
      appConfig: {
        appId: "APP",
        secretKey: "super-secret-admin-key-9f2c",
        indexNamePrefix: "prod",
      },
      fieldsMapping: { enabledAlgoliaFields: [] },
    });

    expect(client.appConfig).toStrictEqual({
      appId: "APP",
      indexNamePrefix: "prod",
      secretKeyEnding: "9f2c",
    });
    expect(JSON.stringify(client)).not.toContain("super-secret");
  });
});
