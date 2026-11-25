import { Pill, type StatusTone } from "@saleor/apps-ui-next";

import { TransactionEventTypeEnum } from "@/generated/graphql";

const toneByEventType: Partial<Record<TransactionEventTypeEnum, StatusTone>> = {
  [TransactionEventTypeEnum.ChargeRequest]: "info",
  [TransactionEventTypeEnum.AuthorizationRequest]: "info",
  [TransactionEventTypeEnum.CancelRequest]: "info",
  [TransactionEventTypeEnum.RefundRequest]: "info",
  [TransactionEventTypeEnum.ChargeActionRequired]: "warning",
  [TransactionEventTypeEnum.AuthorizationActionRequired]: "warning",
  [TransactionEventTypeEnum.ChargeFailure]: "error",
  [TransactionEventTypeEnum.AuthorizationFailure]: "error",
  [TransactionEventTypeEnum.CancelFailure]: "error",
  [TransactionEventTypeEnum.RefundFailure]: "error",
  [TransactionEventTypeEnum.ChargeSuccess]: "success",
  [TransactionEventTypeEnum.AuthorizationSuccess]: "success",
  [TransactionEventTypeEnum.CancelSuccess]: "success",
  [TransactionEventTypeEnum.RefundSuccess]: "success",
};

export const transactionEventTone = (eventType: string | null | undefined): StatusTone =>
  (eventType && toneByEventType[eventType as TransactionEventTypeEnum]) || "neutral";

/** Event type as a Dashboard pill: requests info, action required warning, failures error. */
export const TransactionEventPill = ({
  eventType,
}: {
  eventType: TransactionEventTypeEnum | string | null | undefined;
}) => (
  <Pill tone={transactionEventTone(eventType)}>{eventType?.replace(/_/g, " ") ?? "UNKNOWN"}</Pill>
);
