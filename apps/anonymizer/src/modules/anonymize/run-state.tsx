import { TextLink } from "@saleor/apps-ui";
import { Callout } from "@saleor/apps-ui-next";
import { Box, Text } from "@saleor/macaw-ui";

import styles from "./run-state.module.css";

export type Failure = {
  id: string;
  label: string;
  /**
   * When set, the failure renders as a link to the record in the Dashboard.
   * Records without a Dashboard detail page (e.g. checkouts) omit it and render
   * as plain text instead.
   */
  dashboardPath?: string;
};

export type RunState = {
  running: boolean;
  done: number;
  total: number;
  failures: Failure[];
  /** Set after the run finished, so the summary stays visible. */
  finishedSummary: string | null;
};

export const idleRun: RunState = {
  running: false,
  done: 0,
  total: 0,
  failures: [],
  finishedSummary: null,
};

export const RunProgress = ({ run, label }: { run: RunState; label: string }) => {
  if (!run.running) {
    return null;
  }

  return (
    <Box display="flex" flexDirection="column" gap={1} width="100%">
      <progress className={styles.progress} value={run.done} max={run.total} aria-label={label} />
      <Text size={1} color="default2">{`${run.done} of ${run.total}`}</Text>
    </Box>
  );
};

export const RunResult = ({ run }: { run: RunState }) => {
  if (run.running || !run.finishedSummary) {
    return null;
  }

  if (run.failures.length === 0) {
    return (
      <Text size={2} color="success1">
        {run.finishedSummary}
      </Text>
    );
  }

  return (
    <Callout type="error" title={run.finishedSummary}>
      <Box as="ul" className={styles.failures}>
        {run.failures.map((failure) => (
          <li key={failure.id}>
            {failure.dashboardPath ? (
              <TextLink href={failure.dashboardPath} newTab>
                {failure.label}
              </TextLink>
            ) : (
              failure.label
            )}
          </li>
        ))}
      </Box>
    </Callout>
  );
};
