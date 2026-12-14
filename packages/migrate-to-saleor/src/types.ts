import { type Result } from "neverthrow";

export type DraftAttributeValue = {
  attribute: string;
  value: string;
};

export type DraftMoney = {
  currency: string;
  amount: number;
};

export type DraftMedia = {
  url: string;
  alt?: string;
};

export type DraftCategory = {
  id: string;
  name: string;
  slug?: string;
  parentId?: string;
};

export type DraftProductVariant = {
  id: string;
  name?: string;
  sku?: string;
  attributes?: DraftAttributeValue[];
  price?: DraftMoney;
};

export type DraftProduct = {
  id: string;
  name: string;
  slug?: string;
  description?: string;
  productType?: string;
  categoryId?: string;
  isPublished?: boolean;
  isAvailableForPurchase?: boolean;
  metadata?: DraftAttributeValue[];
  media?: DraftMedia[];
  attributes?: DraftAttributeValue[];
  variants?: DraftProductVariant[];
};

export type SaleorDraftCatalog = {
  source: {
    connectorId: string;
    version: string;
    name: string;
    instanceId: string;
  };
  defaultCountry?: string;
  channel: {
    name: string;
    slug: string;
    currencyCode: string;
  };
  categories?: DraftCategory[];
  products: DraftProduct[];
};

export type CatalogLimits = {
  /** Maximum number of products allowed. Set to `null` or `Infinity` to disable the cap. */
  maxProducts?: number | null;
  /** Maximum number of variants allowed. Set to `null` or `Infinity` to disable the cap. */
  maxVariants?: number | null;
};

export type CatalogPreview = {
  source: {
    name: string;
    version: string;
  };
  channel: {
    name: string;
    slug: string;
    currencyCode: string;
  };
  productCount: number;
  variantCount: number;
  exampleProducts: Array<{
    id: string;
    name: string;
    productType?: string;
    variantCount: number;
  }>;
};

export type FailedProduct = {
  sourceId: string;
  name: string;
  error: string;
};

export type SaleorCatalogImportResult = {
  channel: {
    id: string;
    created: boolean;
  };
  createdAttributes: number;
  createdProductTypes: number;
  createdProducts: number;
  createdVariants: number;
  skippedProducts: number;
  errors: string[];
  failedProducts: FailedProduct[];
};

export type ImportChannelTarget =
  | {
      /** Create or reuse an importer-managed channel (default). */
      mode: "create-managed";
    }
  | {
      /** Import into an existing Saleor channel (for example, one managed in config.yml). */
      mode: "use-existing";
      slug: string;
    };

export type ImportSchemaPolicy = "create-and-update" | "reuse-existing" | "fail-if-missing";

export type ImportTargetOptions = {
  channel?: ImportChannelTarget;
  schemaPolicy?: ImportSchemaPolicy;
  slugOverrides?: {
    productTypes?: Readonly<Record<string, string>>;
    attributes?: Readonly<Record<string, string>>;
    categories?: Readonly<Record<string, string>>;
  };
};

export type ImportConcurrencyOptions = {
  read?: number;
  write?: number;
  batchSize?: number;
};

export type ImportProgressEvent =
  | { phase: "validating" }
  | { phase: "channel"; status: "checking" | "created" | "reused"; slug: string }
  | { phase: "attributes"; completed: number; total: number }
  | { phase: "productTypes"; completed: number; total: number }
  | { phase: "categories"; completed: number; total: number }
  | { phase: "checkingExisting"; completed: number; total: number }
  | {
      phase: "creatingProducts";
      batchIndex: number;
      batchCount: number;
      completed: number;
      total: number;
      created: number;
      skipped: number;
      failed: number;
    }
  | { phase: "completed"; result: SaleorCatalogImportResult };

export type RequiredCatalogSchema = {
  channel: {
    name: string;
    slug: string;
    currencyCode: string;
  };
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    parentId?: string;
  }>;
  productAttributes: Array<{
    name: string;
    slug: string;
    externalReference: string;
    values: string[];
  }>;
  variantAttributes: Array<{
    name: string;
    slug: string;
    externalReference: string;
    values: string[];
  }>;
  productTypes: Array<{
    name: string;
    slug: string;
    productAttributes: string[];
    variantAttributes: string[];
  }>;
};

export type CsvValidationIssue = {
  row: number;
  column: string;
  message: string;
};

export type ConnectorReadContext = {
  fetch?: typeof globalThis.fetch;
  signal?: AbortSignal;
  limits?: CatalogLimits;
  timeoutMs?: number;
  maxBytes?: number | null;
};

export type CatalogConnector<TInput, TError> = {
  readonly id: string;
  readonly version: string;
  read: (
    input: TInput,
    context?: ConnectorReadContext,
  ) => Promise<Result<SaleorDraftCatalog, TError>>;
};
