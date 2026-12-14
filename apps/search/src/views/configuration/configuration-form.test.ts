import { describe, expect, it } from "vitest";

import { AlgoliaRootFieldsKeys } from "../../lib/algolia-fields";
import { changedGroups, syncsAfterSave, toFormValues } from "./configuration-form";

const saved = toFormValues({
  appConfig: { appId: "APP", secretKeyEnding: "1234", indexNamePrefix: "prod" },
  fieldsMapping: { enabledAlgoliaFields: [...AlgoliaRootFieldsKeys] },
  pageTypesFilter: { pageTypeIds: ["a", "b"] },
});

describe("changedGroups", () => {
  it("Ignores the order of selected page types", () => {
    expect(changedGroups(saved, { ...saved, pageTypeIds: ["b", "a"] })).toStrictEqual([]);
  });

  it("Starts with no languages for a config saved before language indexes", () => {
    expect(saved.languages).toStrictEqual({ productLanguages: {}, contentLanguages: [] });
  });

  it("Names languages as changed when a channel gets one, saved apart from other groups", () => {
    expect(
      changedGroups(saved, {
        ...saved,
        languages: { productLanguages: { belgium: ["FR"] }, contentLanguages: [] },
      }),
    ).toStrictEqual(["languages"]);
  });

  it("Ignores language order and channels whose languages were all removed", () => {
    const withLanguages = {
      ...saved,
      languages: {
        productLanguages: { belgium: ["FR" as const, "NL" as const] },
        contentLanguages: [],
      },
    };

    expect(
      changedGroups(withLanguages, {
        ...withLanguages,
        languages: { productLanguages: { belgium: ["NL", "FR"], usa: [] }, contentLanguages: [] },
      }),
    ).toStrictEqual([]);
  });

  it("Names each group that differs from the saved config", () => {
    expect(
      changedGroups(saved, {
        ...saved,
        connection: { ...saved.connection, secretKey: "rotated" },
        productFields: { ...saved.productFields, media: false },
      }),
    ).toStrictEqual(["connection", "productFields"]);
  });
});

describe("syncsAfterSave", () => {
  it("Suggests a product sync after product fields change", () => {
    expect(
      syncsAfterSave(saved, { ...saved, productFields: { ...saved.productFields, media: false } }),
    ).toStrictEqual(["PRODUCT"]);
  });

  it("Suggests every sync after the indexes move to another prefix", () => {
    expect(
      syncsAfterSave(saved, { ...saved, connection: { ...saved.connection, indexNamePrefix: "" } }),
    ).toStrictEqual(["PRODUCT", "CATEGORY", "PAGE"]);
  });

  it("Suggests nothing for a rotated key: the records stay the same", () => {
    expect(
      syncsAfterSave(saved, { ...saved, connection: { ...saved.connection, secretKey: "new" } }),
    ).toStrictEqual([]);
  });

  it("Suggests nothing on first connection: the setup checklist asks for the first sync", () => {
    const empty = toFormValues({ appConfig: null, fieldsMapping: { enabledAlgoliaFields: [] } });

    expect(
      syncsAfterSave(empty, {
        ...empty,
        connection: { appId: "A", secretKey: "k", indexNamePrefix: "" },
      }),
    ).toStrictEqual([]);
  });

  it("Skips the page sync when no page type is selected", () => {
    expect(
      syncsAfterSave(saved, {
        ...saved,
        pageTypeIds: [],
        connection: { ...saved.connection, appId: "OTHER" },
      }),
    ).toStrictEqual(["PRODUCT", "CATEGORY"]);
  });
});
