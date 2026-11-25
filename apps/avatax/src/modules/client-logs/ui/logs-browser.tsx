import {
  Callout,
  IconButton,
  iconSize,
  iconStrokeWidthBySize,
  SettingsSection,
  Skeleton,
  StatusDot,
  type StatusTone,
} from "@saleor/apps-ui-next";
import { Box, Input, RangeInput, Switch, Text } from "@saleor/macaw-ui";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { type ClientLogValue } from "@/modules/client-logs/client-log";
import { trpcClient } from "@/modules/trpc/trpc-client";

import { formatDateForInput, formatDateForQuery, formatUserFriendlyDate } from "./format-date";
import styles from "./logs-browser.module.css";
import { useClientLogsPagination } from "./use-client-logs-pagination";

type LogsTypeSwitchState = "date" | "orderOrCheckoutID";

const LogsSkeleton = () => (
  <Box className={styles.padded} display="flex" flexDirection="column" gap={3}>
    {[0, 1, 2].map((i) => (
      <Skeleton key={i} display="block" __height="2.5rem" __width="100%" borderRadius={2} />
    ))}
  </Box>
);

const levelTone = (level: ClientLogValue["level"]): StatusTone =>
  level === "error" || level === "fatal"
    ? "error"
    : level === "warn"
    ? "warning"
    : level === "info"
    ? "info"
    : "neutral";

const LogsList = ({ logs }: { logs: Array<ClientLogValue> }) => (
  <Box className={styles.list}>
    {logs.map((log) => (
      <Box key={log.id} className={styles.row}>
        <Box className={styles.rowMain}>
          <StatusDot tone={levelTone(log.level)} />
          <Text size={1} color="default2" className={styles.date}>
            {formatUserFriendlyDate(new Date(log.date))}
          </Text>
          <Box className={styles.message}>
            <Text
              size={2}
              fontWeight="medium"
              color={levelTone(log.level) === "error" ? "critical1" : "default1"}
            >
              {log.message}
            </Text>
            <Text size={1} color="default2">
              {log.checkoutOrOrder === "order" ? "Order" : "Checkout"} {log.checkoutOrOrderId}
            </Text>
          </Box>
        </Box>
        {Object.keys(log.attributes).length > 0 ? (
          <details className={styles.attributes}>
            <summary>
              <Text size={1} color="default2">
                Details
              </Text>
            </summary>
            <pre>{JSON.stringify(log.attributes, null, 2)}</pre>
          </details>
        ) : null}
      </Box>
    ))}
  </Box>
);

const LogsPagiation = ({
  onForwardButtonClick,
  onBackwardButtonClick,
  isForwardButtonDisabled,
  isBackwardButtonDisabled,
}: {
  onForwardButtonClick: () => void;
  onBackwardButtonClick: () => void;
  isForwardButtonDisabled: boolean;
  isBackwardButtonDisabled: boolean;
}) => (
  <Box className={styles.pagination}>
    <IconButton
      aria-label="Newer logs"
      onClick={onBackwardButtonClick}
      disabled={isBackwardButtonDisabled}
      icon={<ChevronLeft size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
    />
    <IconButton
      aria-label="Older logs"
      onClick={onForwardButtonClick}
      disabled={isForwardButtonDisabled}
      icon={<ChevronRight size={iconSize.small} strokeWidth={iconStrokeWidthBySize.small} />}
    />
  </Box>
);

const EmptyLogs = ({ children }: { children: string }) => (
  <Box className={styles.padded}>
    <Text size={2} color="default2">
      {children}
    </Text>
  </Box>
);

const LogsByDate = () => {
  const {
    currentEvaluatedKey,
    goToNextEvaluatedKey,
    goToPreviousEvaluatedKey,
    isNextButtonDisabled,
    isPreviousButtonDisabled,
  } = useClientLogsPagination();

  const [rangeDates, setRangeDates] = useState<{ start: Date; end: Date }>(() => {
    const now = Date.now();
    const anHour = 60 * 60 * 1000;
    const hourFromNow = now - anHour;

    return {
      end: new Date(now),
      start: new Date(hourFromNow),
    };
  });

  const isRangeValid = rangeDates.start <= rangeDates.end;

  const { data, error, isLoading } = trpcClient.clientLogs.getByDate.useQuery(
    {
      startDate: formatDateForQuery(rangeDates.start),
      endDate: formatDateForQuery(rangeDates.end),
      lastEvaluatedKey: currentEvaluatedKey,
    },
    { enabled: isRangeValid },
  );

  const isEmpty = !isLoading && data?.clientLogs && data.clientLogs.length === 0;
  const isLoaded = !isLoading && data?.clientLogs && data.clientLogs.length > 0;
  const logs = (data?.clientLogs ?? []) as unknown as Array<ClientLogValue>;

  return (
    <>
      <Box className={styles.filters}>
        <Text size={2} color="default2">
          From
        </Text>
        <RangeInput
          onChange={(values) => {
            const [start, end] = values;
            const startDate = new Date(start);
            const endDate = new Date(end);

            if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
              // To restore originakl values into input, set state to the previous value
              setRangeDates((prev) => ({ ...prev }));

              return;
            }

            setRangeDates({
              start: startDate,
              end: endDate,
            });
          }}
          size="large"
          type="datetime-local"
          value={[formatDateForInput(rangeDates.start), formatDateForInput(rangeDates.end)]}
        >
          <Text size={2} color="default2" marginX={2}>
            To
          </Text>
        </RangeInput>
      </Box>
      {!isRangeValid && (
        <Box className={styles.padded}>
          <Callout type="error" title="“From” must be before “To”" />
        </Box>
      )}
      {error && (
        <Box className={styles.padded}>
          <Callout type="error" title="Could not load logs">
            {error.message}
          </Callout>
        </Box>
      )}
      {isEmpty && <EmptyLogs>No logs in this time range.</EmptyLogs>}
      {isLoaded && <LogsList logs={logs} />}
      {isLoading && <LogsSkeleton />}
      <LogsPagiation
        onForwardButtonClick={() => goToNextEvaluatedKey(data?.lastEvaluatedKey)}
        onBackwardButtonClick={() => goToPreviousEvaluatedKey()}
        isForwardButtonDisabled={isNextButtonDisabled(data?.lastEvaluatedKey)}
        isBackwardButtonDisabled={isPreviousButtonDisabled()}
      />
    </>
  );
};

