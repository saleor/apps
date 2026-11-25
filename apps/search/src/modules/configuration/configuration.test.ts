import { describe, expect, it } from "vitest";

import { toClientAppConfig } from "./configuration";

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
