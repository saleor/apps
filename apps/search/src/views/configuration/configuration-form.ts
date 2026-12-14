import {
  type AlgoliaPageFields,
  AlgoliaPageFieldsKeys,
  type AlgoliaRootFields,
  AlgoliaRootFieldsKeys,
} from "../../lib/algolia-fields";
import {
  type ClientAppConfig,
  type LanguagesConfig,
  languagesOf,
} from "../../modules/configuration/configuration";
// `import type`: the repository is server-only and must not reach the browser bundle
import type { BulkSyncType } from "../../modules/sync-queue/sync-queue-repository";

/** One form for the whole page; each group is saved by its own mutation. */
export type ConfigurationFormValues = {
  /** `secretKey` stays empty unless the merchant types a new key: the saved one isn't sent here. */
  connection: { appId: string; secretKey: string; indexNamePrefix: string };
  productFields: Record<AlgoliaRootFields, boolean>;
  pageTypeIds: string[];
  pageFields: Record<AlgoliaPageFields, boolean>;
  languages: LanguagesConfig;
};

export type FormGroup = keyof ConfigurationFormValues;

export const FORM_GROUP_LABELS: Record<FormGroup, string> = {
  connection: "Algolia connection",
  productFields: "Product records",
  pageTypeIds: "Page types",
  pageFields: "Page fields",
  languages: "Languages",
};

const toToggles = <K extends string>(keys: readonly K[], enabled: string[]) =>
  Object.fromEntries(keys.map((key) => [key, enabled.includes(key)])) as Record<K, boolean>;

export const enabledKeys = (toggles: Record<string, boolean>) =>
  Object.entries(toggles)
    .filter(([, enabled]) => enabled)
    .map(([key]) => key);

export const toFormValues = (config: ClientAppConfig): ConfigurationFormValues => ({
  connection: {
    appId: config.appConfig?.appId ?? "",
    secretKey: "",
    indexNamePrefix: config.appConfig?.indexNamePrefix ?? "",
  },
  productFields: toToggles(AlgoliaRootFieldsKeys, config.fieldsMapping.enabledAlgoliaFields),
  pageTypeIds: config.pageTypesFilter?.pageTypeIds ?? [],
  pageFields: toToggles(
    AlgoliaPageFieldsKeys,
    config.pageFieldsMapping?.enabledAlgoliaFields ?? [...AlgoliaPageFieldsKeys],
  ),
  languages: languagesOf(config),
});

/** Order and channels without languages don't count as changes. */
const normalizeLanguages = ({ productLanguages, contentLanguages }: LanguagesConfig) => ({
  productLanguages: Object.fromEntries(
    Object.entries(productLanguages)
      .filter(([, languages]) => languages.length > 0)
      .map(([channel, languages]) => [channel, [...languages].sort()])
      .sort(([a], [b]) => String(a).localeCompare(String(b))),
  ),
  contentLanguages: [...contentLanguages].sort(),
});

const normalize = (group: FormGroup, values: ConfigurationFormValues) =>
  JSON.stringify(
    group === "pageTypeIds"
      ? [...values.pageTypeIds].sort()
      : group === "languages"
      ? normalizeLanguages(values.languages)
      : values[group],
  );

export const changedGroups = (
  saved: ConfigurationFormValues,
  current: ConfigurationFormValues,
): FormGroup[] =>
  (Object.keys(FORM_GROUP_LABELS) as FormGroup[]).filter(
    (group) => normalize(group, saved) !== normalize(group, current),
  );

/**
 * Full syncs that bring existing records in line with saved changes. Records already in Algolia
 * keep their old shape until rewritten, and a new application or prefix starts with empty indexes.
 */
export const syncsAfterSave = (
  saved: ConfigurationFormValues,
  current: ConfigurationFormValues,
): BulkSyncType[] => {
  const changed = changedGroups(saved, current);
  const types = new Set<BulkSyncType>();
  const wasConnected = saved.connection.appId !== "";
  const pagesIndexed = current.pageTypeIds.length > 0;

  if (
    wasConnected &&
    (saved.connection.appId !== current.connection.appId ||
      saved.connection.indexNamePrefix !== current.connection.indexNamePrefix)
  ) {
    types.add("PRODUCT").add("CATEGORY");
    if (pagesIndexed) types.add("PAGE");
  }
  if (wasConnected && changed.includes("productFields")) types.add("PRODUCT");
  if (
    wasConnected &&
    pagesIndexed &&
    (changed.includes("pageTypeIds") || changed.includes("pageFields"))
  ) {
    types.add("PAGE");
  }

  return [...types];
};
