import { actions, useAppBridge, useWidgetAutoResize } from "@saleor/app-sdk/app-bridge";
import {
  Callout,
  iconSize,
  iconStrokeWidthBySize,
  SaleorThrobber,
  StatusLabel,
} from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";
import { ExternalLink } from "lucide-react";
import { useRouter } from "next/router";
import React from "react";
import { useQuery } from "urql";

import { ProductTaxClassDocument } from "../../generated/graphql";
import { resolveProductTaxCode } from "../modules/avatax/tax-code/resolve-product-tax-code";
import { trpcClient } from "../modules/trpc/trpc-client";
import styles from "./product-details.module.css";

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box className={styles.row}>
    <Text size={2} color="default2">
      {label}
    </Text>
    <Text size={2} fontWeight="medium" textAlign="right">
      {children}
    </Text>
  </Box>
);

const AVALARA_TAX_CODE_SEARCH_URL = "https://taxcode.avatax.avalara.com/search?q=";

const ProductDetailsWidget = () => {
  const router = useRouter();
  const { appBridge } = useAppBridge();
  const rootRef = React.useRef<HTMLDivElement>(null);

  useWidgetAutoResize(rootRef);

  const productId = router.query.productId as string | undefined;

  const [{ data, fetching, error }] = useQuery({
    query: ProductTaxClassDocument,
    variables: { id: productId ?? "" },
    pause: !productId,
  });

  const { data: matches, isLoading: matchesLoading } = trpcClient.avataxMatches.getAll.useQuery();

  if (!productId) {
    return (
      <Box ref={rootRef}>
        <Callout type="error" title="Open this widget from a product's detail page" />
      </Box>
    );
  }

  if (error) {
    return (
      <Box ref={rootRef}>
        <Callout type="error" title="Could not load the product">
          {error.message}
        </Callout>
      </Box>
    );
  }

  if ((fetching && !data) || matchesLoading) {
    return (
      <Box ref={rootRef} display="flex" justifyContent="center" padding={2}>
        <SaleorThrobber size={iconSize.medium} />
      </Box>
    );
  }

  const resolution = resolveProductTaxCode(data?.product?.taxClass, matches ?? []);

  return (
    <Box ref={rootRef} display="flex" flexDirection="column" gap={3}>
      {resolution.status === "assigned" && (
        <>
          <Row label="Tax class">{resolution.taxClassName}</Row>
          <Row label="AvaTax tax code">
            <button
              type="button"
              className={styles.codeLink}
              onClick={() =>
                appBridge?.dispatch(
                  actions.Redirect({
                    to: AVALARA_TAX_CODE_SEARCH_URL + encodeURIComponent(resolution.avataxTaxCode),
                    newContext: true,
                  }),
                )
              }
            >
              {resolution.avataxTaxCode}
              <ExternalLink size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />
            </button>
          </Row>
          <StatusLabel tone="success">Taxed with the mapped AvaTax code</StatusLabel>
        </>
      )}

      {resolution.status === "unmapped" && (
        <>
          <Row label="Tax class">{resolution.taxClassName}</Row>
          <Row label="AvaTax tax code">Not mapped</Row>
          <Callout type="warning" title="AvaTax's default code will be used">
            This tax class has no AvaTax code mapped. Map it in the AvaTax app&apos;s tax code
            matcher to control how this product is taxed.
          </Callout>
        </>
      )}

      {resolution.status === "no-tax-class" && (
        <>
          <Row label="Tax class">None</Row>
          <Callout type="warning" title="AvaTax's default code will be used">
            This product has no tax class. Assign one to control how it is taxed.
          </Callout>
        </>
      )}
    </Box>
  );
};

export default ProductDetailsWidget;
