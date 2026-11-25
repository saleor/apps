import { z } from "zod";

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

const AppConfigRootSchema = z.object({
  appConfig: AppConfigurationSchema.nullable(),
  fieldsMapping: FieldsConfigSchema,
  pageFieldsMapping: z
    .object({
      enabledAlgoliaFields: z.array(z.string()),
    })
    .optional(),
  pageTypesFilter: PageTypesFilterSchema.optional(),
});

export type AppConfigurationFields = z.infer<typeof AppConfigurationSchema>;
type AppConfigRootSchemaFields = z.infer<typeof AppConfigRootSchema>;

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

  getConfig() {
    return this.rootData;
  }
}
