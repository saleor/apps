import { SALEOR_API_URL_HEADER, SALEOR_AUTHORIZATION_BEARER_HEADER } from "@saleor/app-sdk/headers";
import { type inferAsyncReturnType } from "@trpc/server";
import { type FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";

export const createTrpcContext = async ({ req }: FetchCreateContextFnOptions) => {
  return {
    token: req.headers.get(SALEOR_AUTHORIZATION_BEARER_HEADER) ?? undefined,
    saleorApiUrl: req.headers.get(SALEOR_API_URL_HEADER) ?? undefined,
    appId: undefined as undefined | string,
    jwks: undefined as undefined | string,
    ssr: undefined as undefined | boolean,
  };
};

export type TrpcContext = inferAsyncReturnType<typeof createTrpcContext>;
