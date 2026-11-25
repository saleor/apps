import { Pill, type StatusTone } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import styles from "./variants-sync-status-list.module.css";

export type VariantsSyncStatusListItem = {
  productID: string;
  productName: string;
  variantName: string;
  variantId: string;
  status: "pending" | "uploading" | "success" | "error";
};

const statusPill: Record<
  VariantsSyncStatusListItem["status"],
  { label: string; tone: StatusTone } | null
> = {
  pending: null,
  uploading: { label: "Uploading", tone: "info" },
  success: { label: "Uploaded", tone: "success" },
  error: { label: "Failed", tone: "error" },
};

const NameWithId = ({ name, id }: { name: string; id: string }) => (
  <Box className={styles.cell}>
    <Text size={3} fontWeight="medium">
      {name}
    </Text>
    <Text size={1} color="default2" className={styles.id} title={id}>
      {id}
    </Text>
  </Box>
);

export const VariantsSyncStatusList = ({
  variants,
}: {
  variants: Array<VariantsSyncStatusListItem>;
}) => (
  <Box>
    <Box className={`${styles.row} ${styles.head}`}>
      <Text size={2} color="default2">
        Product
      </Text>
      <Text size={2} color="default2">
        Variant
      </Text>
      <Text size={2} color="default2">
        Status
      </Text>
    </Box>
    {variants.map((variant) => {
      const pill = statusPill[variant.status];

      return (
        <Box key={variant.variantId} className={styles.row}>
          <NameWithId name={variant.productName} id={variant.productID} />
          <NameWithId name={variant.variantName} id={variant.variantId} />
          <Box>{pill && <Pill tone={pill.tone}>{pill.label}</Pill>}</Box>
        </Box>
      );
    })}
  </Box>
);
