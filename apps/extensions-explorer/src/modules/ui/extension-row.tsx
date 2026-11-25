import { IconButton, iconSize, iconStrokeWidthBySize, Pill } from "@saleor/apps-ui-next";
import { Box, Checkbox, Input, Multiselect, Select, Text } from "@saleor/macaw-ui";
import { Braces, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  ALL_MOUNTS,
  defaultIdentifier,
  type ExtensionConfig,
  type Mount,
  normalize,
  optionFields,
  targetsForMount,
  validate,
  VIEWS,
} from "@/extensions/domain";

import styles from "./extension-row.module.css";
import { JsonModal } from "./json-modal";

const MOUNT_OPTIONS = ALL_MOUNTS.map((mount) => ({ value: mount, label: mount }));
const VIEW_OPTIONS = VIEWS.map((view) => ({ value: view, label: view }));
const METHOD_OPTIONS = [
  { value: "GET", label: "GET" },
  { value: "POST", label: "POST" },
];

const icon = { size: iconSize.small, strokeWidth: iconStrokeWidthBySize.small };

export const ExtensionRow = ({
  extension,
  duplicate,
  onChange,
  onRemove,
}: {
  extension: ExtensionConfig;
  duplicate: boolean;
  onChange: (next: ExtensionConfig) => void;
  onRemove: () => void;
}) => {
  const fields = optionFields(extension.mount, extension.target);
  const error =
    validate(extension) ?? (duplicate ? "Identifier must be unique within the app" : null);
  const patch = (next: Partial<ExtensionConfig>) => onChange(normalize({ ...extension, ...next }));
  const [editingJson, setEditingJson] = useState(false);
  const name = extension.raw ? "custom JSON extension" : extension.label || "extension";

  const actions = (
    <Box display="flex" gap={1} className={styles.actions}>
      <IconButton
        aria-label={`Edit ${name} as JSON`}
        title="Edit raw JSON"
        icon={<Braces {...icon} />}
        onClick={() => setEditingJson(true)}
      />
      <IconButton
        aria-label={`Remove ${name}`}
        title="Remove"
        icon={<Trash2 {...icon} />}
        onClick={onRemove}
      />
      {editingJson && (
        <JsonModal
          extension={extension}
          onClose={() => setEditingJson(false)}
          onSave={(raw) => onChange({ ...extension, raw })}
        />
      )}
    </Box>
  );

  if (extension.raw) {
    return (
      <li className={`${styles.row} ${styles.rawRow}`}>
        <Pill tone="info">Custom JSON</Pill>
        <Text size={2} color="default2" className={styles.rawJson}>
          {JSON.stringify(extension.raw)}
        </Text>
        {actions}
      </li>
    );
  }

  return (
    <li className={styles.row}>
      <div className={styles.body}>
        <div className={styles.grid}>
          <div className={styles.span2}>
            <Select
              size="small"
              label="Mount"
              options={MOUNT_OPTIONS}
              value={extension.mount}
              onChange={(value) => patch({ mount: value as Mount })}
            />
          </div>

          <div className={styles.cell}>
            <Select
              size="small"
              label="Target"
              options={targetsForMount(extension.mount).map((target) => ({
                value: target,
                label: target,
              }))}
              value={extension.target}
              onChange={(value) => patch({ target: value as ExtensionConfig["target"] })}
            />
          </div>

          {fields.method && (
            <div className={styles.cell}>
              <Select
                size="small"
                label="Method"
                options={METHOD_OPTIONS}
                value={extension.method ?? "GET"}
                onChange={(value) => patch({ method: value as "GET" | "POST" })}
              />
            </div>
          )}

          {fields.fullscreen && (
            <label className={styles.checkbox}>
              <Checkbox
                checked={!!extension.fullscreen}
                onCheckedChange={(checked) => patch({ fullscreen: checked === true })}
              />
              <Text size={2}>Fullscreen</Text>
            </label>
          )}

          {fields.views && (
            <div className={styles.span2}>
              <Multiselect
                size="small"
                label="Views (empty = all)"
                options={VIEW_OPTIONS}
                value={extension.views ?? []}
                onChange={(value) => patch({ views: value as ExtensionConfig["views"] })}
              />
            </div>
          )}

          {fields.aliases && (
            <div className={styles.cell}>
              <Input
                size="small"
                label="Aliases (comma separated)"
                value={extension.aliases?.join(", ") ?? ""}
                onChange={(event) =>
                  patch({
                    aliases: event.target.value.split(",").map((alias) => alias.trimStart()),
                  })
                }
              />
            </div>
          )}
          <div className={styles.label}>
            <Input
              size="small"
              label="Label"
              error={!extension.label.trim()}
              value={extension.label}
              onChange={(event) => patch({ label: event.target.value })}
            />
          </div>

          <div className={styles.span2}>
            <Input
              size="small"
              label="Identifier (optional)"
              error={duplicate}
              placeholder={defaultIdentifier(extension)}
              value={extension.identifier ?? ""}
              onChange={(event) => patch({ identifier: event.target.value })}
            />
          </div>
        </div>
        {actions}
      </div>

      {error && (
        <Text size={2} color="critical1">
          {error}
        </Text>
      )}
    </li>
  );
};
