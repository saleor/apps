import {
  type CatalogPreview,
  type CsvValidationIssue,
  type SaleorCatalogImportResult,
  type WoocommerceCsvOptions,
} from "@saleor/migrate-to-saleor";

export type { CsvValidationIssue };
export type WooCsvOptions = WoocommerceCsvOptions;
export type ImportPreview = CatalogPreview;

export type ImportSessionStatus =
  | "configured"
  | "previewed"
  | "running"
  | "completed"
  | "partial"
  | "failed";

export type ImportSessionResult = SaleorCatalogImportResult & {
  catalog: {
    sourceName: string;
    products: number;
    variants: number;
    channelSlug: string;
  };
};

export type ImportSession = {
  id: string;
  connectorId: string;
  connectorVersion?: string;
  status: ImportSessionStatus;
  createdAt: string;
  updatedAt: string;
  preview?: ImportPreview;
  result?: ImportSessionResult;
  error?: string;
};

export type SourceOption = {
  id: "google-merchant-feed" | "product-csv" | "woocommerce-csv";
  name: string;
  description: string;
  availability: "available" | "planned";
  logo: "woocommerce" | "feed" | "csv";
};

export type AvailableSourceId = SourceOption["id"];
export type ImportSourceSelectValue = `source:${AvailableSourceId}`;
export type BusyState = "preview" | "import" | null;
