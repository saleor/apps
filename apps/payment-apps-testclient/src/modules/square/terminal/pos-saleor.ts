import { ClientError, request } from "graphql-request";
import { z } from "zod";

import { graphql } from "@/graphql/gql";
import { saleorRequestHeaders } from "@/lib/saleor-request-headers";

import { type TerminalState } from "./test-session";

/*
 * The POS backend side of Square Terminal payments. Saleor authenticates these calls with the POS
 * app's token and forwards them to Square Terminal, which only accepts allowlisted POS apps.
 */
const TerminalInitializeMutation = graphql(`
  mutation TerminalTransactionInitialize(
    $checkoutId: ID!
    $paymentGatewayId: String!
    $data: JSON
    $idempotencyKey: String
  ) {
    transactionInitialize(
      id: $checkoutId
      action: CHARGE
      idempotencyKey: $idempotencyKey
      paymentGateway: { id: $paymentGatewayId, data: $data }
    ) {
      transaction {
        id
      }
      transactionEvent {
        type
        message
      }
      data
      errors {
        code
        message
      }
    }
  }
`);

const TerminalProcessMutation = graphql(`
  mutation TerminalTransactionProcess($transactionId: ID!, $data: JSON) {
    transactionProcess(id: $transactionId, data: $data) {
      transaction {
        id
      }
      transactionEvent {
        type
        message
      }
      data
      errors {
        code
        message
      }
    }
  }
`);

const terminalStatuses = [
  "PENDING",
  "IN_PROGRESS",
  "CANCEL_REQUESTED",
  "COMPLETED",
  "CANCELED",
  "RECONCILIATION_NEEDED",
] as const;

// `data` Square Terminal returns; absent when Saleor answers a final transaction itself.
const SessionDataSchema = z
  .object({
    terminalCheckoutId: z.string().optional(),
    status: z.enum(terminalStatuses).optional(),
    message: z.string().optional(),
    code: z.string().optional(),
    pollUseful: z.boolean().optional(),
    operatorActionRequired: z.boolean().optional(),
  })
  .nullable()
  .catch(null);

type SessionResult = {
  transaction: { id: string } | null;
  transactionEvent: { type: string | null; message: string } | null;
  data: unknown;
  errors: ReadonlyArray<{ code: string; message: string | null }>;
};

export class TerminalRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}

/** Maps a Saleor session response to the state the payment page shows. */
export function terminalStateFromSession(result: SessionResult, checkoutId: string): TerminalState {
  const error = result.errors[0];

  if (error) throw new TerminalRequestError(error.message ?? error.code, 400, error.code);

  if (!result.transaction) {
    throw new TerminalRequestError("Saleor did not return a transaction.", 502);
  }

  const data = SessionDataSchema.parse(result.data);
  const eventType = result.transactionEvent?.type;

  // Square Terminal refused the payment before anything started, so nothing can be polled.
  if (eventType === "CHARGE_FAILURE" && data?.code && !data.status) {
    throw new TerminalRequestError(
      data.message ?? "Terminal payment was rejected.",
      409,
      data.code,
    );
  }

  const status =
    data?.status ??
    (eventType === "CHARGE_SUCCESS"
      ? "COMPLETED"
      : eventType === "CHARGE_FAILURE"
      ? "CANCELED"
      : "PENDING");

  return {
    saleorTransactionId: result.transaction.id,
    terminalCheckoutId: data?.terminalCheckoutId,
    checkoutId,
    status,
    message: data?.message ?? result.transactionEvent?.message,
    pollUseful: data?.pollUseful ?? (status !== "COMPLETED" && status !== "CANCELED"),
    operatorActionRequired: data?.operatorActionRequired ?? false,
    code: data?.code,
  };
}

const headers = (token: string) => ({ ...saleorRequestHeaders, Authorization: `Bearer ${token}` });

/** Turns transport and GraphQL failures into a message staff can act on. */
async function callSaleor<T>(send: () => Promise<T>) {
  try {
    return await send();
  } catch (error) {
    const graphqlError =
      error instanceof ClientError ? error.response.errors?.[0]?.message : undefined;

    throw new TerminalRequestError(
      graphqlError ??
        "Saleor did not return a readable response. Check the Saleor API URL and the POS app token.",
      502,
    );
  }
}

export async function startTerminalPayment(args: {
  saleorApiUrl: URL;
  token: string;
  gatewayId: string;
  checkoutId: string;
  idempotencyKey: string;
  data: Record<string, unknown>;
}) {
  const { transactionInitialize } = await callSaleor(() =>
    request(
      args.saleorApiUrl.href,
      TerminalInitializeMutation,
      {
        checkoutId: args.checkoutId,
        paymentGatewayId: args.gatewayId,
        data: args.data,
        idempotencyKey: args.idempotencyKey,
      },
      headers(args.token),
    ),
  );

  if (!transactionInitialize) throw new TerminalRequestError("Saleor returned no result.", 502);

  return terminalStateFromSession(transactionInitialize, args.checkoutId);
}

export async function processTerminalPayment(args: {
  saleorApiUrl: URL;
  token: string;
  transactionId: string;
  checkoutId: string;
  action: "STATUS" | "CANCEL";
}) {
  const { transactionProcess } = await callSaleor(() =>
    request(
      args.saleorApiUrl.href,
      TerminalProcessMutation,
      { transactionId: args.transactionId, data: { action: args.action } },
      headers(args.token),
    ),
  );

  if (!transactionProcess) throw new TerminalRequestError("Saleor returned no result.", 502);

  return terminalStateFromSession(transactionProcess, args.checkoutId);
}
