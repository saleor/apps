import { err, ok } from "neverthrow";
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { type SyncQueueRepository, SyncQueueWriteError } from "./sync-queue-repository";
import { createSyncQueueWebhookHandler, toEntity } from "./sync-queue-webhook-handler";

const logger = vi.hoisted(() => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }));

vi.mock("../../lib/logger", () => ({ createLogger: () => logger }));

const authData = {
  appId: "app-id",
  token: "t",
  saleorApiUrl: "https://shop.saleor.cloud/graphql/",
};

const call = (repository: Pick<SyncQueueRepository, "markDirty">, payload: unknown) =>
  createSyncQueueWebhookHandler(repository, toEntity.product)(
    new NextRequest("http://localhost/api/webhooks/saleor/product_updated"),
    { authData, payload, event: "product_updated", schemaVersion: [3, 22] } as never,
  );

describe("createSyncQueueWebhookHandler", () => {
  it("records the change for the webhook's installation and answers 202", async () => {
    const markDirty = vi.fn().mockResolvedValue(ok(undefined));

    const response = await call({ markDirty }, { product: { id: "p1" } });

    expect(response.status).toBe(202);
    expect(markDirty).toHaveBeenCalledExactlyOnceWith({
      saleorApiUrl: authData.saleorApiUrl,
      appId: authData.appId,
      entity: { type: "PRODUCT", id: "p1" },
    });
    expect(logger.info).toHaveBeenCalledWith("Webhook change queued", {
      event: "product_updated",
      entityType: "PRODUCT",
      saleorApiUrl: authData.saleorApiUrl,
    });
  });

  it("answers 500 when the change can't be recorded, so Saleor retries the delivery", async () => {
    const markDirty = vi.fn().mockResolvedValue(err(new SyncQueueWriteError("down")));

    expect((await call({ markDirty }, { product: { id: "p1" } })).status).toBe(500);
  });

  it("acknowledges a payload without the entity, which no retry would fix", async () => {
    const markDirty = vi.fn();

    expect((await call({ markDirty }, { product: null })).status).toBe(200);
    expect(markDirty).not.toHaveBeenCalled();
  });
});

describe("toEntity", () => {
  const variant = { productVariant: { id: "v1", product: { id: "p1" } } };

  it.each([
    ["product", toEntity.product({ product: { id: "p1" } }), { type: "PRODUCT", id: "p1" }],
    [
      "deleted product",
      toEntity.deletedProduct({ product: { id: "p1", variants: [{ id: "v1" }, { id: "v2" }] } }),
      { type: "PRODUCT", id: "p1", deletedVariantIds: ["v1", "v2"] },
    ],
    ["variant", toEntity.variant(variant), { type: "PRODUCT", id: "p1" }],
    [
      "deleted variant",
      toEntity.deletedVariant(variant),
      { type: "PRODUCT", id: "p1", deletedVariantIds: ["v1"] },
    ],
    ["category", toEntity.category({ category: { id: "c1" } }), { type: "CATEGORY", id: "c1" }],
    ["page", toEntity.page({ page: { id: "pg1" } }), { type: "PAGE", id: "pg1" }],
  ])("maps a %s event", (_name, actual, expected) => {
    expect(actual).toStrictEqual(expected);
  });
});
