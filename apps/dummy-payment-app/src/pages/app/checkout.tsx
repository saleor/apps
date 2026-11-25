import { actions, useAppBridge } from "@saleor/app-sdk/app-bridge";
import {
  AsideInfoCard,
  DetailSettingToggleRow,
  EmptyAssignCallout,
  IconButton,
  iconSize,
  iconStrokeWidthBySize,
  SettingsSection,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Box, Button, Checkbox, Combobox, Input, Text } from "@saleor/macaw-ui";
import { ShoppingBasket, Trash2 } from "lucide-react";
import { useRouter } from "next/router";
import React, { type ReactNode } from "react";

import {
  useChannelsListQuery,
  useCompleteCheckoutMutation,
  useCreateCheckoutMutation,
  useInitializeTransactionMutation,
  useProductListQuery,
  useUpdateDeliveryMutation,
} from "@/generated/graphql";
import { FlowSteps } from "@/modules/ui/flow-steps";
import { PageShell } from "@/modules/ui/page-shell";
import { Code, Row, RowList, SectionBody } from "@/modules/ui/rows";
import { TransactionEventPill } from "@/modules/ui/transaction-event-pill";
import { type TransactionEventType, transactionEventTypeSchema } from "@/modules/validation/common";
import { type SyncWebhookRequestData } from "@/modules/validation/sync-transaction";
import { trpcClient } from "@/trpc-client";

interface Option<T extends string = string> {
  value: T;
  label: string;
}

/**
 * A checkout line being built in the UI, before it is turned into a `CheckoutLineInput`.
 * When `customPrice` is enabled, `price` (and optionally `reason`) are sent to Saleor. Setting a
 * custom price requires the `HANDLE_CHECKOUTS` permission (see manifest). Core rejects a reason
 * without a price, so we only send `priceOverrideReason` together with a `price`.
 */
interface CheckoutLineDraft {
  variantId: string;
  productName: string;
  quantity: number;
  customPrice: boolean;
  price: string;
  reason: string;
}

type StepStatus = "todo" | "done" | "failed";

const formatMoney = (amount: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);

const joinErrors = (errors: ReadonlyArray<{ field?: string | null; message?: string | null }>) =>
  errors.map((error) => `${error.field ? `${error.field}: ` : ""}${error.message}`).join(" · ");

/** One step of the checkout run: what it does (or what it returned), its state and its button. */
const StepRow = ({
  number,
  title,
  description,
  status,
  extra,
  action,
}: {
  number: number;
  title: string;
  description: ReactNode;
  status: StepStatus;
  extra?: ReactNode;
  action: ReactNode;
}) => (
  <Row
    title={`${number}. ${title}`}
    description={description}
    end={
      <>
        {extra}
        {status === "done" && <StatusLabel tone="success">Done</StatusLabel>}
        {status === "failed" && <StatusLabel tone="error">Failed</StatusLabel>}
        {action}
      </>
    }
  />
);

