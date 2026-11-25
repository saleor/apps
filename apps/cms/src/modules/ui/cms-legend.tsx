import { AsideInfoCard } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

const steps = [
  "Add a CMS configuration with credentials and fields mapping.",
  "Connect channels to it. Their product variant changes then sync automatically.",
  "Run the initial sync once to send products that already exist.",
];

export const CmsLegend = () => (
  <AsideInfoCard title="How it works">
    <Box as="ol" display="flex" flexDirection="column" gap={2} margin={0} padding={0}>
      {steps.map((step, index) => (
        <Box as="li" key={step} display="flex" gap={2}>
          <Text size={2} color="default2">
            {index + 1}.
          </Text>
          <Text size={2} color="default2">
            {step}
          </Text>
        </Box>
      ))}
    </Box>
  </AsideInfoCard>
);
