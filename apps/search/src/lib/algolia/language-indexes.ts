import { type LanguageCodeEnum } from "../../../generated/graphql";

/** One Algolia index the app writes: the default one (`languageCode: null`) or a language one. */
export type IndexTarget = { indexName: string; languageCode: LanguageCodeEnum | null };

/** `EN_US` → `en_us`, the language part of an index name. */
export const languageIndexSegment = (languageCode: LanguageCodeEnum) => languageCode.toLowerCase();

/**
 * Languages Algolia applies language-specific processing to (`indexLanguages`, `queryLanguages`),
 * by ISO 639-1 code. From Algolia's "Supported languages" guide.
 */
const ALGOLIA_LANGUAGES = new Set(
  (
    "af ar az bg bn ca cs cy da de el en eo es et eu fa fi fo fr ga gl he hi hu hy id is it ja ka " +
    "kk ko ku ky lt lv mi mn mr ms mt nb nl no ns pl ps pt qu ro ru sk sq sv sw ta te th tl tn tr " +
    "tt uk ur uz zh"
  ).split(" "),
);

/** Saleor's `PT_BR` → Algolia's `pt`; undefined when Algolia doesn't support the language. */
export const algoliaLanguageOf = (languageCode: LanguageCodeEnum): string | undefined => {
  const base = languageCode.split("_")[0].toLowerCase();

  return ALGOLIA_LANGUAGES.has(base) ? base : undefined;
};

/** Settings a language index gets on top of its default index's settings. */
export const languageSettingsOf = (languageCode: LanguageCodeEnum | null) => {
  const language = languageCode && algoliaLanguageOf(languageCode);

  return language ? { indexLanguages: [language], queryLanguages: [language] } : {};
};

/** The default index first, then one per language. */
export const toIndexTargets = (
  languages: LanguageCodeEnum[],
  indexNameOf: (languageCode: LanguageCodeEnum | null) => string,
): IndexTarget[] =>
  [null, ...languages].map((languageCode) => ({
    indexName: indexNameOf(languageCode),
    languageCode,
  }));
