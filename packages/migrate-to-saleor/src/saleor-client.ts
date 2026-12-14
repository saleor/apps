import { err, ok, type Result } from "neverthrow";

import {
  ImportAbortedError,
  SaleorAuthError,
  SaleorImportClientError,
  SaleorRequestError,
} from "./errors";
import { fetchWithTimeout, OUTBOUND_REQUEST_TIMEOUT_MS } from "./fetch-with-timeout";

export { ImportAbortedError, SaleorAuthError, SaleorImportClientError, SaleorRequestError };

export type GraphQLDocument<TData, TVariables> = {
  toString(): string;
  readonly __apiType?: (variables: TVariables) => TData;
};

type Execute = <TData, TVariables extends Record<string, unknown>>(
  document: GraphQLDocument<TData, TVariables>,
  variables: TVariables,
) => Promise<Result<TData, SaleorImportClientError>>;

export type SaleorImportClient = {
  query: Execute;
  mutation: Execute;
};

export type SaleorAuthProvider = () => string | undefined | Promise<string | undefined>;

export type CreateSaleorImportClientOptions = {
  saleorApiUrl: string;
  /** Called before every request so short-lived Dashboard or CLI tokens stay fresh. */
  auth: SaleorAuthProvider;
  fetch?: typeof globalThis.fetch;
  timeoutMs?: number;
  /** Sent only in non-browser runtimes so browser requests avoid extra CORS preflight headers. */
  userAgent?: string;
  signal?: AbortSignal;
};

type GraphQLResponsePayload<TData> = {
  data?: TData | null;
  errors?: Array<{
    message?: string;
    extensions?: { code?: string };
  }>;
};

const isBrowserRuntime = () => typeof globalThis !== "undefined" && "window" in globalThis;

const formatGraphQLErrors = (
  errors: ReadonlyArray<{ message?: string; extensions?: { code?: string } }>,
) =>
  errors
    .map((item) => item.message?.trim())
    .filter((message): message is string => Boolean(message))
    .join("; ");

/**
 * Lightweight `fetch`-based Saleor GraphQL client with per-request async token resolution,
 * configurable timeout, and `AbortSignal` support.
 */
export const createSaleorImportClient = ({
  saleorApiUrl,
  auth,
  fetch: fetchImpl = globalThis.fetch,
  timeoutMs = OUTBOUND_REQUEST_TIMEOUT_MS,
  userAgent,
  signal,
}: CreateSaleorImportClientOptions): SaleorImportClient => {
  const execute: Execute = async <TData, TVariables extends Record<string, unknown>>(
    document: GraphQLDocument<TData, TVariables>,
    variables: TVariables,
  ): Promise<Result<TData, SaleorImportClientError>> => {
    if (signal?.aborted) {
      return err(new ImportAbortedError());
    }

    let token: string | undefined;

    try {
      token = await auth();
    } catch (error) {
      if (signal?.aborted) {
        return err(new ImportAbortedError(undefined, { cause: error }));
      }

      return err(
        new SaleorAuthError(
          error instanceof Error ? error.message : "Failed to obtain Saleor authentication token.",
          { cause: error },
        ),
      );
    }

    if (!token) {
      return err(new SaleorAuthError());
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Authorization-Bearer": token,
    };

    if (userAgent && !isBrowserRuntime()) {
      headers["User-Agent"] = userAgent;
    }

    let response: Response;

    try {
      response = await fetchWithTimeout(
        saleorApiUrl,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            query: document.toString(),
            variables,
          }),
          signal,
        },
        { service: "Saleor", timeoutMs, fetch: fetchImpl },
      );
    } catch (error) {
      if (signal?.aborted) {
        return err(new ImportAbortedError(undefined, { cause: error }));
      }

      return err(
        new SaleorRequestError(error instanceof Error ? error.message : "Saleor request failed.", {
          cause: error,
        }),
      );
    }

    let payload: GraphQLResponsePayload<TData> | null = null;

    try {
      payload = (await response.json()) as GraphQLResponsePayload<TData>;
    } catch (error) {
      if (!response.ok) {
        return err(
          new SaleorRequestError(`Saleor returned HTTP ${response.status}.`, {
            status: response.status,
            cause: error,
          }),
        );
      }

      return err(
        new SaleorRequestError("Saleor returned an invalid JSON response.", {
          status: response.status,
          cause: error,
        }),
      );
    }

    const graphQLErrors = (payload?.errors ?? []).map((item) => ({
      message: item.message ?? "Unknown GraphQL error",
      ...(item.extensions?.code ? { code: item.extensions.code } : {}),
    }));

    if (graphQLErrors.length > 0) {
      return err(
        new SaleorRequestError(
          formatGraphQLErrors(graphQLErrors) || `Saleor returned HTTP ${response.status}.`,
          {
            status: response.status,
            graphQLErrors,
          },
        ),
      );
    }

    if (!response.ok) {
      return err(
        new SaleorRequestError(`Saleor returned HTTP ${response.status}.`, {
          status: response.status,
        }),
      );
    }

    if (!payload?.data) {
      return err(
        new SaleorRequestError("Saleor returned an empty response.", {
          status: response.status,
        }),
      );
    }

    return ok(payload.data);
  };

  return {
    query: execute,
    mutation: execute,
  };
};
