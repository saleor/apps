import { actions, useAppBridge, useWidgetAutoResize } from "@saleor/app-sdk/app-bridge";
import { Callout, iconSize, iconStrokeWidthBySize, SaleorThrobber } from "@saleor/apps-ui-next";
import { Box, Button, Combobox, Input, Text } from "@saleor/macaw-ui";
import { ChevronDown, ChevronUp, RefreshCw } from "lucide-react";
import { useRouter } from "next/router";
import React from "react";
import { v7 as uuidv7 } from "uuid";

import { TransactionEventReportForm } from "@/components/transaction-event-report-form";
import { TransactionEventTypeEnum, useOrderDetailsQuery } from "@/generated/graphql";
import {
  DEFAULT_CARD_PAYMENT_METHOD,
  DEFAULT_TRANSACTION_MESSAGE,
  DEFAULT_TRANSACTION_NAME,
} from "@/modules/transaction/transaction-defaults";
import { WidgetSection } from "@/modules/ui/widget-section";
import { type PaymentMethodDetailsInputShape } from "@/modules/validation/transaction-create";
import { trpcClient } from "@/trpc-client";

/**
 * Quick-action recipes: each creates a fresh transaction with the default card
 * payment method and immediately reports a single typed event for the order's
 * full gross total. Extend this array to add more presets.
 */
const QUICK_ACTIONS: Array<{ id: string; label: string; eventType: TransactionEventTypeEnum }> = [
  {
    id: "charge-full-total",
    label: "Charge full total",
    eventType: TransactionEventTypeEnum.ChargeSuccess,
  },
  {
    id: "authorize-full-total",
    label: "Authorize full total",
    eventType: TransactionEventTypeEnum.AuthorizationSuccess,
  },
];

type PaymentMethodType = "card" | "giftCard" | "other";

interface ComboboxOption<T extends string = string> {
  label: string;
  value: T;
}

/**
 * Gift card payment method details require Saleor 3.23+. Returns false when the
 * version cannot be determined, so we never send a field a 3.22 backend rejects.
 */
function isSaleorAtLeast323(version?: string): boolean {
  if (!version) {
    return false;
  }

  const [major, minor] = version.split(".").map((part) => parseInt(part, 10));

  if (Number.isNaN(major) || Number.isNaN(minor)) {
    return false;
  }

  return major > 3 || (major === 3 && minor >= 23);
}

