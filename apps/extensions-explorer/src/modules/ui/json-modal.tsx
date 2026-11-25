import { DashboardModal } from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { useState } from "react";
import Editor from "react-simple-code-editor";

import { type ExtensionConfig, toManifestExtension } from "@/extensions/domain";
import { highlightJson } from "@/lib/prism-json";

import styles from "./json-modal.module.css";

const TEXTAREA_ID = "manifest-entry-json";

/**
 * Hand-edit the manifest entry a row produces. Anything that parses as JSON is
 * accepted - the playground exists to try shapes the form doesn't model yet.
 */
export const JsonModal = ({
  extension,
  onClose,
  onSave,
}: {
  extension: ExtensionConfig;
  onClose: () => void;
  onSave: (raw: ExtensionConfig["raw"]) => void;
}) => {
  const [source, setSource] = useState(() =>
    JSON.stringify(
      extension.raw ?? toManifestExtension(extension, window.location.origin),
      null,
      2,
    ),
  );

  let parsed: unknown = null;
  let error: string | null = null;

  try {
    parsed = JSON.parse(source);
  } catch (e) {
    error = (e as Error).message;
  }

  return (
    <DashboardModal open onChange={(open) => !open && onClose()}>
      <DashboardModal.Content size="md">
        <DashboardModal.Header subtitle="Saved verbatim - unknown mounts, targets and options are all allowed.">
          Manifest entry JSON
        </DashboardModal.Header>
        <DashboardModal.Body>
          <DashboardModal.Inset>
            <Box display="flex" flexDirection="column" gap={2}>
              <label htmlFor={TEXTAREA_ID} className={styles.visuallyHidden}>
                Manifest entry JSON
              </label>
              <div className={error ? `${styles.editor} ${styles.invalid}` : styles.editor}>
                <Editor
                  value={source}
                  onValueChange={setSource}
                  highlight={highlightJson}
                  padding={12}
                  textareaClassName={styles.textarea}
                  preClassName={styles.pre}
                  textareaId={TEXTAREA_ID}
                />
              </div>
              {error ? (
                <Text size={2} color="critical1">
                  {error}
                </Text>
              ) : null}
            </Box>
          </DashboardModal.Inset>
        </DashboardModal.Body>
        <DashboardModal.Actions>
          {extension.raw && (
            <Button
              variant="tertiary"
              onClick={() => {
                onSave(undefined);
                onClose();
              }}
            >
              Reset to form
            </Button>
          )}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!!error}
            onClick={() => {
              onSave(parsed as ExtensionConfig["raw"]);
              onClose();
            }}
          >
            Save
          </Button>
        </DashboardModal.Actions>
      </DashboardModal.Content>
    </DashboardModal>
  );
};
