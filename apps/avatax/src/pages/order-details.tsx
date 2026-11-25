// This is rendered as SSR hence we import styles again as `_app.tsx` has no ssr wrapper
import "@saleor/macaw-ui/style";
import "@saleor/apps-ui-next/style";
import "../styles/globals.css";

import { Box, Text, ThemeProvider } from "@saleor/macaw-ui";
import { type GetServerSideProps } from "next";

import styles from "./order-details.module.css";

export const getServerSideProps: GetServerSideProps = async ({ query }) => {
  return {
    props: {
      skipApp: true,
      queryParams: query,
    },
  };
};

/** Known fields sent by `/api/order-details`; anything else is shown with its raw key. */
const labels: Record<string, string> = {
  exemptNo: "Exemption number",
  totalTaxable: "Total taxable",
  totalExempt: "Total exempt",
};

const OrderDetailsPage = ({ queryParams }: { queryParams: Record<string, string> }) => {
  return (
    <ThemeProvider>
      <Box className={styles.list}>
        {Object.entries(queryParams).map(([key, value]) => (
          <Box key={key} className={styles.row}>
            <Text size={2} color="default2">
              {labels[key] ?? key}
            </Text>
            <Text size={2} fontWeight="medium" color={value.length ? "default1" : "default2"}>
              {value.length ? value : "—"}
            </Text>
          </Box>
        ))}
      </Box>
    </ThemeProvider>
  );
};

export default OrderDetailsPage;