const OrderDetailsWidget = () => {
  const router = useRouter();
  const { appBridge, appBridgeState } = useAppBridge();
  const rootRef = React.useRef<HTMLDivElement>(null);

  useWidgetAutoResize(rootRef);

  const orderId = router.query.orderId as string | undefined;

  const giftCardEnabled = isSaleorAtLeast323(appBridgeState?.saleorVersion);

  const [{ data, fetching, error }, refetch] = useOrderDetailsQuery({
    variables: { id: orderId ?? "" },
    pause: !orderId,
  });

  const order = data?.order;
  const totalAmount = order?.total.gross.amount;
  const currency = order?.total.gross.currency;
  const transactions = React.useMemo(() => order?.transactions ?? [], [order]);

  const createMutation = trpcClient.transactionReporter.createTransaction.useMutation();

  // --- Feedback helpers ---------------------------------------------------
  const notify = (status: "success" | "error", title: string, text?: string) =>
    appBridge?.dispatch(actions.Notification({ status, title, text }));

  const onSuccess = (title: string) => {
    notify("success", title);
    refetch({ requestPolicy: "network-only" });
    /*
     * Ask the Dashboard to refresh the order it currently has open so the
     * transaction we just created/updated shows up without a manual reload.
     */
    appBridge?.dispatch(actions.RefreshEntity());
  };

  const onError = (e: unknown) =>
    notify("error", "Operation failed", e instanceof Error ? e.message : String(e));

  // --- Precise create form state -----------------------------------------
  const [createOpen, setCreateOpen] = React.useState(false);
  const [name, setName] = React.useState(DEFAULT_TRANSACTION_NAME);
  const [message, setMessage] = React.useState(DEFAULT_TRANSACTION_MESSAGE);
  const [pspReference, setPspReference] = React.useState(() => uuidv7());

  const paymentMethodOptions: ComboboxOption<PaymentMethodType>[] = [
    { label: "Credit card", value: "card" },
    ...(giftCardEnabled ? [{ label: "Gift card", value: "giftCard" as const }] : []),
    { label: "Other", value: "other" },
  ];
  const [paymentMethodType, setPaymentMethodType] = React.useState<
    ComboboxOption<PaymentMethodType>
  >({ label: "Credit card", value: "card" });

  const [pmName, setPmName] = React.useState(DEFAULT_CARD_PAYMENT_METHOD.name);
  const [cardBrand, setCardBrand] = React.useState(DEFAULT_CARD_PAYMENT_METHOD.brand ?? "");
  const [cardLastDigits, setCardLastDigits] = React.useState(
    DEFAULT_CARD_PAYMENT_METHOD.lastDigits ?? "",
  );
  const [cardExpMonth, setCardExpMonth] = React.useState(
    String(DEFAULT_CARD_PAYMENT_METHOD.expMonth ?? ""),
  );
  const [cardExpYear, setCardExpYear] = React.useState(
    String(DEFAULT_CARD_PAYMENT_METHOD.expYear ?? ""),
  );
  const [giftCardLastChars, setGiftCardLastChars] = React.useState("");

  const buildPaymentMethodDetails = (): PaymentMethodDetailsInputShape => {
    if (paymentMethodType.value === "card") {
      return {
        card: {
          name: pmName,
          ...(cardBrand ? { brand: cardBrand } : {}),
          ...(cardLastDigits ? { lastDigits: cardLastDigits } : {}),
          ...(cardExpMonth ? { expMonth: Number(cardExpMonth) } : {}),
          ...(cardExpYear ? { expYear: Number(cardExpYear) } : {}),
        },
      };
    }

    if (paymentMethodType.value === "giftCard") {
      return {
        giftCard: {
          name: pmName,
          ...(cardBrand ? { brand: cardBrand } : {}),
          ...(giftCardLastChars ? { lastChars: giftCardLastChars } : {}),
        },
      };
    }

    return { other: { name: pmName } };
  };

  const handleQuickAction = async (action: (typeof QUICK_ACTIONS)[number]) => {
    if (!orderId || totalAmount == null) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        orderId,
        paymentMethodDetails: { card: DEFAULT_CARD_PAYMENT_METHOD },
        initialEvent: { type: action.eventType, amount: totalAmount },
      });
      onSuccess(`${action.label} — transaction created`);
    } catch (e) {
      onError(e);
    }
  };

  const handleCreate = async () => {
    if (!orderId) {
      return;
    }

    try {
      await createMutation.mutateAsync({
        orderId,
        name,
        message,
        pspReference,
        paymentMethodDetails: buildPaymentMethodDetails(),
      });
      onSuccess("Transaction created");
      setPspReference(uuidv7());
    } catch (e) {
      onError(e);
    }
  };

  // --- Existing transaction selection ------------------------------------
  const transactionOptions: ComboboxOption[] = transactions.map((t) => {
    const lastEvent = t.events[t.events.length - 1]?.type;
    const shortPsp = t.pspReference ? ` · ${t.pspReference.slice(0, 8)}` : "";

    return {
      label: `${t.name || "Transaction"}${shortPsp}${lastEvent ? ` · ${lastEvent}` : ""}`,
      value: t.id,
    };
  });
  const [selectedTransactionId, setSelectedTransactionId] = React.useState<string | undefined>();

  React.useEffect(() => {
    if (transactions.length === 0) {
      setSelectedTransactionId(undefined);

      return;
    }
    setSelectedTransactionId((current) =>
      current && transactions.some((t) => t.id === current) ? current : transactions[0].id,
    );
  }, [transactions]);

  const selectedTransaction = transactions.find((t) => t.id === selectedTransactionId);
  const selectedTransactionOption =
    transactionOptions.find((o) => o.value === selectedTransactionId) ?? null;

  // --- Render -------------------------------------------------------------
  if (!orderId) {
    return (
      <Box ref={rootRef}>
        <Callout type="error" title="Open this widget from an order's page" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box ref={rootRef}>
        <Callout type="error" title="Could not load the order">
          <Text size={2}>{error.message}</Text>
        </Callout>
      </Box>
    );
  }

  if (fetching && !order) {
    return (
      <Box ref={rootRef} display="flex" justifyContent="center" padding={2}>
        <SaleorThrobber size={iconSize.medium} />
      </Box>
    );
  }

  const amountLabel =
    totalAmount != null && currency
      ? new Intl.NumberFormat(appBridgeState?.locale, { style: "currency", currency }).format(
          totalAmount,
        )
      : "the order total";
  const isBusy = createMutation.isLoading;
  const fieldIcon = { size: iconSize.small, strokeWidth: iconStrokeWidthBySize.small };

  return (
    <Box ref={rootRef} display="flex" flexDirection="column" gap={4}>
      <WidgetSection
        title="Quick actions"
        description={`Create a transaction and report an event for ${amountLabel}.`}
      >
        <Box display="flex" gap={2} flexWrap="wrap">
          {QUICK_ACTIONS.map((action, index) => (
            <Button
              key={action.id}
              size="small"
              variant={index === 0 ? "primary" : "secondary"}
              disabled={isBusy || totalAmount == null}
              onClick={() => handleQuickAction(action)}
            >
              {action.label}
            </Button>
          ))}
        </Box>
      </WidgetSection>

      <WidgetSection
        title="Custom transaction"
        description="Set the name, PSP reference and payment method yourself."
      >
        <Box>
          <Button
            size="small"
            variant="secondary"
            icon={createOpen ? <ChevronUp {...fieldIcon} /> : <ChevronDown {...fieldIcon} />}
            onClick={() => setCreateOpen((open) => !open)}
          >
            {createOpen ? "Hide form" : "Show form"}
          </Button>
        </Box>

        {createOpen && (
          <Box display="flex" flexDirection="column" gap={3}>
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Message" value={message} onChange={(e) => setMessage(e.target.value)} />
            <Input
              label="PSP reference"
              value={pspReference}
              onChange={(e) => setPspReference(e.target.value)}
              endAdornment={
                <Button
                  variant="tertiary"
                  size="small"
                  aria-label="Generate a new PSP reference"
                  icon={<RefreshCw {...fieldIcon} />}
                  onClick={() => setPspReference(uuidv7())}
                />
              }
            />
            <Combobox
              label="Payment method"
              options={paymentMethodOptions}
              value={paymentMethodType}
              onChange={(val) => setPaymentMethodType(val as ComboboxOption<PaymentMethodType>)}
              helperText={giftCardEnabled ? undefined : "Gift card needs Saleor 3.23 or newer."}
            />
            <Input
              label="Payment method name"
              value={pmName}
              onChange={(e) => setPmName(e.target.value)}
            />

            {paymentMethodType.value === "card" && (
              <>
                <Input
                  label="Brand (optional)"
                  value={cardBrand}
                  onChange={(e) => setCardBrand(e.target.value)}
                />
                <Input
                  label="Last digits (optional)"
                  value={cardLastDigits}
                  onChange={(e) => setCardLastDigits(e.target.value)}
                />
                <Box display="grid" gridTemplateColumns={2} gap={2}>
                  <Input
                    type="number"
                    label="Exp. month"
                    value={cardExpMonth}
                    onChange={(e) => setCardExpMonth(e.target.value)}
                  />
                  <Input
                    type="number"
                    label="Exp. year"
                    value={cardExpYear}
                    onChange={(e) => setCardExpYear(e.target.value)}
                  />
                </Box>
              </>
            )}

            {paymentMethodType.value === "giftCard" && (
              <>
                <Input
                  label="Brand (optional)"
                  value={cardBrand}
                  onChange={(e) => setCardBrand(e.target.value)}
                />
                <Input
                  label="Last characters (optional)"
                  value={giftCardLastChars}
                  onChange={(e) => setGiftCardLastChars(e.target.value)}
                />
              </>
            )}

            <Box>
              <Button size="small" disabled={isBusy} onClick={handleCreate}>
                Create transaction
              </Button>
            </Box>
          </Box>
        )}
      </WidgetSection>

      <WidgetSection
        title="Report event"
        description={
          transactions.length === 0
            ? "No transactions on this order yet. Create one above."
            : "Report an event to one of this order's transactions."
        }
      >
        {transactions.length > 0 && (
          <>
            <Combobox
              label="Transaction"
              options={transactionOptions}
              value={selectedTransactionOption}
              onChange={(val) => setSelectedTransactionId((val as ComboboxOption | null)?.value)}
            />

            {selectedTransaction && (
              <TransactionEventReportForm
                key={selectedTransaction.id}
                compact
                transaction={selectedTransaction}
                currency={currency}
                defaultAmount={totalAmount != null ? String(totalAmount) : ""}
                onReported={() => onSuccess("Event reported")}
              />
            )}
          </>
        )}
      </WidgetSection>
    </Box>
  );
};

export default OrderDetailsWidget;
