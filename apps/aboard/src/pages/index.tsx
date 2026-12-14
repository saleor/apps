import { AppPageShell, Callout } from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
import { type NextPage } from "next";

import { sourceOptions } from "@/modules/aboard/catalog-sources";
import { ImportFlow } from "@/modules/aboard/components/import-flow";
import { ImportSourceSelect } from "@/modules/aboard/components/import-source-select";
import { ImportSourceSummary } from "@/modules/aboard/components/import-source-summary";
import { SourceDetails } from "@/modules/aboard/components/source-details";
import { SourcePicker } from "@/modules/aboard/components/source-picker";
import { useCatalogImportController } from "@/modules/aboard/use-catalog-import-controller";

const IndexPage: NextPage = () => {
  const controller = useCatalogImportController();
  const selectedSource = sourceOptions.find(
    (source) => source.id === controller.selectedImportSource,
  );

  return (
    <AppPageShell
      title={selectedSource ? "New import" : "Product import"}
      back={
        selectedSource && controller.busy === null
          ? { onClick: controller.returnToIndex, title: "Product import" }
          : undefined
      }
      description={
        selectedSource
          ? undefined
          : "Preview and import a catalog. Files and results stay in this tab and are cleared when you leave."
      }
      aside={selectedSource ? <ImportSourceSummary source={selectedSource} /> : undefined}
    >
      {!controller.canUseDashboardApi ? (
        <Callout type="warning" title="Open Aboard from Saleor Dashboard">
          Aboard imports into the store it is opened from.
        </Callout>
      ) : null}
      {selectedSource ? (
        <ImportFlow
          preview={controller.importPreview}
          completedImport={controller.completedImport}
          busy={controller.busy}
          canPreview={controller.canPreviewSelectedImport}
          canImport={controller.canStartSelectedImport}
          onPreview={controller.previewSelectedImport}
          onImport={controller.startSelectedImport}
          sourceControls={
            <Box display="flex" flexDirection="column" gap={4}>
              <ImportSourceSelect
                selectedSourceId={selectedSource.id}
                onChange={controller.handleImportSourceChange}
              />
              <SourceDetails
                sourceId={selectedSource.id}
                feedUrl={controller.feedUrl}
                feedFile={controller.feedFile}
                feedFileInputRef={controller.feedFileInputRef}
                onFeedUrlChange={controller.handleProductFeedUrlChange}
                onFeedFileChange={controller.handleProductFeedFileChange}
                csvFile={controller.csvFile}
                csvFileInputRef={controller.csvFileInputRef}
                onCsvFileChange={controller.handleProductCsvFileChange}
                csvSchemaOpen={controller.csvSchemaOpen}
                onCsvSchemaOpenChange={controller.setCsvSchemaOpen}
                csvValidationErrors={controller.csvValidationErrors}
                wooCsvOptions={controller.wooCsvOptions}
                onWooCsvOptionsChange={controller.updateWooCsvOptions}
              />
            </Box>
          }
        />
      ) : (
        <SourcePicker onSelect={controller.selectSource} sources={sourceOptions} />
      )}
    </AppPageShell>
  );
};

export default IndexPage;
