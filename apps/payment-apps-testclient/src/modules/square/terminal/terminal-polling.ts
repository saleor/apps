/*
 * Square Terminal's documented status backoff: 2, 4 and 8 seconds, then every 10 seconds. Each
 * pending answer adds an event to the Saleor transaction, so polling must not be faster.
 * One request runs at a time; cleanup stops a late response from scheduling another one.
 */
const STATUS_DELAYS_MS = [2_000, 4_000, 8_000];
const STEADY_DELAY_MS = 10_000;

export function scheduleTerminalPolling(poll: () => Promise<boolean>) {
  let stopped = false;
  let polls = 0;
  let timer: ReturnType<typeof setTimeout>;

  function schedule() {
    timer = setTimeout(async () => {
      try {
        await poll();
      } catch {
        // A transient request failure must not stop status recovery.
      }
      polls++;
      if (!stopped) schedule();
    }, STATUS_DELAYS_MS[polls] ?? STEADY_DELAY_MS);
  }

  schedule();

  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}
