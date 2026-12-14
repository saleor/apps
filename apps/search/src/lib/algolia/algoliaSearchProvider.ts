import Algoliasearch, { type SearchClient, type SearchIndex } from "algoliasearch";
import { z } from "zod";

import {
  type CategoryDataFragment,
  type LanguageCodeEnum,
  type PageDataFragment,
} from "../../../generated/graphql";
import { env } from "../../env";
import type { LanguagesConfig } from "../../modules/configuration/configuration";
import { createLogger } from "../logger";
import { createTraceEffect } from "../trace-effect";
import { ALGOLIA_SLOW_THRESHOLD_MS } from "../trace-effect-thresholds";
import { AlgoliaErrorParser } from "./algolia-error-parser";
import { AlgoliaInvalidAppIdError, AlgoliaUnavailableError } from "./algolia-errors";
import {
  type AlgoliaObject,
  channelListingToAlgoliaIndexId,
  type SyncProductVariant,
} from "./algoliaUtils";
import { categoryToAlgolia, categoryToAlgoliaIndexId } from "./categoryAlgoliaUtils";
import { type IndexTarget, languageSettingsOf, toIndexTargets } from "./language-indexes";
import { pageToAlgolia, pageToAlgoliaIndexId } from "./pageAlgoliaUtils";
import { type VariantsPurchasability } from "./variants-availability";

const algoliaRetryErrorShape = z.object({
  name: z.literal("RetryError"),
  transporterStackTrace: z
    .array(z.object({ response: z.object({ content: z.unknown() }).partial().optional() }))
    .optional(),
});

/**
 * Algolia throws the same "Unreachable hosts" RetryError when the Application ID doesn't exist and
 * when its hosts time out, answer 5xx or drop the connection. Only the first means a bad config:
 * then every host's DNS lookup fails, because the hostnames are built from the Application ID.
 */
function rethrowKnownErrors(error: unknown): never {
  const parsed = algoliaRetryErrorShape.safeParse(error);

  if (!parsed.success) {
    throw error;
  }

  const attempts = parsed.data.transporterStackTrace ?? [];
  const isUnknownHost =
    attempts.length > 0 &&
    attempts.every(({ response }) => /ENOTFOUND/.test(String(response?.content)));

  if (isUnknownHost) {
    throw new AlgoliaInvalidAppIdError("Algolia Application ID does not exist", { cause: error });
  }

  throw new AlgoliaUnavailableError("Algolia is unreachable", { cause: error });
}

interface AlgoliaSearchProviderOptions {
  appId: string;
  apiKey: string;
  indexNamePrefix?: string;
  channels?: Array<{ slug: string; currencyCode: string }>;
  pageEnabledKeys: string[];
  /** Overrides Algolia's hosts, e.g. a fake Algolia in e2e tests. */
  hostUrl?: string;
  /** Per-request timeout. Defaults to the short one the Dashboard uses for single-product writes. */
  timeoutMs?: number;
  /** Languages with their own indexes, written next to the default ones. None by default. */
  languages?: LanguagesConfig;
  /**
   * Bulk sync run. Every saved record carries it, so the run's final sweep can delete records it
   * didn't write (see `deleteNotWrittenInRun`).
   */
  syncRunId?: number;
  /** Counts what this client deleted, for the sync run log. Mutated in place. */
  deletions?: DeletionCounter;
}

/**
 * `records`: objects the app asked Algolia to delete (deleting a missing one is a no-op, so this
 * can be higher than what existed). `products`: products removed from every index by product ID,
 * whose record count isn't known.
 */
export type DeletionCounter = { records: number; products: number };

const logger = createLogger("AlgoliaSearchProvider");

export class AlgoliaSearchProvider {
  #algolia: SearchClient;
  #indexNamePrefix?: string | undefined;
  /** Every channel's default product index and its language indexes. */
  #productTargets: IndexTarget[];
  #categoryTargets: IndexTarget[];
  #pageTargets: IndexTarget[];
  #pageEnabledKeys: string[];
  #timeoutMs: number;
  #syncRunId: number | undefined;
  #deletions: DeletionCounter | undefined;

