import { SettingsSection } from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { Check } from "lucide-react";
import { type ReactNode } from "react";

import { type BusyState, type ImportPreview, type ImportSession } from "../ui-types";
import styles from "./import-flow.module.css";

type StepState = "active" | "complete" | "disabled";

const Step = ({
  number,
  state,
  title,
  description,
  action,
  children,
}: {
  number: number;
  state: StepState;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) => (
  <div className={styles.step} data-state={state} aria-disabled={state === "disabled"}>
    <span className={styles.number}>
      {state === "complete" ? <Check size={12} strokeWidth={3} aria-label="Done" /> : number}
    </span>
    <Box display="flex" flexDirection="column" gap={4} __minWidth="0">
      <div className={styles.heading}>
        <Box display="flex" flexDirection="column" gap={0.5}>
          <Text as="h3" size={3} fontWeight="medium" className={styles.title}>
            {title}
          </Text>
          {description ? (
            <Text size={2} color="default2">
              {description}
            </Text>
          ) : null}
        </Box>
        {action}
      </div>
      {children}
    </Box>
  </div>
);

const Metric = ({ label, value }: { label: string; value: string | number }) => (
  <div className={styles.metric}>
    <Text size={1} color="default2">
      {label}
    </Text>
    <Text size={4} fontWeight="bold">
      {value}
    </Text>
  </div>
);

export const ImportFlow = ({
  sourceControls,
  preview,
  completedImport,
  busy,
  canPreview,
  canImport,
  onPreview,
  onImport,
}: {
  sourceControls: ReactNode;
  preview: ImportPreview | null;
  completedImport: ImportSession | null;
  busy: BusyState;
  canPreview: boolean;
  canImport: boolean;
  onPreview: () => void;
  onImport: () => void;
}) => {
  const activeStep =
    canImport || busy === "import" || completedImport
      ? 3
      : canPreview || busy === "preview" || preview
      ? 2
      : 1;
  const stepState = (step: number): StepState =>
    step === activeStep ? "active" : step < activeStep ? "complete" : "disabled";

  return (
    <SettingsSection
      title="Catalog import"
      description="Import a feed or file directly from your browser."
    >
      <Step number={1} state={stepState(1)} title="Choose source">
        <fieldset disabled={busy !== null} className={styles.fieldset}>
          {sourceControls}
        </fieldset>
      </Step>

      <Step
        number={2}
        state={stepState(2)}
        title="Preview catalog"
        description="Check product counts and samples. The import uses this preview."
        action={
          <Button
            type="button"
            variant="secondary"
            size="small"
            disabled={!canPreview}
            onClick={onPreview}
          >
            {busy === "preview" ? "Previewing…" : preview ? "Refresh preview" : "Preview catalog"}
          </Button>
        }
      >
        {preview ? (
          <>
            <div className={styles.metrics}>
              <Metric label="Products" value={preview.productCount} />
              <Metric label="Variants" value={preview.variantCount} />
              <Metric label="Currency" value={preview.channel.currencyCode} />
              <Metric label="Channel" value={preview.channel.slug} />
            </div>
            <div className={styles.previewList}>
              <Text as="p" size={2} color="default2" className={styles.previewSummary}>
                Showing {preview.exampleProducts.length} of {preview.productCount} products from
                this preview.
              </Text>
              {preview.exampleProducts.map((product) => (
                <div className={styles.previewRow} key={product.id}>
                  <Text size={2}>{product.name}</Text>
                  <Text size={2} color="default2">
                    {product.productType || "Default"} · {product.variantCount} variants
                  </Text>
                </div>
              ))}
            </div>
          </>
        ) : stepState(2) === "disabled" ? null : (
          <Text size={2} color="default2">
            Preview the catalog to see what will be imported.
          </Text>
        )}
      </Step>

      <Step
        number={3}
        state={completedImport ? "complete" : stepState(3)}
        title="Import catalog"
        description="Import the reviewed catalog into Saleor. Keep this tab open until it finishes."
        action={
          <Button type="button" size="small" disabled={!canImport} onClick={onImport}>
            {busy === "import" ? "Importing…" : "Import catalog"}
          </Button>
        }
      />
    </SettingsSection>
  );
};
