import { TextLink } from "@saleor/apps-ui";
import { AsideInfoCard } from "@saleor/apps-ui-next";
import { Text } from "@saleor/macaw-ui";

import styles from "./search-legend.module.css";

const ALGOLIA_API_KEYS_URL = "https://www.algolia.com/account/api-keys/all";

const FLOW = [
  "Saleor tells the app which products, categories and pages changed.",
  "The app reads their current state from Saleor, once per channel.",
  "Algolia gets one record per variant and channel, usually within a minute.",
];

export const SearchLegend = () => (
  <AsideInfoCard
    title="How syncing works"
    fold={{
      title: "Find your Algolia keys",
      children: (
        <ol className={styles.steps}>
          <li>
            <Text size={2}>In Algolia, open Settings → API Keys.</Text>
          </li>
          <li>
            <Text size={2}>Copy the Application ID and the Write API Key.</Text>
          </li>
          <li>
            <Text size={2}>
              Never use the Search-Only key here: the app writes records.{" "}
              <TextLink href={ALGOLIA_API_KEYS_URL} newTab>
                Open Algolia
              </TextLink>
            </Text>
          </li>
        </ol>
      ),
    }}
  >
    <ol className={styles.flow}>
      {FLOW.map((step, index) => (
        <li key={step} className={styles.flowStep}>
          <span className={styles.flowNumber}>{index + 1}</span>
          <Text size={2} color="default2">
            {step}
          </Text>
        </li>
      ))}
    </ol>
  </AsideInfoCard>
);
