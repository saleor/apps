import { SettingsSection } from "@saleor/apps-ui-next";
import { Box, Button, Text } from "@saleor/macaw-ui";

import { type SourceOption } from "../ui-types";
import { SourceLogo } from "./source-logo";
import styles from "./source-picker.module.css";

export const SourcePicker = ({
  onSelect,
  sources,
}: {
  onSelect: (sourceId: SourceOption["id"]) => void;
  sources: SourceOption[];
}) => (
  <SettingsSection
    title="Catalog sources"
    description="Every source uses the same preview and import flow."
  >
    <Box as="ul" className={styles.list}>
      {sources.map((source) => {
        const isAvailable = source.availability === "available";

        return (
          <li key={source.id} className={styles.row}>
            <SourceLogo source={source} />
            <Box display="flex" flexDirection="column" gap={0.5}>
              <Text as="h3" size={3} fontWeight="medium">
                {source.name}
              </Text>
              <Text size={2} color="default2">
                {source.description}
              </Text>
            </Box>
            <Button
              type="button"
              size="small"
              variant={isAvailable ? "secondary" : "tertiary"}
              disabled={!isAvailable}
              onClick={() => onSelect(source.id)}
              aria-label={isAvailable ? `Start ${source.name} import` : undefined}
            >
              {isAvailable ? "Start" : "Coming soon"}
            </Button>
          </li>
        );
      })}
    </Box>
  </SettingsSection>
);
