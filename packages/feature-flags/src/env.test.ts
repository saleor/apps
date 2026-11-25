import { describe, expect, it } from "vitest";
import { z } from "zod";

import { featureFlagsEnv } from "./env";

const parseEnv = (values: Record<string, string | undefined>) =>
  z.object(featureFlagsEnv(["NEW_CHECKOUT"]).serverSchema).parse(values);

describe("featureFlagsEnv", () => {
  it("names one env var per flag key", () => {
    expect(
      Object.keys(featureFlagsEnv(["NEW_CHECKOUT", "SPLIT_REFUNDS"]).serverSchema),
    ).toStrictEqual(["FEATURE_NEW_CHECKOUT_ENABLED_FOR", "FEATURE_SPLIT_REFUNDS_ENABLED_FOR"]);
  });

  it("rejects a value that isn't a valid regex", () => {
    expect(() => parseEnv({ FEATURE_NEW_CHECKOUT_ENABLED_FOR: "https://(client-a" })).toThrow(
      /Not a valid regex/,
    );
  });

  it("rejects a key that isn't SCREAMING_SNAKE_CASE", () => {
    expect(() => featureFlagsEnv(["new-checkout"])).toThrow(/must be SCREAMING_SNAKE_CASE/);
  });
});