  #traceSaveObjects = createTraceEffect({
    name: "Algolia saveObjects",
    slowThresholdMs: ALGOLIA_SLOW_THRESHOLD_MS,
  });
  #traceDeleteObjects = createTraceEffect({
    name: "Algolia deleteObjects",
    slowThresholdMs: ALGOLIA_SLOW_THRESHOLD_MS,
  });
  #traceSetSettings = createTraceEffect({
    name: "Algolia setSettings",
    slowThresholdMs: ALGOLIA_SLOW_THRESHOLD_MS,
  });
  #traceBrowse = createTraceEffect({
    name: "Algolia browseObjects",
    slowThresholdMs: ALGOLIA_SLOW_THRESHOLD_MS,
  });
  #traceDeleteBy = createTraceEffect({
    name: "Algolia deleteBy",
    slowThresholdMs: ALGOLIA_SLOW_THRESHOLD_MS,
  });

  constructor({
    appId,
    apiKey,
    indexNamePrefix,
    channels,
    pageEnabledKeys,
    hostUrl,
    timeoutMs = env.NEXT_PUBLIC_ALGOLIA_TIMEOUT_MS,
    languages = { productLanguages: {}, contentLanguages: [] },
    syncRunId,
    deletions,
  }: AlgoliaSearchProviderOptions) {
    const host = hostUrl ? new URL(hostUrl) : undefined;

    this.#algolia = Algoliasearch(
      // cspell:disable-line
      appId,
      apiKey,
      host && { hosts: [{ url: host.host, protocol: host.protocol.replace(":", "") }] },
    );
    this.#indexNamePrefix = indexNamePrefix;
    this.#productTargets = (channels ?? []).flatMap((channel) =>
      toIndexTargets(languages.productLanguages[channel.slug] ?? [], (languageCode) =>
        channelListingToAlgoliaIndexId({ channel }, indexNamePrefix, languageCode),
      ),
    );
    this.#categoryTargets = toIndexTargets(languages.contentLanguages, (languageCode) =>
      categoryToAlgoliaIndexId(indexNamePrefix, languageCode),
    );
    this.#pageTargets = toIndexTargets(languages.contentLanguages, (languageCode) =>
      pageToAlgoliaIndexId(indexNamePrefix, languageCode),
    );
    this.#pageEnabledKeys = pageEnabledKeys;
    this.#timeoutMs = timeoutMs;
    this.#syncRunId = syncRunId;
    this.#deletions = deletions;
  }

  #stamp<T extends object>(objects: T[]): T[] {
    const syncRunId = this.#syncRunId;

    return syncRunId === undefined ? objects : objects.map((object) => ({ ...object, syncRunId }));
  }

  /**
   * In a bulk sync, waits until Algolia has applied the write. Algolia indexes asynchronously, so
   * without it the sweep can browse records the run just replaced, still carrying the previous
   * `syncRunId`, and delete them together with the new ones.
   */
  async #save<T extends object>(index: SearchIndex, objects: T[]) {
    const saving = index.saveObjects(this.#stamp(objects), { timeout: this.#timeoutMs });

    return this.#syncRunId === undefined ? saving : saving.wait({ timeout: this.#timeoutMs });
  }

  /**
   * The bulk sync's last step: removes every record of this type the run didn't write - deleted or
   * hidden entities, and records from before bulk syncs, which have no `syncRunId` at all.
   *
   * Browses instead of `deleteBy`: a `syncRunId` filter fails with 400 once the recommended index
   * settings restrict `numericAttributesForFiltering`, and settings are only changed on request.
   */
  async deleteNotWrittenInRun(type: "PRODUCT" | "CATEGORY" | "PAGE") {
    const syncRunId = this.#syncRunId;

    if (syncRunId === undefined) {
      throw new Error("deleteNotWrittenInRun needs a syncRunId");
    }

    const indexNames = namesOf(
      type === "PRODUCT"
        ? this.#productTargets
        : type === "CATEGORY"
        ? this.#categoryTargets
        : this.#pageTargets,
    );

    await Promise.all(
      indexNames.map(async (indexName) => {
        const notWritten: string[] = [];
        let browsed = 0;

        await this.#traceBrowse(
          () =>
            this.#algolia.initIndex(indexName).browseObjects<{ syncRunId?: number }>({
              attributesToRetrieve: ["syncRunId"],
              timeout: this.#timeoutMs,
              batch: (hits) => {
                browsed += hits.length;
                for (const hit of hits) {
                  if (hit.syncRunId !== syncRunId) notWritten.push(hit.objectID);
                }
              },
            }),
          { indexName },
        ).catch((error) => {
          // A channel without visible products has no index yet: nothing to sweep
          if (AlgoliaErrorParser.getStatusCode(error) === 404) return;
          rethrowKnownErrors(error);
        });

        /*
         * Never empties an index: the run wrote every record still in Saleor, so all of them being
         * stale points at a bug, not at a catalog that emptied. Leaving stale records is
         * recoverable; deleting the whole index makes search return nothing until the next sync.
         */
        if (notWritten.length > 0 && notWritten.length === browsed) {
          logger.warn("Sweep would delete every record in the index, skipping it", {
            indexName,
            records: browsed,
          });

          return;
        }

        if (notWritten.length > 0) {
          await this.deleteGroupedByIndex({ [indexName]: notWritten });
        }
      }),
    );
  }

  async saveGroupedByIndex(groupedByIndex: GroupedByIndex) {
    logger.debug("saveGroupedByIndex called");

    return Promise.all(
      Object.entries(groupedByIndex).map(([indexName, objects]) => {
        const index = this.#algolia.initIndex(indexName);

        return this.#traceSaveObjects(() => this.#save(index, objects), {
          indexName,
          objectsCount: objects.length,
        }).catch(rethrowKnownErrors);
      }),
    );
  }

  async deleteGroupedByIndex(groupedByIndex: IdsGroupedByIndex) {
    logger.debug("deleteGroupedByIndex called");

    return Promise.all(
      Object.entries(groupedByIndex).map(([indexName, objectIds]) => {
        const index = this.#algolia.initIndex(indexName);

        return this.#traceDeleteObjects(
          () => index.deleteObjects(objectIds, { timeout: this.#timeoutMs }),
          { indexName, objectIdsCount: objectIds.length },
        )
          .then((response) => {
            if (this.#deletions) this.#deletions.records += objectIds.length;

            return response;
          })
          .catch(rethrowKnownErrors);
      }),
    );
  }

  /**
   * Language indexes get their default index's settings, plus the language where Algolia has it.
   * `languageIndexesOnly` leaves the default indexes alone, for indexes a language save just added.
   */
  async updateIndicesSettings({ languageIndexesOnly = false } = {}) {
    logger.debug(`updateIndicesSettings called`);
    const included = (target: IndexTarget) => !languageIndexesOnly || target.languageCode !== null;

    await Promise.all([
      ...this.#productTargets
        .filter(included)
        .map((target) => this.#setSettings(target, PRODUCT_INDEX_SETTINGS)),
      ...this.#categoryTargets
        .filter(included)
        .map((target) => this.#setSettings(target, CATEGORY_INDEX_SETTINGS)),
      ...this.#pageTargets
        .filter(included)
        .map((target) => this.#setSettings(target, PAGE_INDEX_SETTINGS)),
    ]);
  }

  async #setSettings({ indexName, languageCode }: IndexTarget, settings: Settings) {
    return this.#traceSetSettings(
      () =>
        this.#algolia
          .initIndex(indexName)
          .setSettings({ ...settings, ...languageSettingsOf(languageCode) })
          // Algolia queues settings; waiting lets "applied" mean the index has them
          .wait(),
      { indexName },
    ).catch(rethrowKnownErrors);
  }

  /** Removes the product from every product index, language indexes included. */
  async deleteProduct(product: { id: string }) {
    logger.debug(`deleteProduct`);

    await Promise.all(
      namesOf(this.#productTargets).map((indexName) => {
        const index = this.#algolia.initIndex(indexName);

        return this.#traceDeleteBy(
          () =>
            index.deleteBy({ filters: `productId:"${product.id}"` }, { timeout: this.#timeoutMs }),
          { indexName, productId: product.id },
        ).catch(rethrowKnownErrors);
      }),
    );

    if (this.#deletions) this.#deletions.products++;
  }

  async deleteCategories(categoryIds: string[]) {
    logger.debug(`deleteCategories called`);

    await this.deleteGroupedByIndex(
      Object.fromEntries(namesOf(this.#categoryTargets).map((name) => [name, categoryIds])),
    );
  }

  /** Saves to the default category index, or to the index of `languageCode`. */
  async updatedBatchCategories(
    categoriesBatch: CategoryDataFragment[],
    languageCode: LanguageCodeEnum | null = null,
  ) {
    logger.debug(`updatedBatchCategories called`);

    await this.#saveTo(
      categoryToAlgoliaIndexId(this.#indexNamePrefix, languageCode),
      categoriesBatch.map(categoryToAlgolia),
    );
  }

  async deletePages(pageIds: string[]) {
    logger.debug(`deletePages called`);

    await this.deleteGroupedByIndex(
      Object.fromEntries(namesOf(this.#pageTargets).map((name) => [name, pageIds])),
    );
  }

  /** Saves to the default page index, or to the index of `languageCode`. */
  async updatedBatchPages(
    pagesBatch: PageDataFragment[],
    languageCode: LanguageCodeEnum | null = null,
  ) {
    logger.debug(`updatedBatchPages called`);

    await this.#saveTo(
      pageToAlgoliaIndexId(this.#indexNamePrefix, languageCode),
      pagesBatch.map((page) => pageToAlgolia(page, this.#pageEnabledKeys)),
    );
  }

  async #saveTo<T extends object>(indexName: string, objects: T[]) {
    await this.#traceSaveObjects(() => this.#save(this.#algolia.initIndex(indexName), objects), {
      indexName,
      objectsCount: objects.length,
    }).catch(rethrowKnownErrors);
  }
}

type Settings = Parameters<SearchIndex["setSettings"]>[0];

const PRODUCT_INDEX_SETTINGS: Settings = {
  attributesForFaceting: [
    "productId",
    "inStock",
    "isAvailableForPurchase",
    "categories",
    "categoryId",
    "categorySlug",
    "productTypeId",
    "attributes",
    "collections",
    "pricing.price.net",
    "pricing.price.gross",
    "pricing.discount.net",
    "pricing.discount.gross",
    "pricing.priceUndiscounted.net",
    "pricing.priceUndiscounted.gross",
    "pricing.onSale",
  ],
  attributeForDistinct: "productId",
  numericAttributesForFiltering: ["grossPrice"],
  distinct: true,
  searchableAttributes: [
    "name",
    "productName",
    "variantName",
    "productType",
    "productTypeId",
    "category",
    "descriptionPlaintext",
    "collections",
  ],
};

const CATEGORY_INDEX_SETTINGS: Settings = {
  attributesForFaceting: ["level", "ancestors", "metadata"],
  searchableAttributes: ["name", "slug", "ancestors"],
};

const PAGE_INDEX_SETTINGS: Settings = {
  attributesForFaceting: ["pageTypeId", "metadata", "attributes"],
  searchableAttributes: ["title", "slug", "seoTitle", "contentPlaintext"],
};

const namesOf = (targets: IndexTarget[]) => targets.map((target) => target.indexName);

type GroupedByIndex = Record<string, AlgoliaObject[]>;
type IdsGroupedByIndex = Record<string, Array<string>>;

type ProductChannelListing = NonNullable<SyncProductVariant["product"]["channelListings"]>[number];

/**
 * Whether customers can see the product in the channel. Matches Saleor's `published` product
 * filter, plus listing visibility.
 *
 * Product-level `isAvailableForPurchase` is not checked: Saleor still shows such products, so they
 * are indexed with the flag instead (see `productAndVariantToAlgolia`).
 *
 * Scheduled dates (`publishedAt`) are evaluated when the product is synced -
 * Saleor sends no event when such a date passes.
 */
const isProductListedInChannel = (listing: ProductChannelListing, now: Date) =>
  listing.visibleInListings &&
  listing.isPublished &&
  (!listing.publishedAt || new Date(listing.publishedAt) <= now);

/**
 * Whether customers can see the variant in the channel: it is listed there, and so is its product
 * (see `isProductListedInChannel`), and on Saleor 3.23+ the variant listing is purchasable.
 */
export const isVariantVisibleInChannel = ({
  productVariant,
  channelSlug,
  purchasability,
  now,
}: {
  productVariant: SyncProductVariant;
  channelSlug: string;
  purchasability: VariantsPurchasability | undefined;
  now: Date;
}) => {
  const hasVariantListing = productVariant.channelListings?.some(
    (listing) => listing.channel.slug === channelSlug,
  );
  const productChannelListing = productVariant.product.channelListings?.find(
    (listing) => listing.channel.slug === channelSlug,
  );

  if (!hasVariantListing || !productChannelListing) {
    return false;
  }

  if (purchasability?.[channelSlug]?.[productVariant.id] === false) {
    return false;
  }

  return isProductListedInChannel(productChannelListing, now);
};
