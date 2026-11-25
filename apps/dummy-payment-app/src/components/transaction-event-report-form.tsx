import { Callout, StatusLabel } from "@saleor/apps-ui-next";
import { Box, Button, Checkbox, Combobox, Input, Text } from "@saleor/macaw-ui";
import React from "react";

import { TransactionEventTypeEnum, type TransactionFragment } from "@/generated/graphql";
import { TransactionPspFinder } from "@/modules/transaction/transaction-psp-finder";
import { trpcClient } from "@/trpc-client";

interface EventReporterOption {
  label: TransactionEventTypeEnum;
  value: TransactionEventTypeEnum;
}

interface TransactionEventReportFormProps {
  transaction: Pick<TransactionFragment, "id" | "events" | "chargedAmount">;
  /** Pre-filled amount value (e.g. order total). Defaults to empty. */
  defaultAmount?: string;
  /** Currency shown next to the amount input. Falls back to the transaction's charged amount currency. */
  currency?: string;
  /** Called after an event was successfully reported, e.g. to refetch data. */
  onReported?: () => void;
  /** Stack every field in one column, for the narrow order widget. */
  compact?: boolean;
}

/**
 * Shared form for reporting a single transaction event via Saleor's
 * `transactionEventReport` mutation. Used both by the full-page transaction
 * details view and the order-details widget.
 */
export const TransactionEventReportForm = ({
  transaction,
  defaultAmount = "",
  currency,
  onReported,
  compact = false,
}: TransactionEventReportFormProps) => {
  const [eventType, setEventType] = React.useState<EventReporterOption>({
    label: TransactionEventTypeEnum.ChargeSuccess,
    value: TransactionEventTypeEnum.ChargeSuccess,
  });
  const [amount, setAmount] = React.useState(defaultAmount);
  const [sendNullAmount, setSendNullAmount] = React.useState(false);
  const [generateNewPspReference, setGenerateNewPspReference] = React.useState(false);
  const [otherError, setOtherError] = React.useState<string | null>(null);

  const mutation = trpcClient.transactionReporter.reportEvent.useMutation();
  const isLoading = mutation.isLoading;

  const handleReportEvent = async () => {
    setOtherError(null);
    const pspFinder = new TransactionPspFinder();

    try {
      const parsedAmount = sendNullAmount ? null : parseFloat(amount);

      if (!sendNullAmount && Number.isNaN(parsedAmount as number)) {
        setOtherError("Enter an amount, or send no amount.");

        return;
      }

      let pspReference: string | undefined;

      if (!generateNewPspReference) {
        pspReference = pspFinder.findLastPspReference(transaction) || undefined;

        if (!pspReference) {
          setOtherError(
            "The transaction has no PSP reference. Turn on “Generate a new PSP reference”.",
          );

          return;
        }
      }

      await mutation.mutateAsync({
        id: transaction.id,
        amount: parsedAmount,
        type: eventType.value,
        pspReference,
      });

      onReported?.();
    } catch {
      // `mutation.error` holds the message and is rendered below.
    }
  };

  const errorMessage = otherError ?? mutation.error?.message;

  return (
    <Box display="flex" flexDirection="column" gap={4}>
      <Box
        display="grid"
        gridTemplateColumns={compact ? 1 : { mobile: 1, desktop: 2 }}
        gap={4}
        alignItems="start"
      >
        <Combobox
          label="Event type"
          options={Object.values(TransactionEventTypeEnum).map((value) => ({
            label: value,
            value,
          }))}
          value={eventType}
          onChange={(val) => setEventType(val as EventReporterOption)}
        />
        <Input
          type="number"
          label="Amount"
          value={sendNullAmount ? "" : amount}
          onChange={(e) => setAmount(e.target.value)}
          disabled={sendNullAmount}
          endAdornment={
            <Text size={2} color="default2">
              {currency ?? transaction.chargedAmount.currency}
            </Text>
          }
        />
      </Box>
      <Box display="flex" flexDirection="column" gap={2}>
        <Checkbox
          checked={sendNullAmount}
          onCheckedChange={(checked) => setSendNullAmount(checked === true)}
        >
          <Text size={2}>Send no amount (null)</Text>
        </Checkbox>
        <Checkbox
          checked={generateNewPspReference}
          onCheckedChange={(checked) => setGenerateNewPspReference(checked === true)}
        >
          <Text size={2}>Generate a new PSP reference instead of reusing the last one</Text>
        </Checkbox>
      </Box>
      {errorMessage && (
        <Callout type="error" title="Event not reported">
          <Text size={2}>{errorMessage}</Text>
        </Callout>
      )}
      <Box display="flex" alignItems="center" gap={3}>
        <Button size="small" disabled={isLoading} onClick={handleReportEvent}>
          Report event
        </Button>
        {mutation.data && !errorMessage && (
          <StatusLabel tone={mutation.data.alreadyProcessed ? "warning" : "success"}>
            {mutation.data.alreadyProcessed ? "Already reported before" : "Reported"}
          </StatusLabel>
        )}
      </Box>
    </Box>
  );
};
