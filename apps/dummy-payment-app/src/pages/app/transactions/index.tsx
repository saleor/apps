import { AsideInfoCard, Callout, SettingsSection } from "@saleor/apps-ui-next";
import { Box, Button, Input, Text } from "@saleor/macaw-ui";
import { useRouter } from "next/router";
import React, { useEffect } from "react";

import { useTransactionDetailsViaPspQuery } from "@/generated/graphql";
import { PageShell } from "@/modules/ui/page-shell";
import { Code, SectionBody } from "@/modules/ui/rows";

const TransactionsPage = () => {
  const router = useRouter();
  const [pspReference, setPspReference] = React.useState<string>("");
  const [transactionId, setTransactionId] = React.useState<string>("");
  const [notFoundError, setNotFoundError] = React.useState(false);

  const [{ data, fetching, error: apiError }, fetchTransactions] = useTransactionDetailsViaPspQuery(
    {
      variables: {
        pspReference,
      },
      pause: true,
    },
  );

  useEffect(() => {
    if (data) {
      const transaction = data?.orders?.edges[0]?.node?.transactions.find((transaction) => {
        return transaction?.pspReference === pspReference;
      });

      if (transaction) {
        router.push(`/app/transactions/${encodeURIComponent(transaction.id)}`);
      } else {
        setNotFoundError(true);
      }
    }
  }, [data, pspReference, router]);

  const goToTransaction = (event: React.FormEvent) => {
    event.preventDefault();
    setNotFoundError(false);

    if (transactionId) {
      router.push(`/app/transactions/${encodeURIComponent(transactionId)}`);
    } else {
      fetchTransactions();
    }
  };

  return (
    <PageShell
      title="Event reporter"
      back={{ href: "/app", title: "Dummy Payment" }}
      description="Find a transaction, then report events to Saleor as if the payment provider sent them."
      aside={
        <AsideInfoCard title="Where to find a transaction">
          <Text size={2} color="default2">
            The PSP reference is in the order&apos;s payment details and in the response of{" "}
            <Code>transactionInitialize</Code>. The transaction ID is the <Code>id</Code> of a{" "}
            <Code>TransactionItem</Code>. Quick checkout links straight to the transaction.
          </Text>
        </AsideInfoCard>
      }
    >
      <SettingsSection
        title="Find transaction"
        description="Use the PSP reference the gateway returned, or the Saleor transaction ID."
      >
        <SectionBody>
          <Box as="form" display="flex" flexDirection="column" gap={4} onSubmit={goToTransaction}>
            <Input
              label="PSP reference"
              value={pspReference}
              disabled={!!transactionId}
              onChange={(event) => setPspReference(event.target.value)}
            />
            <Input
              label="Transaction ID"
              value={transactionId}
              disabled={!!pspReference}
              onChange={(event) => setTransactionId(event.target.value)}
            />
            {notFoundError && (
              <Callout type="error" title="No transaction with this PSP reference">
                <Text size={2}>Check the reference, or search by transaction ID instead.</Text>
              </Callout>
            )}
            {apiError && (
              <Callout type="error" title="Could not search for the transaction">
                <Text size={2}>{apiError.message}</Text>
              </Callout>
            )}
            <Box display="flex" gap={2}>
              <Button
                type="submit"
                size="small"
                disabled={(!pspReference && !transactionId) || fetching}
              >
                Find transaction
              </Button>
              <Button
                type="button"
                size="small"
                variant="secondary"
                disabled={!pspReference && !transactionId}
                onClick={() => {
                  setPspReference("");
                  setTransactionId("");
                  setNotFoundError(false);
                }}
              >
                Clear
              </Button>
            </Box>
          </Box>
        </SectionBody>
      </SettingsSection>
    </PageShell>
  );
};

export default TransactionsPage;
