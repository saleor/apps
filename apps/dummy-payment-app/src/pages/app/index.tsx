import { TextLink } from "@saleor/apps-ui";
import {
  AppPageShell,
  AsideInfoCard,
  Code,
  CodeBlock,
  DetailGroupBox,
  FlowSteps,
  Pill,
  RowList,
  RowListItem,
  SettingsFieldStack,
  SettingsSection,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Button, Text } from "@saleor/macaw-ui";
import { useRouter } from "next/router";

import { GATEWAY_ID } from "@/lib/gateway-id";
import { transactionEventTone } from "@/modules/ui/transaction-event-pill";
import { type TransactionEventType } from "@/modules/validation/common";

const README_URL = "https://github.com/saleor/apps/tree/main/apps/dummy-payment-app";

const EXAMPLE_PAYMENT_GATEWAY = `{
  "id": "${GATEWAY_ID}",
  "data": {
    "event": {
      "type": "CHARGE_SUCCESS",
      "includePspReference": true
    }
  }
}`;

const OUTCOMES: Record<TransactionEventType, string> = {
  CHARGE_SUCCESS: "The amount is charged.",
  CHARGE_FAILURE: "The charge fails.",
  CHARGE_REQUEST: "The charge is pending. Report the result later in Event reporter.",
  CHARGE_ACTION_REQUIRED: "The customer has to act first, for example pass 3-D Secure.",
  AUTHORIZATION_SUCCESS: "The amount is authorized and can be charged later.",
  AUTHORIZATION_FAILURE: "The authorization fails.",
  AUTHORIZATION_REQUEST: "The authorization is pending. Report the result later.",
  AUTHORIZATION_ACTION_REQUIRED: "The customer has to act before the amount is authorized.",
};

const outcomeLabel = (eventType: string) => {
  if (eventType.endsWith("_SUCCESS")) return "Succeeds";
  if (eventType.endsWith("_FAILURE")) return "Fails";
  if (eventType.endsWith("_REQUEST")) return "Pending";

  return "Needs action";
};

const WEBHOOKS = [
  { name: "PAYMENT_GATEWAY_INITIALIZE_SESSION", description: "Tells Saleor the gateway is ready" },
  {
    name: "TRANSACTION_INITIALIZE_SESSION",
    description: "Returns the outcome set in data.event.type",
  },
  {
    name: "TRANSACTION_PROCESS_SESSION",
    description: "Returns the outcome set in data.event.type",
  },
  { name: "TRANSACTION_CHARGE_REQUESTED", description: "Charges an authorized transaction" },
  {
    name: "TRANSACTION_REFUND_REQUESTED",
    description: "Refunds, if the amount is not more than was charged",
  },
  { name: "TRANSACTION_CANCELATION_REQUESTED", description: "Cancels an authorization" },
];

const RESPONSE_FIELDS = [
  { field: "pspReference", description: "UUID v7, when includePspReference is true" },
  { field: "result", description: "The event type you asked for" },
  { field: "actions", description: "What can happen next: CHARGE, REFUND or CANCEL" },
  { field: "externalUrl", description: "This transaction in the app's Event reporter" },
  { field: "message", description: "A short success or error message" },
];

const HowItWorks = () => (
  <AsideInfoCard title="How it works">
    <FlowSteps
      steps={[
        {
          text: (
            <>
              Saleor lists <Code>{GATEWAY_ID}</Code> in the checkout&apos;s available payment
              gateways while the app is installed.
            </>
          ),
        },
        {
          text: (
            <>
              Call <Code>transactionInitialize</Code> with that gateway and the outcome you want in{" "}
              <Code>data.event.type</Code>.
            </>
          ),
        },
        {
          text: "The app answers Saleor's webhook with that outcome. No card is charged.",
        },
        {
          text: "Charge, refund or cancel the transaction later from the order or Event reporter.",
        },
      ]}
    />
  </AsideInfoCard>
);

const TestToolsSection = () => {
  const router = useRouter();

  return (
    <SettingsSection
      title="Test tools"
      description="Run a payment end to end without writing a storefront."
    >
      <RowList>
        <RowListItem
          title="Quick checkout"
          description="Create a checkout, start a transaction and place the order, one step at a time."
          end={
            <Button variant="secondary" size="small" onClick={() => router.push("/app/checkout")}>
              Open
            </Button>
          }
        />
        <RowListItem
          title="Event reporter"
          description="Find a transaction and report charge, refund or cancel events to Saleor."
          end={
            <Button
              variant="secondary"
              size="small"
              onClick={() => router.push("/app/transactions")}
            >
              Open
            </Button>
          }
        />
        <RowListItem
          title="Manage transactions"
          description="Create transactions and report events from the order page."
          end={<Pill>On order page</Pill>}
        />
      </RowList>
    </SettingsSection>
  );
};

const GatewaySection = () => (
  <SettingsSection
    title="Payment gateway"
    ownership="shop"
    description="Available in every channel while the app is installed. There is nothing to configure."
  >
    <RowList>
      <RowListItem title="Gateway ID" end={<Code>{GATEWAY_ID}</Code>} />
    </RowList>
    <SettingsFieldStack>
      <Text size={2} color="default2">
        Example <Code>paymentGateway</Code> input for <Code>transactionInitialize</Code>
      </Text>
      <CodeBlock>{EXAMPLE_PAYMENT_GATEWAY}</CodeBlock>
    </SettingsFieldStack>
  </SettingsSection>
);

const OutcomesSection = () => (
  <SettingsSection
    title="Outcomes"
    description={
      <>
        Set one of these in <Code>data.event.type</Code> on <Code>transactionInitialize</Code> or{" "}
        <Code>transactionProcess</Code>.
      </>
    }
  >
    <RowList>
      {Object.entries(OUTCOMES).map(([eventType, description]) => (
        <RowListItem
          key={eventType}
          title={<Code>{eventType}</Code>}
          description={description}
          end={
            <StatusLabel tone={transactionEventTone(eventType)}>
              {outcomeLabel(eventType)}
            </StatusLabel>
          }
        />
      ))}
    </RowList>
  </SettingsSection>
);

const WebhooksSection = () => (
  <SettingsSection
    title="Webhooks"
    ownership="shop"
    description="Registered when the app is installed. Saleor calls them and waits for the answer."
  >
    <RowList>
      {WEBHOOKS.map((webhook) => (
        <RowListItem
          key={webhook.name}
          title={<Code>{webhook.name}</Code>}
          description={webhook.description}
        />
      ))}
    </RowList>
    <DetailGroupBox
      groupId="response-fields"
      variant="flush"
      marginTop={0}
      headerStart={<Text size={2}>Fields in every transaction response</Text>}
    >
      <RowList>
        {RESPONSE_FIELDS.map((item) => (
          <RowListItem
            key={item.field}
            title={<Code>{item.field}</Code>}
            description={item.description}
          />
        ))}
      </RowList>
    </DetailGroupBox>
  </SettingsSection>
);

const OverviewPage = () => (
  <AppPageShell
    title="Dummy Payment"
    actions={
      <TextLink href={README_URL} newTab size={2}>
        README
      </TextLink>
    }
    description="A payment gateway for testing Saleor's Transactions API without a real payment provider. You choose the result of every payment."
    aside={<HowItWorks />}
  >
    <TestToolsSection />
    <GatewaySection />
    <OutcomesSection />
    <WebhooksSection />
  </AppPageShell>
);

export default OverviewPage;
