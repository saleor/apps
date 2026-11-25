import {
  CategoriesForSyncDocument,
  CategoryIdsForBulkSyncDocument,
  PageIdsForBulkSyncDocument,
  PagesForSyncDocument,
  ProductIdsForBulkSyncDocument,
  ProductsForSyncDocument,
} from "../../../generated/graphql";
import { throwOnQueryError } from "../../lib/algolia/variants-availability";
import { planProductSync } from "./plan-product-sync";
import { type SyncContext } from "./sync-context";
import { type BulkSyncType, type DirtyEntity } from "./sync-queue-repository";

/** Saleor's connection limit. The worker reads at most this many rows per batch. */
export const SALEOR_PAGE_SIZE = 50;

type Entity<T extends DirtyEntity["type"]> = Extract<DirtyEntity, { type: T }>;

const ofType = <T extends DirtyEntity["type"]>(entities: DirtyEntity[], type: T) =>
  entities.filter((entity): entity is Entity<T> => entity.type === type);

const syncProducts = async (ctx: SyncContext, products: Entity<"PRODUCT">[], now: Date) => {
  const ids = products.map((product) => product.id);
  const fetched = [];

  // ponytail: one channel at a time keeps Saleor's rate limiter calm; parallelize if runs get slow
  for (const channel of ctx.channels) {
    const response = await ctx.apiClient
      .query(ProductsForSyncDocument, { ids, channel: channel.slug, first: ids.length })
      .toPromise();

    throwOnQueryError(response, `products in channel "${channel.slug}"`);
    fetched.push({
      channel,
      products: (response.data?.products?.edges ?? []).map(({ node }) => ({
        id: node.id,
        variants: node.variants?.map((variant) => ({ ...variant, product: node })) ?? null,
      })),
    });
  }

  const variantIds = fetched.flatMap(({ products: list }) =>
    list.flatMap((product) => product.variants?.map((variant) => variant.id) ?? []),
  );
  const purchasability =
    variantIds.length > 0 ? await ctx.fetchPurchasability([...new Set(variantIds)]) : undefined;

  const plan = planProductSync({
    requested: products.map((product) => ({
      id: product.id,
      deletedVariantIds: product.deletedVariantIds ?? [],
    })),
    fetched,
    indexNamePrefix: ctx.settings.appConfig?.indexNamePrefix,
    enabledKeys: ctx.settings.fieldsMapping.enabledAlgoliaFields,
    purchasability,
    now,
  });

  await ctx.algolia.saveGroupedByIndex(plan.save);
  await ctx.algolia.deleteGroupedByIndex(plan.delete);

  /*
   * A bulk sync also lists products that aren't in any channel. Its sweep removes their records,
   * instead of one deleteBy per product and index here.
   */
  if (ctx.bulkSyncRunId === undefined) {
    await Promise.all(plan.deleteByProductId.map((id) => ctx.algolia.deleteProduct({ id })));
  }
};

const syncCategories = async (ctx: SyncContext, categories: Entity<"CATEGORY">[]) => {
  const ids = categories.map((category) => category.id);
  const response = await ctx.apiClient
    .query(CategoriesForSyncDocument, { ids, first: ids.length })
    .toPromise();

  throwOnQueryError(response, "categories");

  const found = response.data?.categories?.edges.map(({ node }) => node) ?? [];
  const missing = ids.filter((id) => !found.some((category) => category.id === id));

  if (found.length > 0) {
    await ctx.algolia.updatedBatchCategories(found);
  }
  if (missing.length > 0) {
    await ctx.algolia.deleteCategories(missing);
  }
};

const syncPages = async (ctx: SyncContext, pages: Entity<"PAGE">[]) => {
  const allowedPageTypeIds = ctx.settings.pageTypesFilter?.pageTypeIds ?? [];

  // Page indexing is off until the merchant picks page types; don't touch (or create) the index.
  if (allowedPageTypeIds.length === 0) {
    return;
  }

  const ids = pages.map((page) => page.id);
  const response = await ctx.apiClient
    .query(PagesForSyncDocument, { ids, first: ids.length })
    .toPromise();

  throwOnQueryError(response, "pages");

  const toSave = (response.data?.pages?.edges.map(({ node }) => node) ?? []).filter((page) =>
    allowedPageTypeIds.includes(page.pageType.id),
  );
  const toDelete = ids.filter((id) => !toSave.some((page) => page.id === id));

  if (toSave.length > 0) {
    await ctx.algolia.updatedBatchPages(toSave);
  }
  if (toDelete.length > 0) {
    await ctx.algolia.deletePages(toDelete);
  }
};

/** Brings Algolia in line with what Saleor returns now for these entities. Safe to repeat. */
export const syncEntities = async (ctx: SyncContext, entities: DirtyEntity[], now: Date) => {
  const products = ofType(entities, "PRODUCT");
  const categories = ofType(entities, "CATEGORY");
  const pages = ofType(entities, "PAGE");

  if (products.length > 0) await syncProducts(ctx, products, now);
  if (categories.length > 0) await syncCategories(ctx, categories);
  if (pages.length > 0) await syncPages(ctx, pages);
};

type IdConnection =
  | {
      pageInfo: { hasNextPage: boolean; endCursor?: string | null };
      edges: Array<{ node: { id: string } }>;
    }
  | null
  | undefined;

const fetchIds = async (
  ctx: SyncContext,
  type: BulkSyncType,
  after: string | undefined,
): Promise<IdConnection> => {
  const variables = { first: SALEOR_PAGE_SIZE, after };

  switch (type) {
    case "PRODUCT": {
      const response = await ctx.apiClient
        .query(ProductIdsForBulkSyncDocument, variables)
        .toPromise();

      throwOnQueryError(response, "product IDs");

      return response.data?.products;
    }
    case "CATEGORY": {
      const response = await ctx.apiClient
        .query(CategoryIdsForBulkSyncDocument, variables)
        .toPromise();

      throwOnQueryError(response, "category IDs");

      return response.data?.categories;
    }
    case "PAGE": {
      const response = await ctx.apiClient.query(PageIdsForBulkSyncDocument, variables).toPromise();

      throwOnQueryError(response, "page IDs");

      return response.data?.pages;
    }
  }
};

/** One page of a bulk sync: the entities to sync, and the cursor of the next page if any. */
export const listBulkSyncPage = async (
  ctx: SyncContext,
  type: BulkSyncType,
  after: string | undefined,
): Promise<{ entities: DirtyEntity[]; next?: string }> => {
  const connection = await fetchIds(ctx, type, after);
  const { hasNextPage, endCursor } = connection?.pageInfo ?? {};

  return {
    entities: (connection?.edges ?? []).map(({ node }) => ({ type, id: node.id }) as DirtyEntity),
    next: hasNextPage && endCursor ? endCursor : undefined,
  };
};
