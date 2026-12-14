import { z } from "zod";

import { type LanguageCodeEnum } from "../../../generated/graphql";
import { AlgoliaPageFieldsKeys, AlgoliaRootFieldsKeys } from "../../lib/algolia-fields";

const AppConfigurationSchema = z.object({
  appId: z.string().min(3),
  indexNamePrefix: z.string().optional(),
  secretKey: z.string().min(3),
});

/** A connection save from the UI: without a key, the saved key stays. */
export const ConnectionInputSchema = AppConfigurationSchema.extend({
  secretKey: z.string().min(3).optional(),
});

export const FieldsConfigSchema = z.object({
  enabledAlgoliaFields: z.array(z.string()),
});

export const PageTypesFilterSchema = z.object({
  pageTypeIds: z.array(z.string()),
});

const LanguageCodeSchema = z.custom<LanguageCodeEnum>(
  (value) => typeof value === "string" && /^[A-Z]{2,3}(_[A-Z0-9]+)*$/.test(value),
  "Not a Saleor language code",
);

/** Languages that get their own Algolia indexes, next to the default ones. */
export const LanguagesConfigSchema = z.object({
  /** Product indexes, per channel slug. */
  productLanguages: z.record(z.string(), z.array(LanguageCodeSchema)),
  /** Category and page indexes, which aren't per channel. */
  contentLanguages: z.array(LanguageCodeSchema),
});

export type LanguagesConfig = z.infer<typeof LanguagesConfigSchema>;

/** The languages `after` has that `before` hasn't: the indexes a save adds. */
export const addedLanguages = (
  before: LanguagesConfig,
  after: LanguagesConfig,
): LanguagesConfig => ({
  productLanguages: Object.fromEntries(
    Object.entries(after.productLanguages)
      .map(([channel, languages]) => [
        channel,
        languages.filter(
          (language) => !(before.productLanguages[channel] ?? []).includes(language),
        ),
      ])
      .filter(([, languages]) => languages.length > 0),
  ),
  contentLanguages: after.contentLanguages.filter(
    (language) => !before.contentLanguages.includes(language),
  ),
});

/** The part of `requested` that `saved` holds too. */
export const savedSubset = (requested: LanguagesConfig, saved: LanguagesConfig): LanguagesConfig =>
  addedLanguages(addedLanguages(saved, requested), requested);

/** Bulk syncs that fill the indexes of languages a save adds. Removing a language starts none. */
export const bulkSyncsForAddedLanguages = (
  before: LanguagesConfig,
  after: LanguagesConfig,
): Array<"PRODUCT" | "CATEGORY" | "PAGE"> => {
  const added = addedLanguages(before, after);

  return [
    ...(Object.keys(added.productLanguages).length > 0 ? (["PRODUCT"] as const) : []),
    ...(added.contentLanguages.length > 0 ? (["CATEGORY", "PAGE"] as const) : []),
  ];
};

const AppConfigRootSchema = z.object({
  appConfig: AppConfigurationSchema.nullable(),
  fieldsMapping: FieldsConfigSchema,
  pageFieldsMapping: z
    .object({
      enabledAlgoliaFields: z.array(z.string()),
    })
    .optional(),
  pageTypesFilter: PageTypesFilterSchema.optional(),
  // Optional: configs saved before language indexes have neither
  ...LanguagesConfigSchema.partial().shape,
});

export type AppConfigurationFields = z.infer<typeof AppConfigurationSchema>;
type AppConfigRootSchemaFields = z.infer<typeof AppConfigRootSchema>;

/** A config saved before language indexes has no languages. */
export const languagesOf = (config: Partial<LanguagesConfig>): LanguagesConfig => ({
  productLanguages: config.productLanguages ?? {},
  contentLanguages: config.contentLanguages ?? [],
});

/** What the browser gets: the Algolia key never leaves the server, only its last characters. */
export type ClientAppConfig = Omit<AppConfigRootSchemaFields, "appConfig"> & {
  appConfig: { appId: string; indexNamePrefix?: string; secretKeyEnding: string } | null;
};

export const toClientAppConfig = ({
  appConfig,
  ...rest
}: AppConfigRootSchemaFields): ClientAppConfig => ({
  ...rest,
  appConfig: appConfig && {
    appId: appConfig.appId,
    indexNamePrefix: appConfig.indexNamePrefix,
    secretKeyEnding: appConfig.secretKey.slice(-4),
  },
});

export class AppConfig {
  private rootData: AppConfigRootSchemaFields = {
    appConfig: null,
    fieldsMapping: {
      enabledAlgoliaFields: [...AlgoliaRootFieldsKeys],
    },
    pageFieldsMapping: {
      enabledAlgoliaFields: [...AlgoliaPageFieldsKeys],
    },
  };

  constructor(initialData?: AppConfigRootSchemaFields) {
    if (initialData) {
      this.rootData = AppConfigRootSchema.parse(initialData);
    }
  }

  static parse(serializedSchema: string) {
    return new AppConfig(JSON.parse(serializedSchema));
  }

  serialize() {
    return JSON.stringify(this.rootData);
  }

  setAlgoliaSettings(settings: AppConfigurationFields) {
    this.rootData.appConfig = AppConfigurationSchema.parse(settings);

    return this;
  }

  setFieldsMapping(fieldsMapping: string[]) {
    this.rootData.fieldsMapping = {
      enabledAlgoliaFields: z.array(z.string()).parse(fieldsMapping),
    };

    return this;
  }

  setPageFieldsMapping(fieldsMapping: string[]) {
    this.rootData.pageFieldsMapping = {
      enabledAlgoliaFields: z.array(z.string()).parse(fieldsMapping),
    };

    return this;
  }

  getPageFieldsMapping() {
    return (
      this.rootData.pageFieldsMapping ?? {
        enabledAlgoliaFields: [...AlgoliaPageFieldsKeys],
      }
    );
  }

  setPageTypesFilter(pageTypeIds: string[]) {
    this.rootData.pageTypesFilter = {
      pageTypeIds: z.array(z.string()).parse(pageTypeIds),
    };

    return this;
  }

  getPageTypesFilter() {
    return this.rootData.pageTypesFilter ?? { pageTypeIds: [] };
  }

  setLanguages(languages: LanguagesConfig) {
    Object.assign(this.rootData, LanguagesConfigSchema.parse(languages));

    return this;
  }

  getLanguages(): LanguagesConfig {
    return languagesOf(this.rootData);
  }

  getConfig() {
    return this.rootData;
  }
}
