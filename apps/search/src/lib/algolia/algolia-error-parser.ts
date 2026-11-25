import { z } from "zod";

const shape = z.object({
  status: z.number(),
  message: z.string(),
});

interface RecordSizeErrorDetails {
  objectId: string;
  actualSize: number;
  maxSize: number;
  rawMessage: string;
}

export type RecordTooLargeEntity =
  | { type: "product_variant"; productId: string; variantId: string }
  | { type: "category"; categoryId: string }
  | { type: "page"; pageId: string };

const RECORD_SIZE_DOCS_URL =
  "https://docs.saleor.io/developer/app-store/apps/search#assumptions--limitations";

/**
 * Creates a user-friendly error message for Algolia record size errors.
 * This error is expected when product data exceeds Algolia's 10KB limit.
 */
const getEntityLabel = (entity: RecordTooLargeEntity): string => {
  switch (entity.type) {
    case "product_variant":
      return `Product variant ${entity.variantId}`;
    case "category":
      return `Category ${entity.categoryId}`;
    case "page":
      return `Page ${entity.pageId}`;
  }
};

export const createRecordSizeErrorMessage = (
  details: RecordSizeErrorDetails | null,
  entity: RecordTooLargeEntity,
): string => {
  const sizeInfo = details
    ? `Current size: ${details.actualSize} bytes, limit: ${details.maxSize} bytes.`
    : "Record exceeds Algolia size limit.";

  const entityLabel = getEntityLabel(entity);

  return [
    `${entityLabel} exceeds Algolia's record size limit (10KB).`,
    sizeInfo,
    "",
    "To fix this issue:",
    "1. Go to Search App settings in Saleor Dashboard",
    "2. In the 'Product records' section (or the page fields under 'Pages'), turn off large fields you don't need:",
    "   - 'description' / 'descriptionPlaintext' - often the largest fields",
    "   - 'metadata' / 'variantMetadata' - can contain large data",
    "   - 'media' - if you don't need media URLs in search results",
    "",
    "If you still need searchable description, create a shorter product attribute",
    "(e.g. 'algoliaDescription') - attributes are synced automatically.",
    "",
    `Documentation: ${RECORD_SIZE_DOCS_URL}`,
  ].join("\n");
};

export const AlgoliaErrorParser = {
  /**
   * Algolia SDK throws ApiError with status + message for every non-2xx response.
   * Returns null if the error didn't come from the Algolia API.
   */
  getStatusCode: (error: unknown): number | null => {
    const parsed = shape.safeParse(error);

    return parsed.success ? parsed.data.status : null;
  },
  isAuthError: (error: unknown) => {
    const parsed = shape.safeParse(error);

    if (!parsed.success) {
      return false;
    }

    return parsed.data.status === 403 || parsed.data.status === 401;
  },
  isRecordSizeTooBigError: (error: unknown) => {
    const parsed = shape.safeParse(error);

    if (!parsed.success) {
      return false;
    }

    return parsed.data.status === 400 && /Record.*is too big/.test(parsed.data.message);
  },
  /**
   * Parse record size error to extract details like objectId and sizes.
   * Example message: "Record at the position 0 objectID=abc123_def456 is too big size=30602/10000 bytes"
   */
  parseRecordSizeError: (error: unknown): RecordSizeErrorDetails | null => {
    const parsed = shape.safeParse(error);

    if (!parsed.success) {
      return null;
    }

    const message = parsed.data.message;

    // Extract objectID
    const objectIdMatch = message.match(/objectID=([^\s]+)/);
    // Extract sizes (actual/max)
    const sizeMatch = message.match(/size=(\d+)\/(\d+)/);

    if (!objectIdMatch || !sizeMatch) {
      return null;
    }

    return {
      objectId: objectIdMatch[1],
      actualSize: parseInt(sizeMatch[1], 10),
      maxSize: parseInt(sizeMatch[2], 10),
      rawMessage: message,
    };
  },
  /**
   * Algolia objectID for variants has format "ProductId_VariantId".
   * Extracts the variant ID portion, or returns null if format doesn't match.
   */
  extractVariantIdFromCompoundId: (objectId: string): string | null => {
    const parts = objectId.split("_");

    return parts.length >= 2 ? parts[1] : null;
  },
  getErrorMessage: (error: unknown): string => {
    const parsed = shape.safeParse(error);

    if (!parsed.success) {
      return "Unknown error";
    }

    return parsed.data.message;
  },
};
