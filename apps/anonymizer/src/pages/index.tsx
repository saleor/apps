import { TextLink } from "@saleor/apps-ui";
import {
  AppPageHeader,
  Callout,
  DetailPageLayout,
  SettingsPageContent,
} from "@saleor/apps-ui-next";
import { Box } from "@saleor/macaw-ui";
import { type NextPage } from "next";

import { BulkAnonymizeSection } from "@/modules/anonymize/bulk-anonymize-section";
import { GiftCardsSection } from "@/modules/anonymize/gift-cards-section";
import { ScrambleAllOrdersByEmail } from "@/modules/anonymize/scramble-orders-by-email";
import { AnonymizerLegend } from "@/modules/ui/anonymizer-legend";

const DOCS_URL = "https://docs.saleor.io/developer/app-store/apps/anonymizer";

const IndexPage: NextPage = () => (
  <DetailPageLayout data-test-id="anonymizer-page">
    <AppPageHeader
      title="Anonymizer"
      actions={
        <TextLink href={DOCS_URL} newTab size={2}>
          Documentation
        </TextLink>
      }
    />
    <DetailPageLayout.Content>
      <SettingsPageContent
        description="Remove customers' personal data from orders, checkouts, gift cards and accounts — for erasure requests, or to sanitize a copy of production data."
        aside={<AnonymizerLegend />}
      >
        <Box display="flex" flexDirection="column" gap={6}>
          <Callout type="warning" title="Every action here is permanent">
            Anonymized orders cannot be restored, and deleting a gift card destroys its remaining
            balance. Erasure may not be exhaustive — see what is not covered on the left.
          </Callout>
          <ScrambleAllOrdersByEmail />
          <BulkAnonymizeSection />
          <GiftCardsSection />
        </Box>
      </SettingsPageContent>
    </DetailPageLayout.Content>
  </DetailPageLayout>
);

export default IndexPage;
