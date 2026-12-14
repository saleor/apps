// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  isTerminalConfigured,
  posAppToken,
  terminalAppIdentifier,
  validateSaleorUrl,
} from "./server-config";

afterEach(() => vi.unstubAllEnvs());

describe("staff test client server boundary", () => {
  it("allows HTTPS and local Saleor GraphQL URLs", () => {
    expect(validateSaleorUrl("https://example.saleor.cloud/graphql/").href).toBe(
      "https://example.saleor.cloud/graphql/",
    );
    expect(validateSaleorUrl("http://localhost:8000/graphql/").href).toBe(
      "http://localhost:8000/graphql/",
    );
  });

  it("rejects unsafe or non-GraphQL Saleor URLs", () => {
    expect(() => validateSaleorUrl("http://example.com/graphql/")).toThrow("HTTPS");
    expect(() => validateSaleorUrl("https://example.com/api/")).toThrow("/graphql/");
  });

  it.each([undefined, "", "   "])("is not configured without a POS app token (%s)", (token) => {
    vi.stubEnv("TERMINAL_POS_APP_TOKEN", token);

    expect(isTerminalConfigured()).toBe(false);
    expect(() => posAppToken()).toThrow("TERMINAL_POS_APP_TOKEN is not configured.");
  });

  it("uses the POS app token and Square Terminal's default gateway ID", () => {
    vi.stubEnv("TERMINAL_POS_APP_TOKEN", "pos-app-token");
    vi.stubEnv("TERMINAL_APP_IDENTIFIER", "");

    expect(isTerminalConfigured()).toBe(true);
    expect(posAppToken()).toBe("pos-app-token");
    expect(terminalAppIdentifier()).toBe("saleor.app.square.terminal");
  });
});
