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
 * Turns products fetched once per channel into Algolia writes. Each channel's index gets only data
 * fetched in that channel's context, so pricing and stock are right for every index.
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
  fetched: Array<{ channel: SyncChannel; products: SyncProduct[] }>;
  indexNamePrefix: string | undefined;
  enabledKeys: string[];
  purchasability: VariantsPurchasability | undefined;
  now: Date;
}): ProductSyncPlan => {
  const plan: ProductSyncPlan = { save: {}, delete: {}, deleteByProductId: [] };

  for (const { id: productId, deletedVariantIds } of requested) {
    const fetchedPerChannel = fetched.map(({ channel, products }) => ({
      channel,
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

    for (const { channel, product } of fetchedPerChannel) {
      const indexName = channelListingToAlgoliaIndexId({ channel }, indexNamePrefix);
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
