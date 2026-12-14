import { err, Result, ResultAsync } from "neverthrow";
import { SaxesParser } from "saxes";

import { resolveCatalogLimits } from "../catalog-limits";
import { GoogleMerchantFeedInputError } from "../errors";
import { fetchWithTimeout } from "../fetch-with-timeout";
import { hash } from "../hash";
import { sourceChannel } from "../source-channel";
import {
  type CatalogConnector,
  type CatalogLimits,
  type DraftAttributeValue,
  type DraftMedia,
  type DraftProduct,
  type DraftProductVariant,
  type SaleorDraftCatalog,
} from "../types";

export { GoogleMerchantFeedInputError };

export const GOOGLE_MERCHANT_FEED_CONNECTOR_ID = "google-merchant-feed";
export const GOOGLE_MERCHANT_FEED_VERSION = "rss-2.0";
export const GOOGLE_MERCHANT_FEED_CHANNEL_NAME = "Google Merchant Feed Import";
export const GOOGLE_MERCHANT_FEED_CHANNEL_SLUG = "google-merchant-feed-import";

const GOOGLE_NAMESPACE = "http://base.google.com/ns/1.0";

export const GOOGLE_MERCHANT_FEED_MAX_BYTES = 10 * 1024 * 1024;
const DEFAULT_FETCH_TIMEOUT_MS = 10_000;
const DEFAULT_FEED_DOWNLOAD_ATTEMPTS = 3;

export type GoogleMerchantFeedItem = {
  fields: Map<string, string[]>;
};

export type ParsedGoogleMerchantFeed = {
  title?: string;
  link?: string;
  description?: string;
  items: GoogleMerchantFeedItem[];
};

export type ParseGoogleMerchantFeedOptions = {
  sourceInstanceId?: string;
  maxBytes?: number | null;
  limits?: CatalogLimits;
  channel?: SaleorDraftCatalog["channel"];
};

export type FetchGoogleMerchantFeedOptions = {
  fetch?: typeof globalThis.fetch;
  signal?: AbortSignal;
  timeoutMs?: number;
  maxBytes?: number | null;
  retries?: number;
  limits?: CatalogLimits;
  channel?: SaleorDraftCatalog["channel"];
};

const directChildFieldNames = new Set([
  "title",
  "link",
  "description",
  "g:id",
  "g:item_group_id",
  "g:title",
  "g:description",
  "g:link",
  "g:image_link",
  "g:additional_image_link",
  "g:price",
  "g:sale_price",
  "g:availability",
  "g:condition",
  "g:product_type",
  "g:google_product_category",
  "g:brand",
  "g:gtin",
  "g:color",
  "g:size",
  "g:material",
  "g:pattern",
  "g:shipping_label",
]);

const metadataFieldNames = [
  "g:product_type",
  "g:google_product_category",
  "g:brand",
  "g:gtin",
  "g:availability",
  "g:condition",
  "g:shipping_label",
];

const variantAttributeNames = ["g:color", "g:size", "g:material", "g:pattern"];
const supportedAvailabilityValues = new Set(["in_stock", "out_of_stock", "preorder", "backorder"]);

const resolveMaxBytes = (maxBytes?: number | null): number | null => {
  if (maxBytes === undefined) return GOOGLE_MERCHANT_FEED_MAX_BYTES;
  if (maxBytes === null || !Number.isFinite(maxBytes)) return null;

  return maxBytes;
};

const parseMoney = (value: string | undefined) => {
  const match = value?.trim().match(/^([0-9]+(?:\.[0-9]+)?)\s+([A-Z]{3})$/);

  if (!match) {
    return undefined;
  }

  const amount = Number(match[1]);

  if (!Number.isFinite(amount)) {
    return undefined;
  }

  return {
    amount,
    currency: match[2],
  };
};

const firstField = (item: GoogleMerchantFeedItem, ...keys: string[]) => {
  for (const key of keys) {
    const value = item.fields.get(key)?.find((fieldValue) => fieldValue.trim() !== "");

    if (value) {
      return value.trim();
    }
  }

  return undefined;
};

const allFields = (item: GoogleMerchantFeedItem, key: string) =>
  (item.fields.get(key) ?? []).map((value) => value.trim()).filter(Boolean);

const externalSourceId = (id: string) => `${GOOGLE_MERCHANT_FEED_CONNECTOR_ID}:${id}`;
const hashSourceInstance = (value: string) => `sha256:${hash(value)}`;

const tagKey = (tag: { local?: string; prefix?: string; uri?: string; name: string }) => {
  if (tag.uri === GOOGLE_NAMESPACE && tag.local) {
    return `g:${tag.local}`;
  }

  return tag.local ?? tag.name;
};

