import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";

import { createFeatureFlags } from "./create-feature-flags";
import { featureFlagsEnv } from "./env";

const CLIENT_A = "https://client-a.eu.saleor.cloud/graphql/";
const CLIENT_AB = "https://client-ab.eu.saleor.cloud/graphql/";
const CLIENT_B = "https://client-b.eu.saleor.cloud/graphql/";
const STAGING_STORE = "https://anything.staging.saleor.cloud/graphql/";

const parseEnv = (values: Record<string, string | undefined>) =>
  z.object(featureFlagsEnv(["NEW_CHECKOUT", "SPLIT_REFUNDS"]).serverSchema).parse(values);

const newCheckoutEnabledFor = (enabledFor: string | undefined) =>
  createFeatureFlags(parseEnv({ FEATURE_NEW_CHECKOUT_ENABLED_FOR: enabledFor }), {
    NEW_CHECKOUT: { description: "New checkout flow" },
    SPLIT_REFUNDS: { description: "Refunds split across payments" },
  });

const isNewCheckoutOn = (enabledFor: string | undefined, saleorApiUrl: string) =>
  newCheckoutEnabledFor(enabledFor).isEnabled("NEW_CHECKOUT", { saleorApiUrl });

describe("isEnabled", () => {
  it("is on for an installation whose Saleor API URL matches", async () => {
    expectTypeOf(newCheckoutEnabledFor(".*").isEnabled)
      .parameter(0)
      .toEqualTypeOf<"NEW_CHECKOUT" | "SPLIT_REFUNDS">();

    const pattern = "https://client-a\\.eu\\.saleor\\.cloud/graphql/";

    await expect(isNewCheckoutOn(pattern, CLIENT_A)).resolves.toBe(true);
    await expect(isNewCheckoutOn(pattern, CLIENT_B)).resolves.toBe(false);
  });

  it("matches the whole URL, not a part of it", async () => {
    await expect(isNewCheckoutOn("https://client-a", CLIENT_A)).resolves.toBe(false);
    await expect(
      isNewCheckoutOn("https://client-a\\.eu\\.saleor\\.cloud/graphql/", CLIENT_AB),
    ).resolves.toBe(false);
  });

  it("supports several clients and wildcards in one pattern", async () => {
    const pattern =
      "https://(client-a|client-b)\\.eu\\.saleor\\.cloud/graphql/|https://.+\\.staging\\.saleor\\.cloud/graphql/";

    await expect(isNewCheckoutOn(pattern, CLIENT_A)).resolves.toBe(true);
    await expect(isNewCheckoutOn(pattern, CLIENT_B)).resolves.toBe(true);
    await expect(isNewCheckoutOn(pattern, STAGING_STORE)).resolves.toBe(true);
    await expect(isNewCheckoutOn(pattern, CLIENT_AB)).resolves.toBe(false);
  });

  it("is on for everyone with .*", async () => {
    await expect(isNewCheckoutOn(".*", CLIENT_B)).resolves.toBe(true);
  });

  it.each([undefined, "", "  "])("is off for everyone when the env var is %j", async (value) => {
    await expect(isNewCheckoutOn(value, CLIENT_A)).resolves.toBe(false);
  });
});

describe("resolveAll", () => {
  const featureFlags = createFeatureFlags(
    parseEnv({
      FEATURE_NEW_CHECKOUT_ENABLED_FOR: "https://client-a\\.eu\\.saleor\\.cloud/graphql/",
      FEATURE_SPLIT_REFUNDS_ENABLED_FOR: ".*",
    }),
    {
      NEW_CHECKOUT: { description: "New checkout flow" },
      SPLIT_REFUNDS: { description: "Refunds split across payments" },
    },
  );

  it("decides every flag for one installation", async () => {
    await expect(featureFlags.resolveAll({ saleorApiUrl: CLIENT_A })).resolves.toStrictEqual({
      NEW_CHECKOUT: true,
      SPLIT_REFUNDS: true,
    });
    await expect(featureFlags.resolveAll({ saleorApiUrl: CLIENT_B })).resolves.toStrictEqual({
      NEW_CHECKOUT: false,
      SPLIT_REFUNDS: true,
    });
  });

  it("returns an empty object when the app has no flags", async () => {
    await expect(
      createFeatureFlags({}, {}).resolveAll({ saleorApiUrl: CLIENT_A }),
    ).resolves.toStrictEqual({});
  });
});

describe("createFeatureFlags", () => {
  it("requires exactly the flags whose env vars featureFlagsEnv() declared", async () => {
    const appEnv = {
      ...parseEnv({ FEATURE_SPLIT_REFUNDS_ENABLED_FOR: ".*" }),
      APP_LOG_LEVEL: "info",
    };

    const misspelled = createFeatureFlags(appEnv, {
      SPLIT_REFUNDS: { description: "Refunds split across payments" },
      // @ts-expect-error NEW_CHEKOUT has no FEATURE_NEW_CHEKOUT_ENABLED_FOR in env
      NEW_CHEKOUT: { description: "New checkout flow" },
    });

    // @ts-expect-error NEW_CHECKOUT is declared in env but missing from the flags
    createFeatureFlags(appEnv, { SPLIT_REFUNDS: { description: "Refunds split across payments" } });

    await expect(misspelled.resolveAll({ saleorApiUrl: CLIENT_A })).resolves.toStrictEqual({
      SPLIT_REFUNDS: true,
      NEW_CHEKOUT: false,
    });
  });
});
