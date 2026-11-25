import { SettingsSection } from "@saleor/apps-ui-next";
import { Button, Text } from "@saleor/macaw-ui";

import styles from "./index-settings-section.module.css";

type Props = {
  disabled: boolean;
  applying: boolean;
  onApply: () => void;
};

export const IndexSettingsSection = ({ disabled, applying, onApply }: Props) => (
  <SettingsSection
    id="index-settings"
    title="Index settings"
    ownership="shop"
    description="Recommended Algolia settings for the indexes this app writes. Applying them overwrites the same settings if you changed them in Algolia."
    headerEnd={
      <Button
        variant="secondary"
        size="small"
        type="button"
        disabled={disabled || applying}
        onClick={onApply}
      >
        Apply recommended settings
      </Button>
    }
  >
    <ul className={styles.bullets}>
      <li>
        <Text size={2}>
          Group variants of one product into a single result (distinct on productId)
        </Text>
      </li>
      <li>
        <Text size={2}>Search name, description, category and collections</Text>
      </li>
      <li>
        <Text size={2}>
          Filter by category, collection, price, product type, stock and attributes
        </Text>
      </li>
    </ul>
  </SettingsSection>
);