const LogsByCheckoutOrOrderId = () => {
  const {
    currentEvaluatedKey,
    goToNextEvaluatedKey,
    goToPreviousEvaluatedKey,
    isNextButtonDisabled,
    isPreviousButtonDisabled,
  } = useClientLogsPagination();
  const [query, setQuery] = useState<string | null>(null);
  const { data, error, isLoading } = trpcClient.clientLogs.getByCheckoutOrOrderId.useQuery(
    { checkoutOrOrderId: query ?? "" }, // Set default to empty string, for typescript - but this will not be called
    { enabled: !!query },
  );

  const isEmpty = !isLoading && data?.clientLogs && data.clientLogs.length === 0;
  const isLoaded = !isLoading && data?.clientLogs && data.clientLogs.length > 0;
  const logs = (data?.clientLogs ?? []) as unknown as Array<ClientLogValue>;

  return (
    <>
      <Box className={styles.filters}>
        <Input
          width="100%"
          label="Order or checkout ID"
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          size="large"
          value={query ?? ""}
        />
      </Box>
      {error && (
        <Box className={styles.padded}>
          <Callout type="error" title="Could not load logs">
            {error.message}
          </Callout>
        </Box>
      )}
      {!query && <EmptyLogs>Enter a checkout or order ID to see its logs.</EmptyLogs>}
      {isEmpty && <EmptyLogs>No logs for this ID.</EmptyLogs>}
      {isLoaded && <LogsList logs={logs} />}
      {isLoading && query && <LogsSkeleton />}
      <LogsPagiation
        onForwardButtonClick={() => goToNextEvaluatedKey(data?.lastEvaluatedKey)}
        onBackwardButtonClick={() => goToPreviousEvaluatedKey()}
        isForwardButtonDisabled={isNextButtonDisabled(data?.lastEvaluatedKey)}
        isBackwardButtonDisabled={isPreviousButtonDisabled()}
      />
    </>
  );
};

export const LogsBrowser = () => {
  const [queryType, setQueryType] = useState<LogsTypeSwitchState>("date");

  return (
    <SettingsSection
      title="App logs"
      ownership="shop"
      description="What the app did for each checkout and order."
      headerEnd={
        <Switch
          defaultValue={queryType}
          onValueChange={(value) => {
            setQueryType(value as LogsTypeSwitchState);
          }}
        >
          <Switch.Item id="logs-browser-date" value="date">
            <Text size={2}>By time</Text>
          </Switch.Item>
          <Switch.Item id="logs-browser-orderOrCheckoutID" value="orderOrCheckoutID">
            <Text size={2}>By order or checkout ID</Text>
          </Switch.Item>
        </Switch>
      }
    >
      {queryType === "date" ? <LogsByDate /> : <LogsByCheckoutOrOrderId />}
    </SettingsSection>
  );
};
