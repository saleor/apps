import { AppProblemsReporter } from "@saleor/app-problems";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PROBLEM_KEYS, SearchProblemReporter } from "./search-problem-reporter";

const ok = (value: unknown) => ({ isErr: () => false, value });
const err = (error: unknown) => ({ isErr: () => true, error });

vi.mock("@saleor/app-problems", () => {
  return {
    AppProblemsReporter: vi.fn(),
  };
});

vi.mock("../../lib/logger", () => ({
  createLogger: () => ({
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
    debug: vi.fn(),
  }),
}));

const mockReportProblem = vi.fn();
const mockClearProblems = vi.fn();

const mockMutation = vi.fn();
const mockQuery = vi.fn();

describe("SearchProblemReporter", () => {
  const mockClient = {
    mutation: mockMutation,
    query: mockQuery,
  } as never;

  beforeEach(() => {
    vi.clearAllMocks();
    mockReportProblem.mockReset();
    mockClearProblems.mockReset();
    mockMutation.mockReset();
    mockMutation.mockReturnValue({ toPromise: () => Promise.resolve({ data: {} }) });
    mockQuery.mockReturnValue({
      toPromise: () => Promise.resolve({ data: { app: { webhooks: [{ id: "webhook-1" }] } } }),
    });
    vi.mocked(AppProblemsReporter).mockImplementation(
      () =>
        ({
          reportProblem: mockReportProblem,
          clearProblems: mockClearProblems,
        }) as unknown as AppProblemsReporter,
    );
  });

  describe("reportAuthErrorAndDisableWebhooks", () => {
    it("calls reportProblem with correct key and message including webhooks notice", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.reportAuthErrorAndDisableWebhooks("app-id");

      expect(mockReportProblem).toHaveBeenCalledWith({
        key: "algolia-auth-error",
        criticalThreshold: 1,
        message:
          "Algolia API key is invalid or expired. Product indexing will fail until valid credentials are configured. The app's webhooks were turned off. Update your Algolia credentials in the Search App settings to turn them back on.",
      });
    });

    it("disables the app's own webhooks instead of deactivating the app", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.reportAuthErrorAndDisableWebhooks("app-id");

      expect(mockMutation).toHaveBeenCalledWith(
        expect.objectContaining({
          definitions: expect.arrayContaining([
            expect.objectContaining({
              name: expect.objectContaining({ value: "DisableWebhook" }),
            }),
          ]),
        }),
        { id: "webhook-1" },
      );
      expect(mockMutation).toHaveBeenCalledTimes(1);
    });

    it("does not throw when reportProblem returns error result", async () => {
      mockReportProblem.mockResolvedValue(err(new Error("network error")));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(reporter.reportAuthErrorAndDisableWebhooks("app-id")).resolves.toBeUndefined();
    });

    it("does not throw when reportProblem throws (e.g. older Saleor API)", async () => {
      mockReportProblem.mockRejectedValue(new Error("API not available"));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(reporter.reportAuthErrorAndDisableWebhooks("app-id")).resolves.toBeUndefined();
    });

    it("does not throw when disabling webhooks fails", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      mockQuery.mockReturnValue({
        toPromise: () => Promise.resolve({ error: new Error("permission denied") }),
      });
      const reporter = new SearchProblemReporter(mockClient);

      await expect(reporter.reportAuthErrorAndDisableWebhooks("app-id")).resolves.toBeUndefined();
      expect(mockMutation).not.toHaveBeenCalled();
    });
  });

  describe("reportRecordTooLarge", () => {
    it("calls reportProblem with product variant context", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.reportRecordTooLarge({
        type: "product_variant",
        productId: "prod-123",
        variantId: "var-456",
      });

      expect(mockReportProblem).toHaveBeenCalledWith({
        key: "algolia-record-too-large",
        message: expect.stringContaining("Product variant var-456"),
      });
    });

    it("calls reportProblem with category context", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.reportRecordTooLarge({ type: "category", categoryId: "cat-789" });

      expect(mockReportProblem).toHaveBeenCalledWith({
        key: "algolia-record-too-large",
        message: expect.stringContaining("Category cat-789"),
      });
    });

    it("does not throw when reportProblem returns error result", async () => {
      mockReportProblem.mockResolvedValue(err(new Error("network error")));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(
        reporter.reportRecordTooLarge({
          type: "product_variant",
          productId: "prod-123",
          variantId: "var-456",
        }),
      ).resolves.toBeUndefined();
    });

    it("does not throw when reportProblem throws (e.g. older Saleor API)", async () => {
      mockReportProblem.mockRejectedValue(new Error("API not available"));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(
        reporter.reportRecordTooLarge({
          type: "product_variant",
          productId: "prod-123",
          variantId: "var-456",
        }),
      ).resolves.toBeUndefined();
    });
  });

  describe("reportIndexSetupFailed", () => {
    it("calls reportProblem with correct key and message", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.reportIndexSetupFailed();

      expect(mockReportProblem).toHaveBeenCalledWith({
        key: "algolia-index-setup-failed",
        criticalThreshold: 1,
        message: expect.stringContaining("Failed to update Algolia index settings"),
      });
    });
  });

  describe("reportBulkSyncFailed", () => {
    it("reports a critical problem scoped to the entity type", async () => {
      mockReportProblem.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.reportBulkSyncFailed("PRODUCT");

      expect(mockReportProblem).toHaveBeenCalledWith({
        key: "algolia-bulk-sync-failed:product",
        criticalThreshold: 1,
        message: expect.stringContaining("Syncing all products to Algolia failed"),
      });
    });

    it("does not throw when reportProblem returns error result", async () => {
      mockReportProblem.mockResolvedValue(err(new Error("network error")));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(reporter.reportBulkSyncFailed("PAGE")).resolves.toBeUndefined();
    });
  });

  describe("clearBulkSyncFailed", () => {
    it("clears only the key of that entity type", async () => {
      mockClearProblems.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.clearBulkSyncFailed("CATEGORY");

      expect(mockClearProblems).toHaveBeenCalledWith(["algolia-bulk-sync-failed:category"]);
    });
  });

  describe("clearAuthProblems", () => {
    it("clears auth and index setup problem keys", async () => {
      mockClearProblems.mockResolvedValue(ok(undefined));
      const reporter = new SearchProblemReporter(mockClient);

      await reporter.clearAuthProblems();

      expect(mockClearProblems).toHaveBeenCalledWith([
        "algolia-auth-error",
        "algolia-index-setup-failed",
      ]);
    });

    it("does not throw when clearProblems returns error result", async () => {
      mockClearProblems.mockResolvedValue(err(new Error("network error")));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(reporter.clearAuthProblems()).resolves.toBeUndefined();
    });

    it("does not throw when clearProblems throws (e.g. older Saleor API)", async () => {
      mockClearProblems.mockRejectedValue(new Error("API not available"));
      const reporter = new SearchProblemReporter(mockClient);

      await expect(reporter.clearAuthProblems()).resolves.toBeUndefined();
    });
  });
});

describe("PROBLEM_KEYS", () => {
  it("has correct key values", () => {
    expect(PROBLEM_KEYS.algoliaAuthError).toBe("algolia-auth-error");
    expect(PROBLEM_KEYS.algoliaRecordTooLarge).toBe("algolia-record-too-large");
    expect(PROBLEM_KEYS.algoliaIndexSetupFailed).toBe("algolia-index-setup-failed");
  });
});
