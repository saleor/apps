import { Callout } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { type NextPage } from "next";
import { useRouter } from "next/router";

import { GdprRemovalView } from "@/modules/anonymize/gdpr-removal/gdpr-removal-view";

/**
 * Popup opened from a customer's detail page (CUSTOMER_DETAILS_MORE_ACTIONS).
 * The Dashboard renders this route in an iframe and passes the customer id as
 * the `customerId` query parameter. Note: the `id` param is reserved by the
 * Dashboard for the app's own id (AppBridge), so it must not be used here.
 *
 * The popup has no app chrome around it, so the page owns its own inset.
 */
const GdprRemovalPage: NextPage = () => {
  const router = useRouter();
  const { customerId: customerIdParam } = router.query;
  const customerId = typeof customerIdParam === "string" ? customerIdParam : null;

  return (
    <Box padding={6} display="flex" flexDirection="column" gap={5}>
      <Box display="flex" flexDirection="column" gap={2}>
        <Text size={5} fontWeight="bold" as="h1">
          GDPR removal
        </Text>
        <Text size={2} color="default2">
          Anonymizes this customer&apos;s orders and deletes their checkouts, gift cards and
          account. Deleting a gift card destroys its remaining balance. Personal data in metadata,
          exports or third-party integrations is not covered.
        </Text>
      </Box>

      {/* router.query is empty until the router is ready, so wait before reading the id. */}
      {!router.isReady ? null : customerId ? (
        <GdprRemovalView customerId={customerId} />
      ) : (
        <Callout type="error" title="No customer selected">
          Open this from a customer&apos;s detail page in the Dashboard.
        </Callout>
      )}
    </Box>
  );
};

export default GdprRemovalPage;
