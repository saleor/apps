import { describe, expect, it } from "vitest";

import { channelListingToAlgoliaIndexId } from "./algoliaUtils";
import { categoryToAlgoliaIndexId } from "./categoryAlgoliaUtils";
import { languageSettingsOf } from "./language-indexes";
import { pageToAlgoliaIndexId } from "./pageAlgoliaUtils";

const belgium = { channel: { slug: "belgium", currencyCode: "EUR" } };

describe("language index names", () => {
  it("puts the language between channel and currency of a product index", () => {
    expect(channelListingToAlgoliaIndexId(belgium, "shop", "FR")).toBe(
      "shop.belgium.fr.EUR.products",
    );
  });

  it("keeps the default product index name without a language", () => {
    expect(channelListingToAlgoliaIndexId(belgium, "shop")).toBe("shop.belgium.EUR.products");
  });

  it("lowercases the whole Saleor code, region included", () => {
    expect(channelListingToAlgoliaIndexId(belgium, "shop", "EN_US")).toBe(
      "shop.belgium.en_us.EUR.products",
    );
  });

  it("starts with the channel when the prefix is empty", () => {
    expect(channelListingToAlgoliaIndexId(belgium, "", "FR")).toBe("belgium.fr.EUR.products");
  });

  it("appends the language to category and page indexes", () => {
    expect(categoryToAlgoliaIndexId("shop", "FR")).toBe("shop.categories.fr");
    expect(pageToAlgoliaIndexId("shop", "FR")).toBe("shop.pages.fr");
    expect(categoryToAlgoliaIndexId("shop")).toBe("shop.categories");
    expect(pageToAlgoliaIndexId(undefined, "FR")).toBe("pages.fr");
  });
});

describe("languageSettingsOf", () => {
  it("sets Algolia's language to the base code of a regional Saleor language", () => {
    expect(languageSettingsOf("EN_US")).toStrictEqual({
      indexLanguages: ["en"],
      queryLanguages: ["en"],
    });
  });

  it("adds no language settings for a language Algolia doesn't support", () => {
    expect(languageSettingsOf("ZU")).toStrictEqual({});
  });

  it("adds no language settings to a default index", () => {
    expect(languageSettingsOf(null)).toStrictEqual({});
  });
});
