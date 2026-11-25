import { useAppBridge } from "@saleor/app-sdk/app-bridge";
import { Box, Button, Input, Text } from "@saleor/macaw-ui";
import { type NextPage } from "next";

import { DummyShippingView } from "@/modules/dashboard/dummy-shipping-view";

const AddToSaleorForm = () => (
  <Box
    as="form"
    display="flex"
    alignItems="flex-end"
    gap={4}
    onSubmit={(event) => {
      event.preventDefault();

      const saleorUrl = new FormData(event.currentTarget as HTMLFormElement).get("saleor-url");
      const manifestUrl = new URL("/api/manifest", window.location.origin);
      const redirectUrl = new URL(
        `/dashboard/apps/install?manifestUrl=${manifestUrl}`,
        saleorUrl as string,
      ).href;

      window.open(redirectUrl, "_blank");
    }}
  >
    <Input type="url" required label="Saleor URL" name="saleor-url" />
    <Button type="submit">Add to Saleor</Button>
  </Box>
);

const IndexPage: NextPage = () => {
  const { appBridgeState } = useAppBridge();

  if (appBridgeState?.ready) {
    return <DummyShippingView />;
  }

  return (
    <Box padding={8} display="grid" gap={4} __maxWidth="640px">
      <Text as="h1" size={8} fontWeight="bold">
        Dummy Shipping App
      </Text>
      <Text as="p" color="default2">
        Serves shipping methods from a fake carrier over Saleor sync webhooks. Install it in your
        Dashboard to try it out.
      </Text>
      <AddToSaleorForm />
    </Box>
  );
};

export default IndexPage;
