import { Callout, Code, SettingsFieldStack, SettingsSection, Skeleton } from "@saleor/apps-ui-next";
import { Box, Button, Multiselect } from "@saleor/macaw-ui";
import { type ReactNode } from "react";
import { type Control, Controller } from "react-hook-form";

import { type LanguageCodeEnum } from "../../../generated/graphql";
import { type ConfigurationFormValues } from "./configuration-form";
import styles from "./languages-section.module.css";

type Option = { label: string; value: string };

type Props = {
  control: Control<ConfigurationFormValues>;
  /** `undefined` while loading. */
  channels: Array<{ slug: string; name: string }> | undefined;
  /** `undefined` while loading. */
  shopLanguages: Array<{ code: string; language: string }> | undefined;
  disabled: boolean;
  /** Shown above the pickers, e.g. the translation permission callout. */
  callout?: ReactNode;
};

const LanguagePicker = ({
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  label: string;
  value: string[];
  options: Option[];
  disabled: boolean;
  onChange: (languages: LanguageCodeEnum[]) => void;
}) => (
  <Multiselect
    label={label}
    placeholder="Search languages…"
    disabled={disabled}
    options={options}
    value={value.map(
      (code) => options.find((option) => option.value === code) ?? { label: code, value: code },
    )}
    onChange={(next) =>
      onChange((next as Option[]).map((option) => option.value as LanguageCodeEnum))
    }
  />
);

export const LanguagesSection = ({
  control,
  channels,
  shopLanguages,
  disabled,
  callout,
}: Props) => {
  const options = (shopLanguages ?? []).map(({ code, language }) => ({
    label: `${language} (${code})`,
    value: code,
  }));

  return (
    <SettingsSection
      id="languages"
      title="Languages"
      ownership="channel"
      description={
        <>
          Each language gets its own indexes with translated records, next to the default ones, for
          example <Code>prefix.channel.fr.currency.products</Code>,{" "}
          <Code>prefix.categories.fr</Code> and <Code>prefix.pages.fr</Code>.
          <span className={styles.points}>
            <span>Adding a language starts a full sync that fills its indexes.</span>
            <span>
              Each language is a full copy of the records, which counts toward your Algolia plan.
            </span>
            <span>
              Removing a language stops updating its indexes but doesn&apos;t delete them. Delete
              them in Algolia if you no longer need them.
            </span>
            <span>
              New language indexes start without settings. After a save, apply the recommended
              settings to them, or set <Code>indexLanguages</Code> and <Code>queryLanguages</Code>{" "}
              yourself if you manage settings in Algolia.
            </span>
          </span>
        </>
      }
    >
      {callout}
      {channels === undefined || shopLanguages === undefined ? (
        <Skeleton display="block" __height="8rem" __width="100%" borderRadius={2} />
      ) : (
        <SettingsFieldStack>
          {channels.map((channel) => (
            <Controller
              key={channel.slug}
              control={control}
              name="languages.productLanguages"
              render={({ field }) => (
                <LanguagePicker
                  label={`Products in ${channel.name}`}
                  value={field.value[channel.slug] ?? []}
                  options={options}
                  disabled={disabled}
                  onChange={(languages) =>
                    field.onChange({ ...field.value, [channel.slug]: languages })
                  }
                />
              )}
            />
          ))}
          <Controller
            control={control}
            name="languages.contentLanguages"
            render={({ field }) => (
              <LanguagePicker
                label="Categories and pages"
                value={field.value}
                options={options}
                disabled={disabled}
                onChange={field.onChange}
              />
            )}
          />
        </SettingsFieldStack>
      )}
    </SettingsSection>
  );
};

/** Offered after a save adds languages: applies settings to their new indexes only. */
export const NewLanguageIndexesCallout = ({
  applying,
  onApply,
  onDismiss,
}: {
  applying: boolean;
  onApply: () => void;
  onDismiss: () => void;
}) => (
  <Box paddingX={6} paddingY={5}>
    <Callout
      type="info"
      title="New language indexes have no settings yet"
      action={
        <Box display="flex" gap={2}>
          <Button variant="secondary" size="small" disabled={applying} onClick={onApply}>
            Apply index settings
          </Button>
          <Button variant="tertiary" size="small" onClick={onDismiss}>
            Not now
          </Button>
        </Box>
      }
    >
      Facets, de-duplication and language settings apply only to the indexes of the languages you
      just added. Your default indexes stay as they are.
    </Callout>
  </Box>
);
