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
