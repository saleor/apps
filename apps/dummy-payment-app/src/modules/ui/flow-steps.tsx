import { Text } from "@saleor/macaw-ui";
import { Check } from "lucide-react";
import { type ReactNode } from "react";

import styles from "./flow-steps.module.css";

/** Numbered how-it-works list for an `AsideInfoCard`; a `done` step swaps its number for a check. */
export const FlowSteps = ({ steps }: { steps: { text: ReactNode; done?: boolean }[] }) => (
  <ol className={styles.flow}>
    {steps.map((step, index) => (
      <li key={index} className={styles.step}>
        <span className={step.done ? `${styles.number} ${styles.done}` : styles.number}>
          {step.done ? <Check size={12} strokeWidth={3} aria-label="Done" /> : index + 1}
        </span>
        <Text size={2} color={step.done ? "default1" : "default2"}>
          {step.text}
        </Text>
      </li>
    ))}
  </ol>
);
