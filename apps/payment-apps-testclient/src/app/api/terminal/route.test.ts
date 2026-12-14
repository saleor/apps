import { request } from "graphql-request";
import { afterEach, describe, expect, it, vi } from "vitest";

import { isTerminalConfigured } from "@/modules/square/terminal/server-config";

import { POST } from "./route";

vi.mock("graphql-request", async (importOriginal) => ({
  ...(await importOriginal<typeof import("graphql-request")>()),
  request: vi.fn(),
}));
vi.mock("@/modules/square/terminal/server-config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/square/terminal/server-config")>()),
  isTerminalConfigured: vi.fn(() => true),
  posAppToken: () => "pos-app-token",
  terminalAppIdentifier: () => "saleor.app.square.terminal",
}));

afterEach(() => {
  vi.mocked(isTerminalConfigured).mockReturnValue(true);
  vi.mocked(request).mockReset();
});

const call = (body: Record<string, unknown>) =>
  POST(
    new Request("http://localhost/api/terminal", {
      method: "POST",
      body: JSON.stringify({
        actorId: "staff-001",
        saleorApiUrl: "https://example.saleor.cloud/graphql/",
        checkoutId: "checkout-1",
        ...body,
      }),
    }),
  );
const start = () =>
  call({
    action: "start",
    attemptId: "attempt-0001",
    locationId: "location-1",
    deviceId: "device-1",
  });
const session = (overrides: Record<string, unknown>) => ({
  transaction: { id: "transaction-1" },
  transactionEvent: { type: "CHARGE_ACTION_REQUIRED", message: "" },
  data: null,
  errors: [],
  ...overrides,
});

describe("Terminal POS backend route", () => {
  it("rejects Terminal calls when the client has no POS app token", async () => {
    vi.mocked(isTerminalConfigured).mockReturnValue(false);

    expect((await start()).status).toBe(503);
    expect(request).not.toHaveBeenCalled();
  });

  it("starts the payment through Saleor with the POS app token and the attempt as the key", async () => {
    vi.mocked(request).mockResolvedValue({
      transactionInitialize: session({
        data: { terminalCheckoutId: "terminal-1", status: "PENDING", pollUseful: true },
      }),
    });

    const response = await start();

    expect(await response.json()).toStrictEqual({
      saleorTransactionId: "transaction-1",
      terminalCheckoutId: "terminal-1",
      checkoutId: "checkout-1",
      status: "PENDING",
      message: "",
      pollUseful: true,
      operatorActionRequired: false,
    });
    expect(request).toHaveBeenCalledWith(
      "https://example.saleor.cloud/graphql/",
      expect.anything(),
      {
        checkoutId: "checkout-1",
        paymentGatewayId: "saleor.app.square.terminal",
        idempotencyKey: "attempt-0001",
        data: {
          version: "saleor.app.square.terminal.v1",
          locationId: "location-1",
          deviceId: "device-1",
          actor: { id: "staff-001" },
        },
      },
      expect.objectContaining({ Authorization: "Bearer pos-app-token" }),
    );
  });

  it("passes a rejection code so the page can clear a rejected device", async () => {
    vi.mocked(request).mockResolvedValue({
      transactionInitialize: session({
        transactionEvent: { type: "CHARGE_FAILURE", message: "Device not found." },
        data: { code: "SQUARE_DEVICE_NOT_FOUND", message: "Device not found.", pollUseful: false },
      }),
    });

    const response = await start();

    expect(response.status).toBe(409);
    expect(await response.json()).toStrictEqual({
      error: "Device not found.",
      code: "SQUARE_DEVICE_NOT_FOUND",
    });
  });

  it.each([
    ["CHARGE_SUCCESS", "COMPLETED"],
    ["CHARGE_FAILURE", "CANCELED"],
  ])("reads a final %s answered by Saleor itself as %s", async (type, status) => {
    vi.mocked(request).mockResolvedValue({
      transactionProcess: session({ transactionEvent: { type, message: "" } }),
    });

    const response = await call({ action: "status", saleorTransactionId: "transaction-1" });

    expect(await response.json()).toMatchObject({ status, pollUseful: false });
    expect(vi.mocked(request).mock.calls[0]![2]).toStrictEqual({
      transactionId: "transaction-1",
      data: { action: "STATUS" },
    });
  });

  it("cancels through transactionProcess", async () => {
    vi.mocked(request).mockResolvedValue({
      transactionProcess: session({ data: { status: "CANCEL_REQUESTED", pollUseful: true } }),
    });

    await call({ action: "cancel", saleorTransactionId: "transaction-1" });

    expect(vi.mocked(request).mock.calls[0]![2]).toMatchObject({ data: { action: "CANCEL" } });
  });

  it("reports Saleor errors without a payment state", async () => {
    vi.mocked(request).mockResolvedValue({
      transactionInitialize: session({
        transaction: null,
        errors: [{ code: "NOT_FOUND", message: "Checkout not found." }],
      }),
    });

    const response = await start();

    expect(response.status).toBe(400);
    expect(await response.json()).toStrictEqual({
      error: "Checkout not found.",
      code: "NOT_FOUND",
    });
  });

  it("reports an unreadable Saleor response as a configuration problem", async () => {
    vi.mocked(request).mockRejectedValue(new SyntaxError("Unexpected token <"));

    const response = await start();

    expect(response.status).toBe(502);
    expect((await response.json()).error).toContain("Saleor API URL and the POS app token");
  });

  it("requires the Saleor transaction for status checks", async () => {
    const response = await call({ action: "status" });

    expect(response.status).toBe(400);
    expect(request).not.toHaveBeenCalled();
  });
});
