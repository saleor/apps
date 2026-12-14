import { type NextAppRouterWebhookHandler } from "@saleor/app-sdk/handlers/next-app-router";

import { type TranslationWebhookPayloadFragment } from "../../../generated/graphql";
import { createLogger } from "../../lib/logger";
import { loggerContext } from "../../lib/logger-context";
import { type DirtyEntity, type SyncQueueRepository } from "./sync-queue-repository";
import { translationToQueue } from "./translation-fan-out";

const logger = createLogger("syncQueueWebhookHandler");

type Id = { id: string };

/** Which entity each webhook marks dirty. Variant events rebuild their whole product. */
export const toEntity = {
  product: ({ product }: { product?: Id | null }): DirtyEntity | null =>
    product ? { type: "PRODUCT", id: product.id } : null,
  deletedProduct: ({
    product,
  }: {
    product?: (Id & { variants?: Id[] | null }) | null;
  }): DirtyEntity | null =>
    product
      ? {
          type: "PRODUCT",
          id: product.id,
          deletedVariantIds: product.variants?.map((variant) => variant.id) ?? [],
        }
      : null,
  variant: ({ productVariant }: { productVariant?: { product: Id } | null }): DirtyEntity | null =>
    productVariant ? { type: "PRODUCT", id: productVariant.product.id } : null,
  deletedVariant: ({
    productVariant,
  }: {
    productVariant?: (Id & { product: Id }) | null;
  }): DirtyEntity | null =>
    productVariant
      ? { type: "PRODUCT", id: productVariant.product.id, deletedVariantIds: [productVariant.id] }
      : null,
  category: ({ category }: { category?: Id | null }): DirtyEntity | null =>
    category ? { type: "CATEGORY", id: category.id } : null,
  page: ({ page }: { page?: Id | null }): DirtyEntity | null =>
    page ? { type: "PAGE", id: page.id } : null,
};

/**
 * `TRANSLATION_CREATED` and `TRANSLATION_UPDATED`. A translation of a shared entity (category,
 * collection, attribute) writes one fan-out row instead of a row per affected product, so the
 * handler answers fast for any catalog size; the worker expands it. Translations of things the app
 * doesn't index are acknowledged and ignored.
 */
export const createTranslationWebhookHandler =
  (
    repository: Pick<SyncQueueRepository, "markManyDirty" | "markFanOut">,
  ): NextAppRouterWebhookHandler<{ translation?: TranslationWebhookPayloadFragment | null }> =>
  async (_req, { authData, payload, event, schemaVersion }) => {
    loggerContext.setSaleorVersion(schemaVersion);

    const writes = translationToQueue(payload.translation);

    if (!writes) {
      logger.info("Translation of something the app doesn't index, skipping", {
        event,
        translationType: payload.translation?.__typename,
      });

      return new Response(null, { status: 200 });
    }

    const tenant = { saleorApiUrl: authData.saleorApiUrl, appId: authData.appId };
    const results = [
      await repository.markManyDirty({ ...tenant, entities: writes.dirty }),
      ...(await Promise.all(
        writes.fanOut.map((source) => repository.markFanOut({ ...tenant, source })),
      )),
    ];
    const failed = results.find((result) => result.isErr());

    if (failed?.isErr()) {
      logger.warn("Failed to record the change, Saleor will retry", { event, error: failed.error });

      return new Response("Failed to record the change", { status: 500 });
    }

    logger.info("Webhook change queued", {
      event,
      translationType: payload.translation?.__typename,
      saleorApiUrl: authData.saleorApiUrl,
    });

    return new Response(null, { status: 202 });
  };

/**
 * Webhooks only record what changed; the sync worker reads the current state from Saleor and
 * updates Algolia (docs/architecture.md). Answering fast frees Saleor's worker. A failed write
 * answers 500, so Saleor retries the delivery.
 */
export const createSyncQueueWebhookHandler =
  <TPayload>(
    repository: Pick<SyncQueueRepository, "markDirty">,
    getEntity: (payload: TPayload) => DirtyEntity | null,
  ): NextAppRouterWebhookHandler<TPayload> =>
  async (_req, { authData, payload, event, schemaVersion }) => {
    loggerContext.setSaleorVersion(schemaVersion);

    const entity = getEntity(payload);

    if (!entity) {
      logger.warn("Webhook payload has no entity, skipping", { event });

      return new Response(null, { status: 200 });
    }

    const result = await repository.markDirty({
      saleorApiUrl: authData.saleorApiUrl,
      appId: authData.appId,
      entity,
    });

    if (result.isErr()) {
      logger.warn("Failed to record the change, Saleor will retry", { event, error: result.error });

      return new Response("Failed to record the change", { status: 500 });
    }

    // One line per delivery, so traffic per store and event can be counted from logs
    logger.info("Webhook change queued", {
      event,
      entityType: entity.type,
      saleorApiUrl: authData.saleorApiUrl,
    });

    return new Response(null, { status: 202 });
  };
