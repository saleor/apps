export const OUTBOUND_REQUEST_TIMEOUT_MS = 20_000;

export type FetchWithTimeoutOptions = {
  service: string;
  timeoutMs?: number;
  fetch?: typeof globalThis.fetch;
};

/**
 * Drop-in `fetch` wrapper that gives up on stalled requests while honouring the caller's abort
 * signal and optional injected `fetch` implementation.
 */
export const fetchWithTimeout = async (
  input: Parameters<typeof globalThis.fetch>[0],
  init: RequestInit,
  {
    service,
    timeoutMs = OUTBOUND_REQUEST_TIMEOUT_MS,
    fetch: fetchImpl = globalThis.fetch,
  }: FetchWithTimeoutOptions,
) => {
  const controller = new AbortController();
  const callerSignal = init.signal;
  let timedOut = false;
  const cancelFromCaller = () => controller.abort(callerSignal?.reason);

  if (callerSignal?.aborted) cancelFromCaller();
  else callerSignal?.addEventListener("abort", cancelFromCaller, { once: true });

  const timeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetchImpl(input, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut) {
      throw new Error(`${service} request timed out after ${timeoutMs / 1000} seconds.`, {
        cause: error,
      });
    }

    throw error;
  } finally {
    clearTimeout(timeout);
    callerSignal?.removeEventListener("abort", cancelFromCaller);
  }
};
