import {
  AppPageHeader,
  AsideInfoCard,
  CountPill,
  countPillFromNumber,
  DetailPageLayout,
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsFieldStack,
  SettingsPageContent,
  SettingsSection,
} from "@saleor/apps-ui-next";
import { Box, Button, Input, Text } from "@saleor/macaw-ui";
import { Blocks, Check, Copy, Plus } from "lucide-react";
import { type NextPage } from "next";
import { useEffect, useState } from "react";

import { decodeConfig, encodeConfig } from "@/extensions/codec";
import { appendExtensions, type ExtensionConfig, identifierOf } from "@/extensions/domain";
import { DEFAULT_EXTENSIONS, PRESETS } from "@/extensions/presets";
import { ExtensionRow } from "@/modules/ui/extension-row";

import styles from "./index.module.css";

const icon = { size: iconSize.small, strokeWidth: iconStrokeWidthBySize.small };

const HowItWorks = () => (
  <AsideInfoCard title="How it works">
    <ol className={styles.steps}>
      <li>
        <Text size={2} color="default2">
          Add presets or single extensions and adjust mount, target and options.
        </Text>
      </li>
      <li>
        <Text size={2} color="default2">
          Copy the manifest URL, or install it straight into a Saleor instance.
        </Text>
      </li>
      <li>
        <Text size={2} color="default2">
          Every extension renders a placeholder showing the context Saleor passed to it.
        </Text>
      </li>
    </ol>
  </AsideInfoCard>
);

const IndexPage: NextPage = () => {
  const [initial] = useState(
    () => decodeConfig(new URLSearchParams(window.location.search).get("c") ?? undefined) ?? null,
  );
  const [name, setName] = useState(initial?.name ?? "");
  const [extensions, setExtensions] = useState<ExtensionConfig[]>(() =>
    appendExtensions([], initial?.extensions ?? DEFAULT_EXTENSIONS),
  );
  const [copied, setCopied] = useState(false);

  const addExtension = () =>
    setExtensions((current) =>
      appendExtensions(current, [
        { label: "New extension", mount: "PRODUCT_DETAILS_MORE_ACTIONS", target: "POPUP" },
      ]),
    );

  const encoded = encodeConfig({ ...(name ? { name } : {}), extensions });
  const manifestUrl = `${window.location.origin}/api/manifest?c=${encoded}`;

  /** Keep the page URL in sync so a configuration can be shared or reopened. */
  useEffect(() => {
    window.history.replaceState(null, "", `/?c=${encoded}`);
  }, [encoded]);

  const update = (index: number, next: ExtensionConfig) =>
    setExtensions((current) => current.map((item, i) => (i === index ? next : item)));

  /** Every row of a colliding pair is flagged - there is no "first one wins" here. */
  const identifiers = extensions.map((extension) =>
    extension.raw ? null : identifierOf(extension),
  );
  const duplicates = new Set(
    identifiers.filter(
      (identifier, index) => identifier && identifiers.indexOf(identifier) !== index,
    ),
  );

  return (
    <DetailPageLayout>
      <AppPageHeader title="Extensions Explorer" />
      <DetailPageLayout.Content>
        <SettingsPageContent
          description="Compose a set of Dashboard extensions, copy the generated manifest URL and install it in Saleor. The page URL keeps the configuration, so you can share or reopen it."
          aside={<HowItWorks />}
        >
          <Box display="flex" flexDirection="column" gap={6}>
            <SettingsSection
              title="Presets"
              description="Each preset appends a group of extensions. Hover a preset to see what it adds."
            >
              <SettingsFieldStack>
                <Box display="flex" gap={2} flexWrap="wrap">
                  {PRESETS.map((preset) => (
                    <Button
                      key={preset.name}
                      variant="secondary"
                      size="small"
                      icon={<Plus {...icon} />}
                      title={preset.description}
                      onClick={() =>
                        setExtensions((current) => appendExtensions(current, preset.extensions))
                      }
                    >
                      {preset.name}
                    </Button>
                  ))}
                </Box>
              </SettingsFieldStack>
            </SettingsSection>

            <SettingsSection
              title={
                <Box as="span" display="inline-flex" alignItems="center" gap={2}>
                  Extensions
                  <CountPill count={countPillFromNumber(extensions.length)} />
                </Box>
              }
              description="Only combinations Saleor Dashboard accepts are offered. Use the JSON editor to try anything else."
              headerEnd={
                <Box display="flex" gap={2}>
                  {extensions.length > 0 && (
                    <Button variant="tertiary" onClick={() => setExtensions([])}>
                      Clear all
                    </Button>
                  )}
                  <Button variant="secondary" icon={<Plus {...icon} />} onClick={addExtension}>
                    Add extension
                  </Button>
                </Box>
              }
            >
              {extensions.length === 0 ? (
                <Box paddingX={6} paddingY={5}>
                  <EmptyAssignCallout
                    icon={<Blocks {...icon} />}
                    title="No extensions yet"
                    description="Pick a preset above or add a single extension."
                    action={
                      <Button variant="secondary" size="small" onClick={addExtension}>
                        Add extension
                      </Button>
                    }
                  />
                </Box>
              ) : (
                <ul className={styles.list}>
                  {extensions.map((extension, index) => (
                    <ExtensionRow
                      key={index}
                      extension={extension}
                      duplicate={duplicates.has(identifiers[index])}
                      onChange={(next) => update(index, next)}
                      onRemove={() =>
                        setExtensions((current) => current.filter((_, i) => i !== index))
                      }
                    />
                  ))}
                </ul>
              )}
            </SettingsSection>

            <SettingsSection
              title="Manifest"
              description="Install the generated manifest to see the extensions in the Dashboard."
            >
              <SettingsFieldStack>
                <Input
                  label="App name suffix (optional)"
                  helperText="Lets you install several configurations side by side."
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <div className={styles.inputRow}>
                  <Box flexGrow="1" __minWidth="0">
                    <Input readOnly label="Manifest URL" value={manifestUrl} />
                  </Box>
                  <Button
                    variant="secondary"
                    icon={copied ? <Check {...icon} /> : <Copy {...icon} />}
                    onClick={() => {
                      void navigator.clipboard.writeText(manifestUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                  >
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
                <form
                  className={styles.inputRow}
                  onSubmit={(event) => {
                    event.preventDefault();

                    const saleorUrl = new FormData(event.currentTarget).get("saleor-url");

                    window.open(
                      new URL(
                        `/dashboard/apps/install?manifestUrl=${encodeURIComponent(manifestUrl)}`,
                        saleorUrl as string,
                      ).href,
                      "_blank",
                    );
                  }}
                >
                  <Box flexGrow="1" __minWidth="0">
                    <Input
                      type="url"
                      required
                      label="Saleor URL"
                      name="saleor-url"
                      placeholder="https://store.example"
                    />
                  </Box>
                  <Button type="submit">Install in Saleor</Button>
                </form>
              </SettingsFieldStack>
            </SettingsSection>
          </Box>
        </SettingsPageContent>
      </DetailPageLayout.Content>
    </DetailPageLayout>
  );
};

export default IndexPage;