const appendField = (fields: Map<string, string[]>, key: string, value: string) => {
  const trimmed = value.trim();

  if (!trimmed) {
    return;
  }

  fields.set(key, [...(fields.get(key) ?? []), trimmed]);
};

const readFirstXmlElementName = (xml: string) => {
  let rest = xml.replace(/^\uFEFF/, "").trimStart();

  while (rest.startsWith("<?") || rest.startsWith("<!--")) {
    const close = rest.startsWith("<?") ? "?>" : "-->";
    const end = rest.indexOf(close);

    if (end === -1) {
      return undefined;
    }

    rest = rest.slice(end + close.length).trimStart();
  }

  return rest.match(/^<([A-Za-z_][\w:.-]*)\b/)?.[1];
};

const readGoogleMerchantRssFeed = (xml: string): ParsedGoogleMerchantFeed => {
  if (/<!DOCTYPE/i.test(xml)) {
    throw new GoogleMerchantFeedInputError("Google Merchant feed must not include a DOCTYPE.", {
      reason: "invalid_xml",
    });
  }

  const rootElementName = readFirstXmlElementName(xml);

  if (!rootElementName) {
    if (xml.includes("<rss")) {
      throw new GoogleMerchantFeedInputError(
        "Google Merchant feed is not valid XML: the document has text before <rss>. Use a direct XML feed that starts with <rss> or an XML declaration.",
        { reason: "invalid_xml" },
      );
    }

    throw new GoogleMerchantFeedInputError(
      "Google Merchant feed response did not contain XML. Use a direct HTTPS URL to the RSS XML feed, not a web page.",
      { reason: "invalid_xml" },
    );
  }

  if (rootElementName !== "rss") {
    throw new GoogleMerchantFeedInputError(
      `Google Merchant feed must be RSS XML starting with <rss>; received <${rootElementName}>.`,
      { reason: "invalid_xml" },
    );
  }

  const parser = new SaxesParser({ xmlns: true });
  const items: GoogleMerchantFeedItem[] = [];
  const channelFields = new Map<string, string[]>();
  const elementStack: string[] = [];
  let currentItem: GoogleMerchantFeedItem | null = null;
  let activeField: { target: "channel" | "item"; key: string; text: string } | null = null;
  let parseError: Error | null = null;

  parser.on("error", (error) => {
    parseError = error;
  });

  parser.on("opentag", (tag) => {
    const key = tagKey(tag);
    const parent = elementStack[elementStack.length - 1];

    elementStack.push(key);

    if (key === "item" && parent === "channel") {
      currentItem = { fields: new Map() };

      return;
    }

    if (currentItem && parent === "item" && directChildFieldNames.has(key)) {
      activeField = { target: "item", key, text: "" };

      return;
    }

    if (!currentItem && parent === "channel" && directChildFieldNames.has(key)) {
      activeField = { target: "channel", key, text: "" };
    }
  });

  parser.on("text", (text) => {
    if (activeField) {
      activeField.text += text;
    }
  });

  parser.on("cdata", (text) => {
    if (activeField) {
      activeField.text += text;
    }
  });

  parser.on("closetag", (tag) => {
    const key = tagKey(tag);

    if (activeField?.key === key) {
      appendField(
        activeField.target === "item" && currentItem ? currentItem.fields : channelFields,
        activeField.key,
        activeField.text,
      );
      activeField = null;
    }

    if (key === "item" && currentItem) {
      items.push(currentItem);
      currentItem = null;
    }

    elementStack.pop();
  });

  try {
    parser.write(xml).close();
  } catch (error) {
    parseError = error instanceof Error ? error : new Error(String(error));
  }

  if (parseError) {
    throw new GoogleMerchantFeedInputError(
      `Google Merchant feed is not valid XML: ${parseError.message}. Escape bare ampersands as &amp; or wrap text values in CDATA.`,
      { reason: "invalid_xml" },
    );
  }

  return {
    title: channelFields.get("title")?.[0],
    link: channelFields.get("link")?.[0],
    description: channelFields.get("description")?.[0],
    items,
  };
};

