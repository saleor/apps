import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import {
  AppPageShell,
  AsideInfoCard,
  Callout,
  Code,
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  RowList,
  RowListItem,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { History } from "lucide-react";
import { useRouter } from "next/router";

import { TransactionEventReportForm } from "@/components/transaction-event-report-form";
import { type TransactionFragment, useTransactionDetailsViaIdQuery } from "@/generated/graphql";
import { TransactionEventPill } from "@/modules/ui/transaction-event-pill";

const formatMoney = (amount: number, currency: string, locale?: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);

const formatDateTime = (dateString: string, locale?: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "medium" }).format(
    new Date(dateString),
  );

const sentenceCase = (eventType: string | null | undefined) => {
  const text = (eventType ?? "Event").replace(/_/g, " ").toLowerCase();

  return text.charAt(0).toUpperCase() + text.slice(1);
};

const AMOUNTS: Array<{ label: string; key: keyof TransactionFragment }> = [
  { label: "Authorized", key: "authorizedAmount" },
  { label: "Charged", key: "chargedAmount" },
  { label: "Refunded", key: "refundedAmount" },
  { label: "Canceled", key: "canceledAmount" },
  { label: "Authorization pending", key: "authorizePendingAmount" },
  { label: "Charge pending", key: "chargePendingAmount" },
  { label: "Refund pending", key: "refundPendingAmount" },
  { label: "Cancel pending", key: "cancelPendingAmount" },
];

/** Non-zero balances of the transaction, as Saleor computed them from its events. */
const AmountsCard = ({
  transaction,
  locale,
}: {
  transaction: TransactionFragment;
  locale?: string;
}) => {
  const amounts = AMOUNTS.map(({ label, key }) => ({
    label,
    money: transaction[key] as { amount: number; currency: string },
  })).filter(({ money }) => money.amount !== 0);

  return (
    <AsideInfoCard title="Amounts">
      {amounts.length === 0 ? (
        <Text size={2} color="default2">
          Nothing authorized or charged yet.
        </Text>
      ) : (
        <Box display="flex" flexDirection="column" gap={1}>
          {amounts.map(({ label, money }) => (
            <Box key={label} display="flex" justifyContent="space-between" gap={4}>
              <Text size={2} color="default2">
                {label}
              </Text>
              <Text size={2}>{formatMoney(money.amount, money.currency, locale)}</Text>
            </Box>
          ))}
        </Box>
      )}
    </AsideInfoCard>
  );
};

const TransactionPage = () => {
  const router = useRouter();
  const { appBridgeState, appBridge } = useAppBridge();
  const locale = appBridgeState?.locale;

  const transactionId = router.query.id as string;

  const [{ data, fetching, error }, refetch] = useTransactionDetailsViaIdQuery({
    variables: {
      id: transactionId,
    },
  });

  const transaction = data?.transaction;
  const orderId = transaction?.order?.id;

  const openOrder = (id: string) =>
    appBridge?.dispatch(actions.Redirect({ to: `/orders/${id}`, newContext: true }));

  const events = () => {
    if (fetching && !data) {
      return (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      );
    }

    if (error || !transaction) {
      return (
        <SettingsFieldStack>
          <Callout type="error" title="Could not load the transaction">
            <Text size={2}>{error?.message ?? `No transaction with ID ${transactionId}.`}</Text>
          </Callout>
        </SettingsFieldStack>
      );
    }

    if (transaction.events.length === 0) {
      return (
        <EmptyAssignCallout
          icon={<History size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
          title="No events yet"
          description="Report one below."
        />
      );
    }

    return (
      <RowList>
        {transaction.events.map((event) => (
          <RowListItem
            key={event.id}
            title={event.message || sentenceCase(event.type)}
            description={formatDateTime(event.createdAt, locale)}
            end={
              <>
                <Text size={3}>
                  {formatMoney(event.amount.amount, event.amount.currency, locale)}
                </Text>
                <TransactionEventPill eventType={event.type} />
              </>
            }
          />
        ))}
      </RowList>
    );
  };

  return (
    <AppPageShell
      title={transaction?.name || "Transaction"}
      back={{ href: "/app/transactions", title: "Event reporter" }}
      actions={
        orderId ? (
          <Button variant="secondary" size="small" onClick={() => openOrder(orderId)}>
            Open order
          </Button>
        ) : null
      }
      description={
        <>
          PSP reference <Code>{transaction?.pspReference || "none"}</Code>
        </>
      }
      aside={transaction ? <AmountsCard transaction={transaction} locale={locale} /> : null}
    >
      <SettingsSection
        title="Events"
        description="What happened to this transaction, oldest first."
      >
        {events()}
      </SettingsSection>

      {transaction && (
        <SettingsSection
          title="Report event"
          description={
            <>
              Sends <Code>transactionEventReport</Code> to Saleor, as the payment provider would.
            </>
          }
        >
          <SettingsFieldStack>
            <TransactionEventReportForm
              transaction={transaction}
              onReported={() => refetch({ requestPolicy: "network-only" })}
            />
          </SettingsFieldStack>
        </SettingsSection>
      )}
    </AppPageShell>
  );
};

export default TransactionPage;
