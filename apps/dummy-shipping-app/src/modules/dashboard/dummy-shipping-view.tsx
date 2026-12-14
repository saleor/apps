import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import { TextLink } from "@saleor/apps-ui";
import {
  AppPageShell,
  AsideInfoCard,
  Callout,
  Code,
  EmptyAssignCallout,
  FlowSteps,
  iconSize,
  iconStrokeWidthBySize,
  RowList,
  RowListItem,
  SettingsFieldStack,
  SettingsSection,
  Skeleton,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { ShoppingCart } from "lucide-react";
import { useQuery } from "urql";

import { LastOrderDocument, type LastOrderQuery } from "@/generated/graphql";
import { dummyShippingMethods } from "@/lib/dummy-shipping";

const README_URL = "https://github.com/saleor/apps/tree/main/apps/dummy-shipping-app";

const formatPrice = (amount: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);

type LastOrder = NonNullable<LastOrderQuery["orders"]>["edges"][number]["node"];

const getShippingMethodName = (order: LastOrder) =>
  order.deliveryMethod?.__typename === "ShippingMethod" ? order.deliveryMethod.name : undefined;

const formatAddress = (address: LastOrder["shippingAddress"]) =>
  address
    ? [address.streetAddress1, address.postalCode, address.country.country]
        .filter(Boolean)
        .join(", ")
    : undefined;

const FlowLegend = () => (
  <AsideInfoCard title="How it works">
    <FlowSteps
      steps={[
        { text: "A customer creates a checkout. Saleor asks the app for shipping methods." },
        { text: "The app returns the methods of its fake carrier, so they show up at checkout." },
        {
          text: "When the checkout is completed, Saleor asks the app again to confirm the order's method.",
        },
      ]}
    />
  </AsideInfoCard>
);

const ShippingMethodsSection = () => (
  <SettingsSection
    title="Shipping methods"
    ownership="shop"
    description="What the app returns for every checkout and order. They are hardcoded and cannot be changed here."
  >
    <RowList>
      {dummyShippingMethods.map((method) => (
        <RowListItem
          key={method.id}
          title={method.name}
          description={<Code>{method.id}</Code>}
          end={<Text size={3}>{formatPrice(method.amount, method.currency)}</Text>}
        />
      ))}
    </RowList>
  </SettingsSection>
);

const LastOrderSection = () => {
  const { appBridge } = useAppBridge();
  const [{ data, fetching, error }, refetch] = useQuery({ query: LastOrderDocument });

  const lastOrder = data?.orders?.edges[0]?.node;

  const openOrder = (id: string) => appBridge?.dispatch(actions.Redirect({ to: `/orders/${id}` }));

  const body = (() => {
    if (fetching && !data) {
      return (
        <SettingsFieldStack>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </SettingsFieldStack>
      );
    }

    if (error) {
      return (
        <SettingsFieldStack>
          <Callout type="error" title="Could not load the last order">
            <Text size={2}>{error.message}</Text>
          </Callout>
        </SettingsFieldStack>
      );
    }

    if (!lastOrder) {
      return (
        <EmptyAssignCallout
          icon={<ShoppingCart size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
          title="No orders yet"
          description="Complete a checkout, then refresh to see which shipping method the order got."
        />
      );
    }

    const methodName = getShippingMethodName(lastOrder);
    const servedByApp = dummyShippingMethods.some((method) => method.name === methodName);

    return (
      <RowList>
        <RowListItem
          title={`Order #${lastOrder.number}`}
          description={formatAddress(lastOrder.shippingAddress) ?? "No shipping address"}
          end={
            <>
              <Box display="flex" flexDirection="column" alignItems="flex-start" gap={0.5}>
                <Text size={3}>{methodName ?? "No shipping method"}</Text>
                {methodName ? (
                  <StatusLabel tone={servedByApp ? "success" : "neutral"}>
                    {servedByApp ? "Served by this app" : "Not from this app"}
                  </StatusLabel>
                ) : null}
              </Box>
              <Button variant="secondary" size="small" onClick={() => openOrder(lastOrder.id)}>
                Open order
              </Button>
            </>
          }
        />
      </RowList>
    );
  })();

  return (
    <SettingsSection
      title="Last order"
      ownership="shop"
      description="Check which shipping method your most recent order ended up with."
      headerEnd={
        <Button
          variant="secondary"
          size="small"
          disabled={fetching}
          onClick={() => refetch({ requestPolicy: "network-only" })}
        >
          Refresh
        </Button>
      }
    >
      {body}
    </SettingsSection>
  );
};

export const DummyShippingView = () => (
  <AppPageShell
    title="Dummy Shipping"
    actions={
      <TextLink href={README_URL} newTab size={2}>
        README
      </TextLink>
    }
    description={
      <>
        Serves shipping methods from a fake carrier over the{" "}
        <Code>SHIPPING_LIST_METHODS_FOR_CHECKOUT</Code> and{" "}
        <Code>ORDER_FILTER_SHIPPING_METHODS</Code> sync webhooks. Use it to try external shipping
        without a real carrier.
      </>
    }
    aside={<FlowLegend />}
  >
    <ShippingMethodsSection />
    <LastOrderSection />
  </AppPageShell>
);