const downloadGoogleMerchantFeed = async (
  value: string,
  options?: Pick<FetchGoogleMerchantFeedOptions, "fetch" | "signal" | "timeoutMs" | "maxBytes">,
): Promise<string> => {
  if (options?.signal?.aborted) {
    throw new GoogleMerchantFeedInputError("Google Merchant feed download was aborted.", {
      reason: "aborted",
    });
  }

  let url: URL;

  try {
    url = new URL(value);
  } catch {
    throw new GoogleMerchantFeedInputError("Enter a valid Google Merchant feed URL.", {
      reason: "invalid_url",
    });
  }

  if (url.protocol !== "https:" || url.username || url.password) {
    throw new GoogleMerchantFeedInputError(
      "Google Merchant feed URL must use HTTPS without credentials.",
      { reason: "invalid_url" },
    );
  }

  const maxBytes = resolveMaxBytes(options?.maxBytes);

  try {
    const response = await fetchWithTimeout(
      url,
      { signal: options?.signal, credentials: "omit" },
      {
        service: "Google Merchant feed",
        timeoutMs: options?.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS,
        fetch: options?.fetch,
      },
    );

    if (!response.ok) {
      throw new GoogleMerchantFeedInputError(`Google Merchant feed returned ${response.status}.`, {
        reason: "fetch_failed",
      });
    }

    const reader = response.body?.getReader();

    if (!reader) {
      throw new GoogleMerchantFeedInputError("The feed response is empty.", { reason: "empty" });
    }

    const decoder = new TextDecoder();
    let received = 0;
    let xml = "";

    try {
      while (true) {
        const { value: chunk, done } = await reader.read();

        if (done) break;
        received += chunk.byteLength;
        if (maxBytes !== null && received > maxBytes) {
          await reader.cancel();
          throw new GoogleMerchantFeedInputError(
            `Google Merchant feed is larger than the ${Math.round(
              maxBytes / (1024 * 1024),
            )} MB limit.`,
            { reason: "too_large" },
          );
        }
        xml += decoder.decode(chunk, { stream: true });
      }

      return xml + decoder.decode();
    } finally {
      reader.releaseLock();
    }
  } catch (error) {
    if (error instanceof GoogleMerchantFeedInputError) throw error;
    if (options?.signal?.aborted) {
      throw new GoogleMerchantFeedInputError("Google Merchant feed download was aborted.", {
        reason: "aborted",
        cause: error,
      });
    }
    if (error instanceof Error && /timed out/i.test(error.message)) {
      throw new GoogleMerchantFeedInputError(error.message, {
        reason: "timeout",
        cause: error,
      });
    }

    throw new GoogleMerchantFeedInputError("Could not download the Google Merchant feed.", {
      reason: "fetch_failed",
      cause: error,
    });
  }
};

const makeMetadata = (item: GoogleMerchantFeedItem): DraftAttributeValue[] =>
  metadataFieldNames.flatMap((key) => {
    const value = firstField(item, key);

    return value ? [{ attribute: `google.${key.replace(/^g:/, "")}`, value }] : [];
  });

const makeVariantAttributes = (item: GoogleMerchantFeedItem): DraftAttributeValue[] =>
  variantAttributeNames.flatMap((key) => {
    const value = firstField(item, key);

    return value ? [{ attribute: key.replace(/^g:/, ""), value }] : [];
  });

const splitMediaUrls = (values: Array<string | undefined>) =>
  values
    .filter((value): value is string => Boolean(value))
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);

const mediaForGroup = (items: GoogleMerchantFeedItem[]): DraftMedia[] => {
  const seen = new Set<string>();

  return items.flatMap((item) =>
    splitMediaUrls([
      firstField(item, "g:image_link"),
      ...allFields(item, "g:additional_image_link"),
    ]).flatMap((url) => {
      if (seen.has(url)) {
        return [];
      }

      seen.add(url);

      return [{ url }];
    }),
  );
};

const groupItems = (items: GoogleMerchantFeedItem[]) => {
  const groups = new Map<string, GoogleMerchantFeedItem[]>();

  for (const item of items) {
    const id = firstField(item, "g:item_group_id") ?? firstField(item, "g:id");

    if (!id) {
      throw new GoogleMerchantFeedInputError("Google Merchant feed item is missing g:id.");
    }

    groups.set(id, [...(groups.get(id) ?? []), item]);
  }

  return groups;
};

