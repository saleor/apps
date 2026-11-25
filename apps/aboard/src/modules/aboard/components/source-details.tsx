import { TextLink } from "@saleor/apps-ui";
import { Callout, DashboardModal } from "@saleor/apps-ui-next";
import { Box, Button, Input, Select, Text } from "@saleor/macaw-ui";
import { type RefObject } from "react";

import { csvSources, formatFileSize, PRODUCT_CSV_MAX_BYTES } from "../catalog-sources";
import { type AvailableSourceId, type CsvValidationIssue, type WooCsvOptions } from "../ui-types";
import { FeedSourceInput } from "./feed-source-input";
import styles from "./source-details.module.css";

const csvSchemaRows = [
  ["product_id", "Yes", "", "Groups rows into one product."],
  ["product_name", "Yes", "", "Must match across rows for the same product."],
  ["variant_id", "No", "product_id + sku", "Required when sku is empty."],
  ["sku", "No", "", "Required when variant_id is empty."],
  ["price", "Yes", "", "Use a non-negative number."],
  ["currency", "No", "USD", "Use one currency per import."],
  ["product_type", "No", "Default", "Creates or reuses an Aboard product type."],
  ["category_path", "No", "Imported Products", "Use > separators."],
  ["is_published", "No", "true", "Accepts true/false, yes/no, or 1/0."],
  ["product_attribute:*", "No", "", "Product-level dynamic attribute."],
  ["variant_attribute:*", "No", "", "Variant-level dynamic attribute."],
];

const decimalSeparatorOptions = [
  { value: ".", label: "Dot (12.50)" },
  { value: ",", label: "Comma (12,50)" },
];

const CsvSchemaModal = ({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) => (
  <DashboardModal open={open} onChange={onOpenChange}>
    <DashboardModal.Content size="lg">
      <DashboardModal.Header subtitle="Use these columns in the CSV file before previewing the catalog.">
        Product CSV v1 schema
      </DashboardModal.Header>
      <DashboardModal.Body>
        <table className={styles.schemaTable}>
          <thead>
            <tr>
              <th>Column</th>
              <th>Required</th>
              <th>Default</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {csvSchemaRows.map(([column, required, fallback, notes]) => (
              <tr key={column}>
                <td>
                  <code>{column}</code>
                </td>
                <td>{required}</td>
                <td>{fallback || "–"}</td>
                <td>{notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </DashboardModal.Body>
    </DashboardModal.Content>
  </DashboardModal>
);

type SourceDetailsProps = {
  sourceId: AvailableSourceId;
  feedUrl: string;
  feedFile: File | null;
  feedFileInputRef: RefObject<HTMLInputElement>;
  onFeedUrlChange: (url: string) => void;
  onFeedFileChange: (file: File | null) => void;
  csvFile: File | null;
  csvFileInputRef: RefObject<HTMLInputElement>;
  onCsvFileChange: (file: File | null) => void;
  csvSchemaOpen: boolean;
  onCsvSchemaOpenChange: (open: boolean) => void;
  csvValidationErrors: CsvValidationIssue[];
  wooCsvOptions: WooCsvOptions;
  onWooCsvOptionsChange: (options: WooCsvOptions) => void;
};

export const SourceDetails = (props: SourceDetailsProps) => {
  if (props.sourceId === "google-merchant-feed") {
    return (
      <FeedSourceInput
        url={props.feedUrl}
        file={props.feedFile}
        inputRef={props.feedFileInputRef}
        onUrlChange={props.onFeedUrlChange}
        onFileChange={props.onFeedFileChange}
      />
    );
  }

  const csvSource = csvSources[props.sourceId];

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      {props.sourceId === "woocommerce-csv" ? (
        <Text size={2} color="default2">
          Upload a CSV exported from the built-in WooCommerce product CSV importer/exporter. This
          source is frozen to WooCommerce 10.8.1. Choose the store currency and price decimal
          separator below.{" "}
          <TextLink href="https://woocommerce.com/document/product-csv-importer-exporter/" newTab>
            Review the WooCommerce CSV docs
          </TextLink>{" "}
          before uploading your file.
        </Text>
      ) : (
        <div className={styles.noteRow}>
          <Text size={2} color="default2">
            Upload a CSV that follows the Product CSV v1 schema. Review the schema reference or{" "}
            <a className={styles.link} href="/product-csv-v1-template.csv" download>
              download an example template
            </a>{" "}
            before uploading your file.
          </Text>
          <Button
            type="button"
            variant="secondary"
            size="small"
            aria-haspopup="dialog"
            aria-expanded={props.csvSchemaOpen}
            onClick={() => props.onCsvSchemaOpenChange(!props.csvSchemaOpen)}
          >
            View schema
          </Button>
        </div>
      )}
      {props.sourceId === "woocommerce-csv" ? (
        <div className={styles.optionsGrid}>
          <Input
            label="Store currency"
            maxLength={3}
            placeholder="USD"
            value={props.wooCsvOptions.currencyCode}
            onChange={(event) =>
              props.onWooCsvOptionsChange({
                ...props.wooCsvOptions,
                currencyCode: event.target.value.toUpperCase(),
              })
            }
          />
          <Select
            label="Price decimal separator"
            value={props.wooCsvOptions.decimalSeparator}
            options={decimalSeparatorOptions}
            onChange={(value) =>
              props.onWooCsvOptionsChange({
                ...props.wooCsvOptions,
                decimalSeparator: value as WooCsvOptions["decimalSeparator"],
              })
            }
          />
        </div>
      ) : null}
      <div className={styles.fileRow}>
        <Box display="flex" flexDirection="column" gap={0.5} __minWidth="0">
          <Text size={2} fontWeight="medium">
            {csvSource.label} file
          </Text>
          <Text size={2} color="default2" className={styles.fileStatus}>
            {props.csvFile
              ? `${props.csvFile.name} (${formatFileSize(props.csvFile.size)}) selected.`
              : "CSV, up to 5 MB."}
          </Text>
        </Box>
        <input
          ref={props.csvFileInputRef}
          accept=".csv,text/csv"
          className={styles.nativeFileInput}
          type="file"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null;

            if (file && file.size > PRODUCT_CSV_MAX_BYTES) {
              event.target.value = "";
            }

            props.onCsvFileChange(file);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="small"
          onClick={() => props.csvFileInputRef.current?.click()}
        >
          {props.csvFile ? "Replace file" : "Choose CSV file"}
        </Button>
      </div>
      {props.sourceId === "product-csv" ? (
        <CsvSchemaModal open={props.csvSchemaOpen} onOpenChange={props.onCsvSchemaOpenChange} />
      ) : null}
      {props.csvValidationErrors.length ? (
        <Callout type="error" title="Validation errors">
          <ul className={styles.issues}>
            {props.csvValidationErrors.slice(0, 12).map((issue, index) => (
              <li key={`${issue.row}-${issue.column}-${index}`}>
                <strong>
                  Row {issue.row}, {issue.column}
                </strong>
                : {issue.message}
              </li>
            ))}
          </ul>
        </Callout>
      ) : null}
    </Box>
  );
};