const CheckoutPage = () => {
  const router = useRouter();
  const { appBridge } = useAppBridge();
  const [response, setResponse] = React.useState<Option<TransactionEventType>>({
    value: "CHARGE_SUCCESS",
    label: "CHARGE_SUCCESS",
  });
  const [channel, setChannel] = React.useState<Option | null>(null);
  const channelSlug = channel?.value ?? "";
  const [includePspReference, setIncludePspReference] = React.useState<boolean>(true);

  const [{ data: channelsData, fetching: fetchingChannels }] = useChannelsListQuery();
  const [{ data: productsData, fetching: fetchingProducts }] = useProductListQuery({
    pause: channelSlug === "",
    variables: { channelSlug },
  });
  const [checkoutCreateResult, checkoutCreateExecute] = useCreateCheckoutMutation();
  /**
   * Server-side checkout create. Used only when a line has a price override, so the Saleor call
   * is logged (behind `LOG_SALEOR_OPERATIONS`) and its error is forwarded to the UI. Checkouts
   * without a price override keep using the client-side `checkoutCreateExecute` above.
   */
  const checkoutCreateServer = trpcClient.checkout.create.useMutation();

  // Lines added to the checkout. Reset when the channel changes, since variants are channel-scoped.
  const [lines, setLines] = React.useState<CheckoutLineDraft[]>([]);

  // Unified view over the two create paths (client-side urql vs. server-side tRPC).
  const createdCheckout =
    checkoutCreateServer.data?.checkout ??
    checkoutCreateResult.data?.checkoutCreate?.checkout ??
    null;
  const createCheckoutErrors =
    checkoutCreateServer.data?.errors ?? checkoutCreateResult.data?.checkoutCreate?.errors ?? [];
  // Top-level error forwarded from either path (tRPC error, or urql network/GraphQL error).
  const createCheckoutErrorMessage =
    checkoutCreateServer.error?.message ?? checkoutCreateResult.error?.message ?? null;
  const isCreatingCheckout = checkoutCreateResult.fetching || checkoutCreateServer.isLoading;

  const [deliveryUpdateResult, deliveryUpdateExecute] = useUpdateDeliveryMutation();
  const shippingMethod = createdCheckout?.shippingMethods[0];
  const handleExecuteDeliveryUpdate = () => {
    deliveryUpdateExecute({
      id: createdCheckout?.id ?? "",
      methodId: shippingMethod?.id ?? "",
    });
  };

  const [transactionInitializeResult, transactionInitializeExecute] =
    useInitializeTransactionMutation();

  const [completeCheckoutResult, completeCheckoutExecute] = useCompleteCheckoutMutation();

  /**
   * Any in-flight query or mutation. While something is loading we disable interactive controls
   * and show a busy cursor, so the user can't fire overlapping operations.
   */
  const isBusy =
    fetchingChannels ||
    fetchingProducts ||
    isCreatingCheckout ||
    deliveryUpdateResult.fetching ||
    transactionInitializeResult.fetching ||
    completeCheckoutResult.fetching;

  // Draft of the line currently being configured before "Add line" is pressed.
  const [draftProduct, setDraftProduct] = React.useState<Option | null>(null);
  const [draftQuantity, setDraftQuantity] = React.useState<string>("1");
  const [draftCustomPrice, setDraftCustomPrice] = React.useState<boolean>(false);
  const [draftPrice, setDraftPrice] = React.useState<string>("");
  const [draftReason, setDraftReason] = React.useState<string>("");

  const productOptions = (productsData?.products?.edges ?? [])
    .filter((edge) => edge.node.defaultVariant?.id)
    .map((edge) => ({
      value: edge.node.defaultVariant?.id as string,
      label: edge.node.name,
    }));

  const resetDraft = () => {
    setDraftProduct(null);
    setDraftQuantity("1");
    setDraftCustomPrice(false);
    setDraftPrice("");
    setDraftReason("");
  };

  const quantityNumber = Number.parseInt(draftQuantity, 10);
  const isDraftValid =
    draftProduct !== null &&
    Number.isFinite(quantityNumber) &&
    quantityNumber > 0 &&
    // When a custom price is used, it must be a positive number (Saleor's PositiveDecimal).
    (!draftCustomPrice || (draftPrice !== "" && Number(draftPrice) > 0));

  const handleAddLine = () => {
    if (!isDraftValid || !draftProduct) {
      return;
    }

    setLines((current) => [
      ...current,
      {
        variantId: draftProduct.value,
        productName: draftProduct.label,
        quantity: quantityNumber,
        customPrice: draftCustomPrice,
        price: draftPrice,
        reason: draftReason,
      },
    ]);
    resetDraft();
  };

  const handleRemoveLine = (index: number) => {
    setLines((current) => current.filter((_, i) => i !== index));
  };

  const handleExecuteInitializeTransaction = () => {
    transactionInitializeExecute({
      id: createdCheckout?.id ?? "",
      data: {
        event: {
          type: response.value,
          includePspReference,
        },
      } as SyncWebhookRequestData,
    });
  };

  const handleExecuteCheckoutCreate = () => {
    const usesPriceOverride = lines.some((line) => line.customPrice);

    const variants = lines.map((line) => {
      const variant: {
        variantId: string;
        quantity: number;
        price?: string;
        priceOverrideReason?: string;
      } = {
        variantId: line.variantId,
        quantity: line.quantity,
      };

      /*
       * `price` and `priceOverrideReason` are only sent when a custom price is enabled. A reason
       * without a price is rejected by Saleor, so both travel together.
       */
      if (line.customPrice) {
        variant.price = line.price;

        if (line.reason.trim() !== "") {
          variant.priceOverrideReason = line.reason;
        }
      }

      return variant;
    });

    if (usesPriceOverride) {
      // Route through the backend so the price-override operation is logged and errors surface.
      checkoutCreateServer.mutate({ channelSlug, variants });
    } else {
      checkoutCreateExecute({ channelSlug, variants });
    }
  };

  const handleExecuteCompleteCheckout = () => {
    completeCheckoutExecute({
      id: createdCheckout?.id ?? "",
    });
  };

  const navigateToOrder = (id: string) => {
    appBridge?.dispatch(
      actions.Redirect({
        to: `/orders/${id}`,
        newContext: true,
      }),
    );
  };

  // --- Step results ---------------------------------------------------------
  const createError =
    createCheckoutErrorMessage ??
    (createCheckoutErrors.length > 0 ? joinErrors(createCheckoutErrors) : null);

  const deliveryErrors = deliveryUpdateResult.data?.checkoutDeliveryMethodUpdate?.errors ?? [];
  const deliveryError =
    deliveryUpdateResult.error?.message ??
    (deliveryErrors.length > 0 ? joinErrors(deliveryErrors) : null);
  const isDelivered = Boolean(
    deliveryUpdateResult.data?.checkoutDeliveryMethodUpdate?.checkout && !deliveryError,
  );

  const initialize = transactionInitializeResult.data?.transactionInitialize;
  const initializeErrors = initialize?.errors ?? [];
  const initializeError =
    transactionInitializeResult.error?.message ??
    (initializeErrors.length > 0 ? joinErrors(initializeErrors) : null);
  const transactionId = initialize?.transaction?.id;

  const complete = completeCheckoutResult.data?.checkoutComplete;
  const completeErrors = complete?.errors ?? [];
  const completeError =
    completeCheckoutResult.error?.message ??
    (completeErrors.length > 0 ? joinErrors(completeErrors) : null);
  const order = complete?.order;

  const statusOf = (done: boolean, error: string | null): StepStatus =>
    error ? "failed" : done ? "done" : "todo";

  const steps = [
    lines.length > 0,
    Boolean(createdCheckout),
    isDelivered,
    Boolean(transactionId),
    Boolean(order),
  ];
  // The step after the last finished one gets the primary button.
  const nextStep = steps.lastIndexOf(true) + 1;
  const variantFor = (step: number) => (step === nextStep ? "primary" : "secondary");

  const totalLines = createdCheckout?.lines ?? [];

  return (
    <PageShell
      title="Quick checkout"
      back={{ href: "/app", title: "Dummy Payment" }}
      description="Place a test order through the Dummy Payment gateway, one step at a time. Each step calls Saleor's GraphQL API like a storefront would."
      aside={
        <AsideInfoCard title="Progress">
          <FlowSteps
            steps={[
              { text: "Add products", done: steps[0] },
              { text: "Create checkout", done: steps[1] },
              { text: "Set delivery", done: steps[2] },
              { text: "Start transaction", done: steps[3] },
              { text: "Place order", done: steps[4] },
            ]}
          />
        </AsideInfoCard>
      }
    >
      <SettingsSection
        title="Setup"
        ownership="channel"
        description="Pick the channel to buy in and the result the gateway should return."
      >
        <SectionBody>
          <Box display="grid" gridTemplateColumns={{ mobile: 1, desktop: 2 }} gap={4}>
            <Combobox
              label="Channel"
              value={channel}
              disabled={isBusy}
              onChange={(value) => {
                setChannel(value as Option | null);
                // Variants are channel-scoped, so lines built for another channel no longer apply.
                setLines([]);
                resetDraft();
                checkoutCreateServer.reset();
              }}
              options={(channelsData?.channels ?? []).map((value) => ({
                value: value.slug,
                label: value.name,
              }))}
            />
            <Combobox
              label="Payment result"
              options={transactionEventTypeSchema.options.map((value) => ({
                label: value,
                value,
              }))}
              value={response}
              disabled={isBusy}
              onChange={(value) => setResponse(value as Option<TransactionEventType>)}
            />
          </Box>
        </SectionBody>
        <DetailSettingToggleRow
          title="Return a PSP reference"
          description="Without it the transaction has no pspReference, and Event reporter has to generate one for later events."
          pressed={includePspReference}
          disabled={isBusy}
          onPressedChange={setIncludePspReference}
        />
      </SettingsSection>

      <SettingsSection
        title="Products"
        description={
          <>
            Add the lines to buy. A custom price overrides the variant price and needs the app to
            have the <Code>HANDLE_CHECKOUTS</Code> permission.
          </>
        }
      >
        {lines.length === 0 ? (
          <EmptyAssignCallout
            icon={
              <ShoppingBasket size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
            }
            title="No products yet"
            description={channel ? "Pick a product below and add it." : "Pick a channel first."}
          />
        ) : (
          <RowList>
            {lines.map((line, index) => (
              <Row
                key={`${line.variantId}-${index}`}
                title={`${line.productName} × ${line.quantity}`}
                description={
                  line.customPrice
                    ? `Custom price ${line.price}${line.reason.trim() ? ` · ${line.reason}` : ""}`
                    : "Variant price"
                }
                end={
                  <IconButton
                    aria-label={`Remove ${line.productName}`}
                    icon={
                      <Trash2 size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
                    }
                    disabled={isBusy}
                    onClick={() => handleRemoveLine(index)}
                  />
                }
              />
            ))}
          </RowList>
        )}
        <SectionBody>
          <Box display="grid" gridTemplateColumns={{ mobile: 1, desktop: 2 }} gap={4}>
            <Combobox
              // Remount after each added line: macaw keeps the typed text when value goes null.
              key={lines.length}
              label="Product"
              value={draftProduct}
              onChange={(value) => setDraftProduct((value as Option | null) ?? null)}
              options={productOptions}
              disabled={channelSlug === "" || isBusy}
            />
            <Input
              type="number"
              label="Quantity"
              value={draftQuantity}
              min={1}
              disabled={isBusy}
              onChange={(event) => setDraftQuantity(event.target.value)}
            />
          </Box>
          <Checkbox
            checked={draftCustomPrice}
            disabled={isBusy}
            onCheckedChange={(checked) => setDraftCustomPrice(checked === true)}
          >
            <Text size={3}>Custom price</Text>
          </Checkbox>
          {draftCustomPrice && (
            <Box display="grid" gridTemplateColumns={{ mobile: 1, desktop: 2 }} gap={4}>
              <Input
                type="number"
                label="Price"
                value={draftPrice}
                min={0}
                disabled={isBusy}
                onChange={(event) => setDraftPrice(event.target.value)}
              />
              <Input
                type="text"
                label="Reason (optional)"
                value={draftReason}
                disabled={isBusy}
                onChange={(event) => setDraftReason(event.target.value)}
              />
            </Box>
          )}
          <Box>
            <Button
              variant="secondary"
              size="small"
              disabled={!isDraftValid || isBusy}
              onClick={handleAddLine}
            >
              Add line
            </Button>
          </Box>
        </SectionBody>
      </SettingsSection>

      <SettingsSection
        title="Run checkout"
        description="Run the steps in order. Each one unlocks when the step before it is done."
      >
        <RowList>
          <StepRow
            number={1}
            title="Create checkout"
            status={statusOf(Boolean(createdCheckout), createError)}
            description={
              createError ??
              (createdCheckout
                ? `${totalLines.length} ${totalLines.length === 1 ? "line" : "lines"} · gateways: ${
                    createdCheckout.availablePaymentGateways
                      ?.map((gateway) => gateway?.name)
                      .join(", ") || "none"
                  }`
                : "Creates a checkout with your products and a test address in the US.")
            }
            action={
              <Button
                size="small"
                variant={variantFor(1)}
                disabled={channelSlug === "" || lines.length === 0 || isBusy}
                onClick={handleExecuteCheckoutCreate}
              >
                Create
              </Button>
            }
          />
          <StepRow
            number={2}
            title="Set delivery"
            status={statusOf(isDelivered, deliveryError)}
            description={
              deliveryError ??
              (shippingMethod
                ? `${isDelivered ? "Set to" : "Uses"} ${shippingMethod.name} (${formatMoney(
                    shippingMethod.price.amount,
                    shippingMethod.price.currency,
                  )})`
                : createdCheckout
                ? "The checkout has no shipping methods."
                : "Picks the first shipping method of the checkout.")
            }
            action={
              <Button
                size="small"
                variant={variantFor(2)}
                disabled={!createdCheckout || !shippingMethod || isBusy}
                onClick={handleExecuteDeliveryUpdate}
              >
                Set
              </Button>
            }
          />
          <StepRow
            number={3}
            title="Start transaction"
            status={statusOf(Boolean(transactionId), initializeError)}
            description={
              initializeError ??
              (transactionId
                ? `PSP reference: ${initialize?.transactionEvent?.pspReference || "none"}`
                : `Calls transactionInitialize and asks the gateway for ${response.value}.`)
            }
            extra={
              transactionId ? (
                <TransactionEventPill eventType={initialize?.transactionEvent?.type} />
              ) : null
            }
            action={
              transactionId ? (
                <Button
                  size="small"
                  variant="secondary"
                  onClick={() =>
                    router.push(`/app/transactions/${encodeURIComponent(transactionId)}`)
                  }
                >
                  Report events
                </Button>
              ) : (
                <Button
                  size="small"
                  variant={variantFor(3)}
                  disabled={!createdCheckout || isBusy}
                  onClick={handleExecuteInitializeTransaction}
                >
                  Start
                </Button>
              )
            }
          />
          <StepRow
            number={4}
            title="Place order"
            status={statusOf(Boolean(order), completeError)}
            description={
              completeError ??
              (order
                ? `Order #${order.number} · payment ${order.paymentStatus
                    .toLowerCase()
                    .replace(/_/g, " ")}`
                : "Calls checkoutComplete to turn the checkout into an order.")
            }
            action={
              order ? (
                <Button size="small" variant="secondary" onClick={() => navigateToOrder(order.id)}>
                  Open order
                </Button>
              ) : (
                <Button
                  size="small"
                  variant={variantFor(4)}
                  disabled={!createdCheckout || !isDelivered || isBusy}
                  onClick={handleExecuteCompleteCheckout}
                >
                  Place order
                </Button>
              )
            }
          />
        </RowList>
      </SettingsSection>

      {totalLines.length > 0 && (
        <SettingsSection
          title="Checkout lines"
          description="Unit prices as Saleor calculated them. Check here that a custom price was applied."
        >
          <RowList>
            {totalLines.map((line) => (
              <Row
                key={line.id}
                title={`${line.variant.name || "Variant"} × ${line.quantity}`}
                description={line.priceOverrideReason ?? undefined}
                end={
                  <Text size={3}>
                    {formatMoney(
                      line.undiscountedUnitPrice.amount,
                      line.undiscountedUnitPrice.currency,
                    )}
                  </Text>
                }
              />
            ))}
          </RowList>
        </SettingsSection>
      )}
    </PageShell>
  );
};

export default CheckoutPage;