const buildDraftCatalog = (
  feed: ParsedGoogleMerchantFeed,
  options?: Pick<ParseGoogleMerchantFeedOptions, "sourceInstanceId" | "limits" | "channel">,
): SaleorDraftCatalog => {
  const limits = resolveCatalogLimits(options?.limits);
  const sourceInstanceId =
    options?.sourceInstanceId ??
    hashSourceInstance(
      feed.link?.trim() || JSON.stringify(feed.items.map((item) => [...item.fields.entries()])),
    );

  if (limits.maxVariants !== null && feed.items.length > limits.maxVariants) {
    throw new GoogleMerchantFeedInputError(
      `Google Merchant feed import is blocked because it has more than ${limits.maxVariants} variants.`,
      { reason: "too_large" },
    );
  }

  const currencies = new Set<string>();
  const products: DraftProduct[] = [];

  for (const [groupId, items] of groupItems(feed.items)) {
    const firstItem = items[0];

    if (!firstItem) {
      continue;
    }

    const productTitle = firstField(firstItem, "g:title", "title");

    if (!productTitle) {
      throw new GoogleMerchantFeedInputError(`${groupId}: feed item is missing g:title.`);
    }

    const availabilityValues = new Set<string>();
    const variants: DraftProductVariant[] = items.map((item) => {
      const variantId = firstField(item, "g:id");

      if (!variantId) {
        throw new GoogleMerchantFeedInputError(`${productTitle}: feed item is missing g:id.`);
      }

      const title = firstField(item, "g:title", "title");
      const link = firstField(item, "g:link", "link");
      const image = firstField(item, "g:image_link");
      const availability = firstField(item, "g:availability");
      const priceText = firstField(item, "g:sale_price") ?? firstField(item, "g:price");
      const money = parseMoney(priceText);

      if (!title) {
        throw new GoogleMerchantFeedInputError(`${variantId}: feed item is missing g:title.`);
      }

      if (!link) {
        throw new GoogleMerchantFeedInputError(`${variantId}: feed item is missing g:link.`);
      }

      if (!image) {
        throw new GoogleMerchantFeedInputError(`${variantId}: feed item is missing g:image_link.`);
      }

      if (!money) {
        throw new GoogleMerchantFeedInputError(
          `${variantId}: feed item price must include a non-negative amount and three-letter currency.`,
        );
      }

      if (!availability || !supportedAvailabilityValues.has(availability)) {
        throw new GoogleMerchantFeedInputError(
          `${variantId}: g:availability must be in_stock, out_of_stock, preorder, or backorder.`,
        );
      }

      currencies.add(money.currency);
      availabilityValues.add(availability);

      return {
        id: externalSourceId(variantId),
        sku: variantId,
        name: title,
        attributes: makeVariantAttributes(item),
        price: {
          currency: money.currency,
          amount: money.amount,
        },
      };
    });

    if (availabilityValues.size > 1) {
      throw new GoogleMerchantFeedInputError(
        `${productTitle}: variants with mixed availability are not supported.`,
      );
    }

    const availability = availabilityValues.values().next().value;

    products.push({
      id: externalSourceId(groupId),
      name: productTitle,
      description: firstField(firstItem, "g:description", "description"),
      productType: "Google Merchant Feed",
      isPublished: true,
      isAvailableForPurchase: availability !== "out_of_stock",
      metadata: [
        ...makeMetadata(firstItem),
        ...(firstField(firstItem, "g:link", "link")
          ? [{ attribute: "google.link", value: firstField(firstItem, "g:link", "link") as string }]
          : []),
      ],
      media: mediaForGroup(items),
      variants,
    });
  }

  if (limits.maxProducts !== null && products.length > limits.maxProducts) {
    throw new GoogleMerchantFeedInputError(
      `Google Merchant feed import is blocked because it has more than ${limits.maxProducts} products.`,
      { reason: "too_large" },
    );
  }

  if (currencies.size > 1) {
    throw new GoogleMerchantFeedInputError(
      "Google Merchant feed imports with mixed currencies are not supported.",
    );
  }

  if (!products.length) {
    throw new GoogleMerchantFeedInputError("Google Merchant feed must contain at least one item.");
  }

  const sourceName = feed.title?.trim() || "Google Merchant Feed";
  const currencyCode = currencies.values().next().value;

  if (!currencyCode) {
    throw new GoogleMerchantFeedInputError("Google Merchant feed item price is required.");
  }

  return {
    source: {
      connectorId: GOOGLE_MERCHANT_FEED_CONNECTOR_ID,
      version: GOOGLE_MERCHANT_FEED_VERSION,
      name: sourceName,
      instanceId: sourceInstanceId,
    },
    channel:
      options?.channel ??
      sourceChannel({
        name: GOOGLE_MERCHANT_FEED_CHANNEL_NAME,
        slug: GOOGLE_MERCHANT_FEED_CHANNEL_SLUG,
        sourceName,
        sourceInstanceId,
        currencyCode,
      }),
    products,
  };
};

const toFeedInputError = (error: unknown) =>
  error instanceof GoogleMerchantFeedInputError
    ? error
    : new GoogleMerchantFeedInputError("Google Merchant feed could not be read.", {
        cause: error,
      });

