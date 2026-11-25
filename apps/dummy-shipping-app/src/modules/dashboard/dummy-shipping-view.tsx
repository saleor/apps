import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import { TextLink } from "@saleor/apps-ui";
import {
  AppPageHeader,
  AsideInfoCard,
  Callout,
  DetailPageLayout,
  EmptyAssignCallout,
  iconSize,
  iconStrokeWidthBySize,
  SettingsPageContent,
  SettingsSection,
  Skeleton,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";
import { ShoppingCart } from "lucide-react";
import { useQuery } from "urql";

import { LastOrderDocument, type LastOrderQuery } from "@/generated/graphql";
import { dummyShippingMethods } from "@/lib/dummy-shipping";

import styles from "./dummy-shipping-view.module.css";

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
    <ol className={styles.flow}>
      {[
        "A customer creates a checkout. Saleor asks the app for shipping methods.",
        "The app returns the methods of its fake carrier, so they show up at checkout.",
        "When the checkout is completed, Saleor asks the app again to confirm the order's method.",
      ].map((step, index) => (
        <li key={step} className={styles.flowStep}>
          <span className={styles.flowNumber}>{index + 1}</span>
          <Text size={2} color="default2">
            {step}
          </Text>
        </li>
      ))}
    </ol>
  </AsideInfoCard>
);

const ShippingMethodsSection = () => (
  <SettingsSection
    title="Shipping methods"
    ownership="shop"
    description="What the app returns for every checkout and order. They are hardcoded and cannot be changed here."
  >
    <Box className={styles.list}>
      {dummyShippingMethods.map((method) => (
        <Box key={method.id} className={styles.row}>
          <Box className={styles.label}>
            <Text size={3}>{method.name}</Text>
            <span className={styles.code}>{method.id}</span>
          </Box>
          <Text size={3} className={styles.price}>
            {formatPrice(method.amount, method.currency)}
          </Text>
        </Box>
      ))}
    </Box>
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
        <Box className={styles.padded}>
          <Skeleton display="block" __height="3rem" __width="100%" borderRadius={2} />
        </Box>
      );
    }

    if (error) {
      return (
        <Box className={styles.padded}>
          <Callout type="error" title="Could not load the last order">
            <Text size={2}>{error.message}</Text>
          </Callout>
        </Box>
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
      <Box className={styles.list}>
        <Box className={styles.row}>
          <Box className={styles.label}>
            <Text size={3}>{`Order #${lastOrder.number}`}</Text>
            <Text size={1} color="default2">
              {formatAddress(lastOrder.shippingAddress) ?? "No shipping address"}
            </Text>
          </Box>
          <Box className={styles.end}>
            <Box className={styles.label}>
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
          </Box>
        </Box>
      </Box>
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
  <DetailPageLayout>
    <AppPageHeader
      title="Dummy Shipping"
      actions={
        <TextLink href={README_URL} newTab size={2}>
          README
        </TextLink>
      }
    />
    <DetailPageLayout.Content>
      <SettingsPageContent
        description={
          <>
            Serves shipping methods from a fake carrier over the{" "}
            <span className={styles.code}>SHIPPING_LIST_METHODS_FOR_CHECKOUT</span> and{" "}
            <span className={styles.code}>ORDER_FILTER_SHIPPING_METHODS</span> sync webhooks. Use it
            to try external shipping without a real carrier.
          </>
        }
        aside={<FlowLegend />}
      >
        <Box display="flex" flexDirection="column" gap={6}>
          <ShippingMethodsSection />
          <LastOrderSection />
        </Box>
      </SettingsPageContent>
    </DetailPageLayout.Content>
  </DetailPageLayout>
);
