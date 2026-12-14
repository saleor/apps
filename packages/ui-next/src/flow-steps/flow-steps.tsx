import { Text } from "@saleor/macaw-ui";
import clsx from "clsx";
import { Check } from "lucide-react";
import { type ReactNode } from "react";

import styles from "./flow-steps.module.css";

export interface FlowStep {
  /** Defaults to the step's position; set it when steps are added or removed at runtime. */
  id?: string;
  text: ReactNode;
  /** Swaps the number for a check mark. */
  done?: boolean;
}

export interface FlowStepsProps {
  steps: FlowStep[];
  "data-test-id"?: string;
}

/** Numbered "how it works" list for an `AsideInfoCard` in the left rail. */
export const FlowSteps = ({ steps, "data-test-id": dataTestId }: FlowStepsProps): JSX.Element => (
  <ol className={styles.flow} data-test-id={dataTestId}>
    {steps.map((step, index) => (
      <li key={step.id ?? index} className={styles.step}>
        <span className={clsx(styles.number, step.done && styles.done)}>
          {step.done ? <Check size={12} strokeWidth={3} aria-label="Done" /> : index + 1}
        </span>
        <Text size={2} color={step.done ? "default1" : "default2"}>
          {step.text}
        </Text>
      </li>
    ))}
  </ol>
);

FlowSteps.displayName = "FlowSteps";
