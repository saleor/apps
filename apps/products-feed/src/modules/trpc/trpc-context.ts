import { SALEOR_API_URL_HEADER, SALEOR_AUTHORIZATION_BEARER_HEADER } from "@saleor/app-sdk/headers";
import { type inferAsyncReturnType } from "@trpc/server";
import type * as trpcNext from "@trpc/server/adapters/next";

export const createTrpcContext = async ({ req }: trpcNext.CreateNextContextOptions) => {
  return {
    token: req.headers[SALEOR_AUTHORIZATION_BEARER_HEADER] as string | undefined,
    saleorApiUrl: req.headers[SALEOR_API_URL_HEADER] as string | undefined,
    appId: undefined as undefined | string,
    jwks: undefined as undefined | string,
    ssr: undefined as undefined | boolean,
  };
};

export type TrpcContext = inferAsyncReturnType<typeof createTrpcContext>;
