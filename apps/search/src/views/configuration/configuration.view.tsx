import { TextLink } from "@saleor/apps-ui";
import {
  AppPageShell,
  type AppPageShellProps,
  type ConfirmButtonTransitionState,
  DetailSectionNav,
  Savebar,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
  StatusLabel,
  useDetailSectionScrollSpy,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { Input } from "@saleor/react-hook-form-macaw";
import { type ReactNode, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { type ClientAppConfig } from "../../modules/configuration/configuration";
// `import type`: router and repository are server-only and must not reach the browser bundle
import type { SyncStatus } from "../../modules/sync-queue/bulk-sync.router";
import type { BulkSyncType } from "../../modules/sync-queue/sync-queue-repository";
import {
  changedGroups,
  type ConfigurationFormValues,
  FORM_GROUP_LABELS,
  type FormGroup,
  syncsAfterSave,
  toFormValues,
} from "./configuration-form";
import { IndexSettingsSection } from "./index-settings-section";
import { LanguagesSection } from "./languages-section";
import { PagesSection } from "./pages-section";
import { ProductRecordsSection } from "./product-records-section";
import { SearchLegend } from "./search-legend";
import { DOCS_URL, SearchSetupChecklist, shouldShowSetupChecklist } from "./search-setup-checklist";
import { SyncSection } from "./sync-section";

const FORM_ID = "search-configuration";
const DESCRIPTION = "Keep Algolia search indexes in sync with your products, categories and pages.";

const SECTIONS = [
  { id: "connection", label: "Algolia connection" },
  { id: "sync", label: "Sync" },
  { id: "products", label: "Product records" },
  { id: "pages", label: "Pages" },
  { id: "languages", label: "Languages" },
  { id: "index-settings", label: "Index settings" },
];

const SYNC_LABELS: Record<BulkSyncType, string> = {
  PRODUCT: "products",
  CATEGORY: "categories",
  PAGE: "pages",
};

export type ConnectionTestState = "idle" | "loading" | "passed" | "failed";

type Props = {
  /** `undefined` while loading. */
  config: ClientAppConfig | undefined;
  /** `undefined` while loading. */
  pageTypes: Array<{ id: string; name: string }> | undefined;
  canManagePages: boolean;
  /** `undefined` while loading. */
  channels?: Array<{ slug: string; name: string }>;
  /** `undefined` while loading. */
  shopLanguages?: Array<{ code: string; language: string }>;
  /** Asks for the translations permission when the installation lacks it. */
  translationCallout?: ReactNode;
  /** `undefined` while loading. */
  syncStatus: SyncStatus | undefined;
  /** Whether all of the app's webhooks are active; `undefined` while loading. */
  liveUpdates: boolean | undefined;
  connectionTest: ConnectionTestState;
  enablingWebhooks: boolean;
  applyingIndexSettings: boolean;
  /** Saves the changed groups in order; resolves to false when one failed. */
  onSave: (values: ConfigurationFormValues, changed: FormGroup[]) => Promise<boolean>;
  onStartSync: (type: BulkSyncType) => void;
  onTestConnection: () => void;
  onEnableWebhooks: () => void;
  onApplyIndexSettings: () => void;
};

/** Chrome shared by the loading and loaded page, so the header and rail stay put while data loads. */
const SHELL = {
  title: "Search",
  actions: (
    <TextLink href={DOCS_URL} newTab size={2}>
      Documentation
    </TextLink>
  ),
  description: DESCRIPTION,
  aside: <SearchLegend />,
} satisfies Omit<AppPageShellProps, "children">;

const LoadingView = () => (
  <AppPageShell {...SHELL}>
    <Skeleton display="block" __height="20rem" __width="100%" borderRadius={4} />
  </AppPageShell>
);

/**
 * The form is created only once the config is loaded: created earlier, its fields would be
 * `undefined` for one render after the config arrives, before `values` reaches them.
 */
export const ConfigurationView = (props: Props) =>
  props.config ? <LoadedView {...props} config={props.config} /> : <LoadingView />;

const LoadedView = ({
  config,
  pageTypes,
  canManagePages,
  channels,
  shopLanguages,
  translationCallout,
  syncStatus,
  liveUpdates,
  connectionTest,
  enablingWebhooks,
  applyingIndexSettings,
  onSave,
  onStartSync,
  onTestConnection,
  onEnableWebhooks,
  onApplyIndexSettings,
}: Props & { config: ClientAppConfig }) => {
  const saved = toFormValues(config);
  const { control, handleSubmit, setError } = useForm<ConfigurationFormValues>({
    defaultValues: saved,
    /* Follows the saved config, so a refetch after saving resets the form to clean. */
    values: saved,
  });
  const current = useWatch({ control }) as ConfigurationFormValues;
  const changed = changedGroups(saved, current);
  const [saveState, setSaveState] = useState<ConfirmButtonTransitionState>("default");
  /** Suggested after a save, never started on its own: the merchant decides when to resync. */
  const [suggestedSyncs, setSuggestedSyncs] = useState<BulkSyncType[]>([]);
  const { activeId, selectSection } = useDetailSectionScrollSpy({
    sectionIds: SECTIONS.map((section) => section.id),
  });

  const connected = Boolean(config.appConfig);
  const savedPageTypeIds = config.pageTypesFilter?.pageTypeIds ?? [];

  const blockedTypes: Partial<Record<BulkSyncType, string>> = !canManagePages
    ? { PAGE: "Needs the MANAGE_PAGES permission" }
    : savedPageTypeIds.length === 0
    ? { PAGE: "Choose page types first" }
    : {};

  const startSync = (type: BulkSyncType) => {
    setSuggestedSyncs((types) => types.filter((suggested) => suggested !== type));
    onStartSync(type);
  };

  const submit = handleSubmit(async (values) => {
    if (changed.includes("connection")) {
      // An empty key keeps the saved one, so the key is required only before the first save
      const required = connected ? (["appId"] as const) : (["appId", "secretKey"] as const);
      const missing = required.filter((field) => values.connection[field].trim().length < 3);

      if (missing.length > 0) {
        missing.forEach((field) => setError(`connection.${field}`, { type: "required" }));
        setSaveState("error");

        return;
      }
    }

    setSaveState("loading");

    const ok = await onSave(values, changed);

    setSaveState(ok ? "success" : "error");
    if (!ok) {
      if (changed.includes("connection")) {
        setError("connection.appId", { type: "server" });
        setError("connection.secretKey", { type: "server" });
      }

      return;
    }

    const toSuggest = syncsAfterSave(saved, values).filter(
      (type) => type !== "PAGE" || canManagePages,
    );

    setSuggestedSyncs((types) => [...new Set([...types, ...toSuggest])]);
  });

  const productSync = syncStatus?.types.PRODUCT;

  return (
    <AppPageShell
      {...SHELL}
      nav={
        <DetailSectionNav
          items={SECTIONS}
          activeId={activeId}
          onSelect={selectSection}
          ariaLabel="Search settings sections"
        />
      }
      savebar={
        <Savebar>
          {changed.length === 0 && suggestedSyncs.length > 0 ? (
            <Box display="flex" gap={3} alignItems="center">
              <Text size={2} color="default2">
                Settings changed. Records already in Algolia keep their old shape until a full sync
                of {suggestedSyncs.map((type) => SYNC_LABELS[type]).join(", ")}.
              </Text>
              <Button
                variant="secondary"
                type="button"
                onClick={() => suggestedSyncs.forEach(startSync)}
              >
                Run full sync
              </Button>
              <Button variant="tertiary" type="button" onClick={() => setSuggestedSyncs([])}>
                Not now
              </Button>
            </Box>
          ) : (
            <Savebar.Changes segments={changed.map((group) => FORM_GROUP_LABELS[group])} />
          )}
          <Savebar.Spacer />
          <Savebar.ConfirmButton
            form={FORM_ID}
            disabled={changed.length === 0 || saveState === "loading"}
            transitionState={saveState}
            onTransitionToDefault={() => setSaveState("default")}
          >
            Save
          </Savebar.ConfirmButton>
        </Savebar>
      }
    >
      {/* `display: contents` lets the shell space the sections; the form only groups the fields. */}
      <Box as="form" id={FORM_ID} onSubmit={submit} display="contents">
        {shouldShowSetupChecklist({ connected, productSync }) ? (
          <SearchSetupChecklist
            connected={connected}
            productSync={productSync}
            pageTypesChosen={savedPageTypeIds.length > 0}
            applyingIndexSettings={applyingIndexSettings}
            onStartProductSync={() => startSync("PRODUCT")}
            onApplyIndexSettings={onApplyIndexSettings}
          />
        ) : null}

        <SettingsSection
          id="connection"
          title="Algolia connection"
          ownership="shop"
          description="One Algolia application holds the search indexes of every channel."
          headerEnd={
            connected ? (
              <Box display="flex" gap={3} alignItems="center">
                {connectionTest === "passed" ? (
                  <StatusLabel tone="success">Connected</StatusLabel>
                ) : null}
                {connectionTest === "failed" ? (
                  <StatusLabel tone="error">Keys rejected</StatusLabel>
                ) : null}
                <Button
                  variant="secondary"
                  size="small"
                  type="button"
                  disabled={connectionTest === "loading"}
                  onClick={onTestConnection}
                >
                  Test connection
                </Button>
              </Box>
            ) : null
          }
        >
          <SettingsFieldStack>
            <Input control={control} name="connection.appId" label="Application ID" />
            <Input
              control={control}
              name="connection.secretKey"
              type="password"
              label={connected ? "New Write API Key (optional)" : "Write API Key"}
              helperText={
                config.appConfig
                  ? `Saved key ends in ${config.appConfig.secretKeyEnding}. Leave empty to keep it. A new key needs addObject, deleteObject, browse, listIndexes and editSettings.`
                  : "Needs addObject, deleteObject, browse, listIndexes and editSettings."
              }
            />
            <Input
              control={control}
              name="connection.indexNamePrefix"
              label="Index name prefix (optional)"
              helperText="Indexes are named prefix.channel.currency.products, e.g. production.default-channel.USD.products"
            />
          </SettingsFieldStack>
        </SettingsSection>

        <SyncSection
          connected={connected}
          status={syncStatus}
          liveUpdates={liveUpdates}
          blockedTypes={blockedTypes}
          enablingWebhooks={enablingWebhooks}
          onEnableWebhooks={onEnableWebhooks}
          onStartSync={startSync}
        />

        <ProductRecordsSection control={control} disabled={!connected} />

        <PagesSection
          control={control}
          pageTypes={pageTypes}
          canManagePages={canManagePages}
          disabled={!connected}
        />

        <LanguagesSection
          control={control}
          channels={channels}
          shopLanguages={shopLanguages}
          disabled={!connected}
          callout={connected ? translationCallout : undefined}
        />

        <IndexSettingsSection
          disabled={!connected}
          applying={applyingIndexSettings}
          onApply={onApplyIndexSettings}
        />
      </Box>
    </AppPageShell>
  );
};
