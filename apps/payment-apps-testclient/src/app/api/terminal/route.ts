import { NextResponse } from "next/server";

import {
  processTerminalPayment,
  startTerminalPayment,
  TerminalRequestError,
} from "@/modules/square/terminal/pos-saleor";
import {
  isTerminalConfigured,
  posAppToken,
  terminalAppIdentifier,
  validateSaleorUrl,
} from "@/modules/square/terminal/server-config";

// Square Terminal's payment data contract, sent in transactionInitialize.
const TERMINAL_CONTRACT_VERSION = "saleor.app.square.terminal.v1";

const optionalText = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

export async function POST(request: Request) {
  if (!isTerminalConfigured())
    return NextResponse.json(
      { error: "Square Terminal is not configured on this test client." },
      { status: 503 },
    );
  try {
    const input = (await request.json()) as Record<string, unknown>;
    const actorId = optionalText(input.actorId);
    const checkoutId = optionalText(input.checkoutId);
    const action = input.action;

    if (!actorId) throw new Error("Actor id is required.");
    if (!checkoutId) throw new Error("Checkout id is required.");
    if (action !== "start" && action !== "status" && action !== "cancel") {
      throw new Error("Unsupported terminal action.");
    }

    const saleorApiUrl = validateSaleorUrl(input.saleorApiUrl);
    const token = posAppToken();

    if (action === "start") {
      const idempotencyKey = optionalText(input.attemptId);

      if (!idempotencyKey) throw new Error("Attempt id is required.");
      const associateId = optionalText(input.associateId);
      const squareTeamMemberId = optionalText(input.squareTeamMemberId);
      const reference = optionalText(input.reference);

      return NextResponse.json(
        await startTerminalPayment({
          saleorApiUrl,
          token,
          gatewayId: terminalAppIdentifier(),
          checkoutId,
          // The same key makes Saleor reuse the transaction, so a retry never starts a second payment.
          idempotencyKey,
          data: {
            version: TERMINAL_CONTRACT_VERSION,
            locationId: input.locationId,
            deviceId: input.deviceId,
            actor: { id: actorId },
            ...(associateId
              ? {
                  associate: {
                    id: associateId,
                    ...(squareTeamMemberId ? { squareTeamMemberId } : {}),
                  },
                }
              : {}),
            ...(reference ? { reference } : {}),
          },
        }),
      );
    }

    const transactionId = optionalText(input.saleorTransactionId);

    if (!transactionId) throw new Error("Saleor transaction id is required.");

    return NextResponse.json(
      await processTerminalPayment({
        saleorApiUrl,
        token,
        transactionId,
        checkoutId,
        action: action === "cancel" ? "CANCEL" : "STATUS",
      }),
    );
  } catch (error) {
    if (error instanceof TerminalRequestError) {
      return NextResponse.json(
        { error: error.message, ...(error.code ? { code: error.code } : {}) },
        { status: error.status },
      );
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid request." },
      { status: 400 },
    );
  }
}
