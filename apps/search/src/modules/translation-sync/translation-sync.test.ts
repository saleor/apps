import { describe, expect, it, vi } from "vitest";

import { planTranslationWebhooks } from "./translation-sync";

vi.mock("../../../webhooks", () => {
  const definition = (name: string, path: string) => ({
    name,
    getWebhookManifest: (baseUrl: string) => ({
      name,
      targetUrl: `${baseUrl}/${path}`,
      asyncEvents: [name],
      isActive: false,
    }),
  });

  return {
    translationWebhooks: [
      definition("TRANSLATION_CREATED webhook", "api/webhooks/saleor/translation_created"),
      definition("TRANSLATION_UPDATED webhook", "api/webhooks/saleor/translation_updated"),
    ],
  };
});

const productUpdated = {
  name: "PRODUCT_UPDATED webhook",
  isActive: true,
  targetUrl: "https://search.example/api/webhooks/saleor/product_updated",
};

describe("planTranslationWebhooks", () => {
  it("registers nothing for an installation without the permission", () => {
    expect(
      planTranslationWebhooks({
        permissions: [{ code: "MANAGE_PRODUCTS" }],
        webhooks: [productUpdated],
      }),
    ).toStrictEqual({ status: { hasPermission: false, hasWebhooks: false }, toCreate: [] });
  });

  it("registers both webhooks once the permission is granted, active like the others", () => {
    const { status, toCreate } = planTranslationWebhooks({
      permissions: [{ code: "MANAGE_TRANSLATIONS" }],
      webhooks: [productUpdated],
    });

    expect(status).toStrictEqual({ hasPermission: true, hasWebhooks: false });
    expect(toCreate.map(({ targetUrl, isActive }) => [targetUrl, isActive])).toStrictEqual([
      ["https://search.example/api/webhooks/saleor/translation_created", true],
      ["https://search.example/api/webhooks/saleor/translation_updated", true],
    ]);
  });

  it("is done when the installation already has them, as new installations do", () => {
    expect(
      planTranslationWebhooks({
        permissions: [{ code: "MANAGE_TRANSLATIONS" }],
        webhooks: [
          productUpdated,
          { ...productUpdated, name: "TRANSLATION_CREATED webhook" },
          { ...productUpdated, name: "TRANSLATION_UPDATED webhook" },
        ],
      }),
    ).toStrictEqual({ status: { hasPermission: true, hasWebhooks: true }, toCreate: [] });
  });
});
