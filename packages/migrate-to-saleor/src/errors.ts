import { type CsvValidationIssue } from "./types";

export class MigrateToSaleorError extends Error {
  readonly _tag: string = "MigrateToSaleorError";

  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = new.target.name;
  }
}

export class CatalogSizeError extends MigrateToSaleorError {
  override readonly _tag = "CatalogSizeError" as const;
  readonly kind: "products" | "variants";
  readonly actual: number;
  readonly limit: number;

  constructor(
    message: string,
    details: { kind: "products" | "variants"; actual: number; limit: number },
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.kind = details.kind;
    this.actual = details.actual;
    this.limit = details.limit;
  }
}

export class DraftCatalogValidationError extends MigrateToSaleorError {
  override readonly _tag = "DraftCatalogValidationError" as const;
  readonly issues: string[];

  constructor(message: string, issues: string[], options?: ErrorOptions) {
    super(message, options);
    this.issues = issues;
  }
}

export class ProductCsvValidationError extends MigrateToSaleorError {
  override readonly _tag = "ProductCsvValidationError" as const;
  readonly issues: CsvValidationIssue[];

  constructor(message: string, issues: CsvValidationIssue[], options?: ErrorOptions) {
    super(message, options);
    this.issues = issues;
  }
}

export class WoocommerceCsvValidationError extends MigrateToSaleorError {
  override readonly _tag = "WoocommerceCsvValidationError" as const;
  readonly issues: CsvValidationIssue[];

  constructor(message: string, issues: CsvValidationIssue[], options?: ErrorOptions) {
    super(message, options);
    this.issues = issues;
  }
}

export type GoogleMerchantFeedErrorReason =
  | "invalid_url"
  | "fetch_failed"
  | "timeout"
  | "too_large"
  | "empty"
  | "invalid_xml"
  | "invalid_data"
  | "aborted";

export class GoogleMerchantFeedInputError extends MigrateToSaleorError {
  override readonly _tag = "GoogleMerchantFeedInputError" as const;
  readonly reason: GoogleMerchantFeedErrorReason;

  constructor(
    message: string,
    options?: ErrorOptions & { reason?: GoogleMerchantFeedErrorReason },
  ) {
    super(message, options);
    this.reason = options?.reason ?? "invalid_data";
  }
}

export class SaleorRequestError extends MigrateToSaleorError {
  override readonly _tag = "SaleorRequestError" as const;
  readonly status?: number;
  readonly graphQLErrors?: ReadonlyArray<{ message: string; code?: string }>;

  constructor(
    message: string,
    options?: ErrorOptions & {
      status?: number;
      graphQLErrors?: ReadonlyArray<{ message: string; code?: string }>;
    },
  ) {
    super(message, options);
    this.status = options?.status;
    this.graphQLErrors = options?.graphQLErrors;
  }
}

export class SaleorAuthError extends MigrateToSaleorError {
  override readonly _tag = "SaleorAuthError" as const;

  constructor(message = "Saleor authentication token is unavailable.", options?: ErrorOptions) {
    super(message, options);
  }
}

export type CatalogConflictResource =
  | "channel"
  | "attribute"
  | "productType"
  | "category"
  | "product";

export class CatalogConflictError extends MigrateToSaleorError {
  override readonly _tag = "CatalogConflictError" as const;
  readonly resource?: CatalogConflictResource;
  readonly identifier?: string;

  constructor(
    message: string,
    options?: ErrorOptions & { resource?: CatalogConflictResource; identifier?: string },
  ) {
    super(message, options);
    this.resource = options?.resource;
    this.identifier = options?.identifier;
  }
}

export class CatalogMutationError extends MigrateToSaleorError {
  override readonly _tag = "CatalogMutationError" as const;
}

export class ImportAbortedError extends MigrateToSaleorError {
  override readonly _tag = "ImportAbortedError" as const;

  constructor(message = "Catalog import was aborted.", options?: ErrorOptions) {
    super(message, options);
  }
}

export const SaleorImportClientError = {
  RequestError: SaleorRequestError,
  AuthError: SaleorAuthError,
  AbortedError: ImportAbortedError,
} as const;

export type SaleorImportClientError = SaleorRequestError | SaleorAuthError | ImportAbortedError;

export const CatalogImportError = {
  ConflictError: CatalogConflictError,
  MutationError: CatalogMutationError,
} as const;

export type CatalogImportError =
  | CatalogConflictError
  | CatalogMutationError
  | SaleorImportClientError
  | CatalogSizeError
  | DraftCatalogValidationError;
