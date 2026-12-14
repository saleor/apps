import { type LanguageCodeEnum } from "../../../generated/graphql";
import { isVariantVisibleInChannel } from "../../lib/algolia/algoliaSearchProvider";
import {
  type AlgoliaObject,
  channelListingToAlgoliaIndexId,
  productAndVariantToAlgolia,
  productAndVariantToObjectID,
  type SyncProduct,
} from "../../lib/algolia/algoliaUtils";
import { type VariantsPurchasability } from "../../lib/algolia/variants-availability";

export type SyncChannel = { slug: string; currencyCode: string };

type ProductSyncPlan = {
  save: Record<string, AlgoliaObject[]>;
  delete: Record<string, string[]>;
  /** Products Saleor no longer returns and whose variants we don't know: delete by filter. */
  deleteByProductId: string[];
};

/**
 * Turns products fetched once per channel and language into Algolia writes. Each index gets only
 * data fetched in its channel's context, so pricing and stock are right for every index. A language
 * index gets the same records as its channel's default index, translated.
 *
 * Every variant the run knows about (fetched in any channel, or reported deleted by a webhook) that
 * isn't visible in a channel is deleted from that channel's index. Deleting a missing objectID is a
 * no-op, so the plan is safe to apply again.
 */
export const planProductSync = ({
  requested,
  fetched,
  indexNamePrefix,
  enabledKeys,
  purchasability,
  now,
}: {
  requested: Array<{ id: string; deletedVariantIds: string[] }>;
  /** Per channel: the default index's fetch, and one per language index (`languageCode`). */
  fetched: Array<{
    channel: SyncChannel;
    languageCode?: LanguageCodeEnum | null;
    products: SyncProduct[];
  }>;
  indexNamePrefix: string | undefined;
  enabledKeys: string[];
  purchasability: VariantsPurchasability | undefined;
  now: Date;
}): ProductSyncPlan => {
  const plan: ProductSyncPlan = { save: {}, delete: {}, deleteByProductId: [] };

  for (const { id: productId, deletedVariantIds } of requested) {
    const fetchedPerChannel = fetched.map(({ channel, languageCode, products }) => ({
      channel,
      languageCode,
      product: products.find((product) => product.id === productId),
    }));
    const knownVariantIds = new Set([
      ...deletedVariantIds,
      ...fetchedPerChannel.flatMap(({ product }) => product?.variants?.map((v) => v.id) ?? []),
    ]);

    if (knownVariantIds.size === 0) {
      if (fetchedPerChannel.every(({ product }) => !product)) {
        plan.deleteByProductId.push(productId);
      }
      continue;
    }

    for (const { channel, languageCode, product } of fetchedPerChannel) {
      const indexName = channelListingToAlgoliaIndexId({ channel }, indexNamePrefix, languageCode);
      const visibleVariants = (product?.variants ?? []).filter((variant) =>
        isVariantVisibleInChannel({
          productVariant: variant,
          channelSlug: channel.slug,
          purchasability,
          now,
        }),
      );
      const visibleIds = new Set(visibleVariants.map((variant) => variant.id));

      if (visibleVariants.length > 0) {
        (plan.save[indexName] ??= []).push(
          ...visibleVariants.map((variant) =>
            productAndVariantToAlgolia({ variant, channel: channel.slug, enabledKeys }),
          ),
        );
      }

      const hidden = [...knownVariantIds].filter((variantId) => !visibleIds.has(variantId));

      if (hidden.length > 0) {
        (plan.delete[indexName] ??= []).push(
          ...hidden.map((variantId) =>
            productAndVariantToObjectID({ id: variantId, product: { id: productId } }),
          ),
        );
      }
    }
  }

  return plan;
};