const sleepWithSignal = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    if (signal?.aborted) {
      resolve();

      return;
    }

    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal?.addEventListener("abort", onAbort, { once: true });
  });

export const parseGoogleMerchantRssFeed = Result.fromThrowable(
  readGoogleMerchantRssFeed,
  toFeedInputError,
);

export const mapGoogleMerchantFeedToDraftCatalog = Result.fromThrowable(
  buildDraftCatalog,
  toFeedInputError,
);

export const fetchGoogleMerchantFeed = (
  value: string,
  options?: Pick<FetchGoogleMerchantFeedOptions, "fetch" | "signal" | "timeoutMs" | "maxBytes">,
) => ResultAsync.fromPromise(downloadGoogleMerchantFeed(value, options), toFeedInputError);

export const getDraftCatalogFromGoogleMerchantFeedXml = (
  xml: string,
  optionsOrInstanceId?: string | ParseGoogleMerchantFeedOptions,
): Result<SaleorDraftCatalog, GoogleMerchantFeedInputError> => {
  const options: ParseGoogleMerchantFeedOptions =
    typeof optionsOrInstanceId === "string"
      ? { sourceInstanceId: optionsOrInstanceId }
      : optionsOrInstanceId ?? {};

  if (!xml.trim()) {
    return err(
      new GoogleMerchantFeedInputError("Google Merchant feed XML is empty.", { reason: "empty" }),
    );
  }

  const maxBytes = resolveMaxBytes(options.maxBytes);

  if (maxBytes !== null && new TextEncoder().encode(xml).byteLength > maxBytes) {
    return err(
      new GoogleMerchantFeedInputError(
        `Google Merchant feed is larger than the ${Math.round(maxBytes / (1024 * 1024))} MB limit.`,
        { reason: "too_large" },
      ),
    );
  }

  return parseGoogleMerchantRssFeed(xml).andThen((feed) =>
    mapGoogleMerchantFeedToDraftCatalog(feed, options),
  );
};

export const getDraftCatalogFromGoogleMerchantFeedUrl = async (
  url: string,
  options?: FetchGoogleMerchantFeedOptions,
): Promise<Result<SaleorDraftCatalog, GoogleMerchantFeedInputError>> => {
  const attempts = Math.max(1, options?.retries ?? DEFAULT_FEED_DOWNLOAD_ATTEMPTS);

  for (let attempt = 1; ; attempt += 1) {
    const xml = await fetchGoogleMerchantFeed(url, options);

    if (xml.isOk()) {
      return getDraftCatalogFromGoogleMerchantFeedXml(xml.value, {
        sourceInstanceId: hashSourceInstance(new URL(url).toString()),
        maxBytes: options?.maxBytes,
        limits: options?.limits,
        channel: options?.channel,
      });
    }

    const retryable =
      xml.error.reason !== "aborted" &&
      (xml.error.reason === "timeout" || /timed out|returned (429|5\d\d)/i.test(xml.error.message));

    if (!retryable || attempt === attempts) {
      return err(xml.error);
    }

    await sleepWithSignal(250 * 2 ** (attempt - 1), options?.signal);

    if (options?.signal?.aborted) {
      return err(
        new GoogleMerchantFeedInputError("Google Merchant feed download was aborted.", {
          reason: "aborted",
        }),
      );
    }
  }
};

export type GoogleMerchantFeedConnectorInput =
  | { kind: "xml"; xml: string; sourceInstanceId?: string; channel?: SaleorDraftCatalog["channel"] }
  | { kind: "url"; url: string; channel?: SaleorDraftCatalog["channel"]; retries?: number };

export const googleMerchantFeedConnector: CatalogConnector<
  GoogleMerchantFeedConnectorInput,
  GoogleMerchantFeedInputError
> = {
  id: GOOGLE_MERCHANT_FEED_CONNECTOR_ID,
  version: GOOGLE_MERCHANT_FEED_VERSION,
  read: async (input, context) => {
    if (input.kind === "xml") {
      return getDraftCatalogFromGoogleMerchantFeedXml(input.xml, {
        sourceInstanceId: input.sourceInstanceId,
        maxBytes: context?.maxBytes,
        limits: context?.limits,
        channel: input.channel,
      });
    }

    return getDraftCatalogFromGoogleMerchantFeedUrl(input.url, {
      fetch: context?.fetch,
      signal: context?.signal,
      timeoutMs: context?.timeoutMs,
      maxBytes: context?.maxBytes,
      retries: input.retries,
      limits: context?.limits,
      channel: input.channel,
    });
  },
};
