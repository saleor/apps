import { AsideInfoCard } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import { formatFileSize, PRODUCT_CSV_MAX_BYTES, PRODUCT_FEED_MAX_BYTES } from "../catalog-sources";
import { type SourceOption } from "../ui-types";
import styles from "./import-source-summary.module.css";
import { SourceLogo } from "./source-logo";

const getSourceFacts = (source: SourceOption) => {
  switch (source.id) {
    case "google-merchant-feed":
      return [
        { label: "Format", value: "Google Merchant RSS XML" },
        { label: "Maximum upload", value: formatFileSize(PRODUCT_FEED_MAX_BYTES) },
      ];
    case "woocommerce-csv":
      return [
        { label: "Format", value: "WooCommerce product CSV" },
        { label: "Compatibility", value: "WooCommerce 10.8.1" },
        { label: "Maximum upload", value: formatFileSize(PRODUCT_CSV_MAX_BYTES) },
      ];
    case "product-csv":
      return [
        { label: "Format", value: "Aboard Product CSV v1" },
        { label: "Maximum upload", value: formatFileSize(PRODUCT_CSV_MAX_BYTES) },
      ];
  }
};

export const ImportSourceSummary = ({ source }: { source: SourceOption }) => (
  <AsideInfoCard>
    <Box display="flex" flexDirection="column" gap={4} aria-label={`${source.name} source details`}>
      <Box display="flex" alignItems="center" gap={3}>
        <SourceLogo source={source} />
        <Box>
          <Text as="p" size={1} color="default2">
            Catalog source
          </Text>
          <Text as="h2" size={4} fontWeight="bold" className={styles.name}>
            {source.name}
          </Text>
        </Box>
      </Box>
      <Text size={2} color="default2">
        {source.description}
      </Text>
      <dl className={styles.facts}>
        {getSourceFacts(source).map((fact) => (
          <div key={fact.label} className={styles.fact}>
            <dt>
              <Text size={2} color="default2">
                {fact.label}
              </Text>
            </dt>
            <dd>
              <Text size={2}>{fact.value}</Text>
            </dd>
          </div>
        ))}
      </dl>
    </Box>
  </AsideInfoCard>
);
