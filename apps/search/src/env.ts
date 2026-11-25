import { booleanEnv } from "@saleor/apps-shared/boolean-env";
import { headerSecretEnv } from "@saleor/apps-shared/header-secret-env";
import {
  newSecretKeyRuntimeEnv,
  newSecretKeyServerSchema,
} from "@saleor/apps-shared/secret-key-resolution";
import { formatEnvValidationError } from "@saleor/errors";
import {
  staleInstallationsCleanupRuntimeEnv,
  staleInstallationsCleanupServerSchema,
} from "@saleor/stale-installations-cleanup/env";
import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  client: {
    NEXT_PUBLIC_SENTRY_DSN: z.string().optional(),
    NEXT_PUBLIC_ALGOLIA_TIMEOUT_MS: z.coerce.number().default(5000),
  },
  server: {
    ...staleInstallationsCleanupServerSchema,
    /*
     * Shared secret Vercel Cron sends as `Authorization: Bearer <value>`. Optional so existing
     * deployments keep booting without it; the cron routes refuse every request while it is unset.
     */
    CRON_SECRET: headerSecretEnv.optional(),
    ALLOWED_DOMAIN_PATTERN: z.string().optional(),
    // Points the sync worker's Algolia client at another host, e.g. `http://localhost:14421` for a fake Algolia in e2e tests
    ALGOLIA_HOST_URL: z.string().url().optional(),
    // The sync queue lives in the DynamoDB main table, so DynamoDB is the only supported APL
    APL: z.enum(["dynamodb"]).default("dynamodb"),
    APP_API_BASE_URL: z.string().optional(),
    APP_IFRAME_BASE_URL: z.string().optional(),
    APP_LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace"]).default("info"),
    MANIFEST_APP_ID: z.string().default("saleor.app.search"),
    OTEL_ENABLED: booleanEnv.defaultFalse,
    OTEL_SERVICE_NAME: z.string().optional(),
    PORT: z.coerce.number().default(3000),
    SECRET_KEY: z.string(),
    VERCEL_URL: z.string().optional(),
    VERCEL_GIT_COMMIT_SHA: z.string().optional(),
    OTEL_ACCESS_TOKEN: headerSecretEnv.optional(),
    VERCEL_ENV: z.string().optional(),
    REPOSITORY_URL: z.string().optional(),
    NEXT_RUNTIME: z.string().optional(),
    ...newSecretKeyServerSchema,
  },
  shared: {
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    ENV: z.enum(["local", "development", "staging", "production"]).default("local"),
  },
  runtimeEnv: {
    ...staleInstallationsCleanupRuntimeEnv,
    CRON_SECRET: process.env.CRON_SECRET,
    ALLOWED_DOMAIN_PATTERN: process.env.ALLOWED_DOMAIN_PATTERN,
    ALGOLIA_HOST_URL: process.env.ALGOLIA_HOST_URL,
    APL: process.env.APL,
    APP_API_BASE_URL: process.env.APP_API_BASE_URL,
    APP_IFRAME_BASE_URL: process.env.APP_IFRAME_BASE_URL,
    APP_LOG_LEVEL: process.env.APP_LOG_LEVEL,
    MANIFEST_APP_ID: process.env.MANIFEST_APP_ID,
    ENV: process.env.ENV,
    NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
    NODE_ENV: process.env.NODE_ENV,
    OTEL_ENABLED: process.env.OTEL_ENABLED,
    OTEL_SERVICE_NAME: process.env.OTEL_SERVICE_NAME,
    PORT: process.env.PORT,
    SECRET_KEY: process.env.SECRET_KEY,
    VERCEL_URL: process.env.VERCEL_URL,
    VERCEL_GIT_COMMIT_SHA: process.env.VERCEL_GIT_COMMIT_SHA,
    OTEL_ACCESS_TOKEN: process.env.OTEL_ACCESS_TOKEN,
    VERCEL_ENV: process.env.VERCEL_ENV,
    REPOSITORY_URL: process.env.REPOSITORY_URL,
    NEXT_RUNTIME: process.env.NEXT_RUNTIME,
    NEXT_PUBLIC_ALGOLIA_TIMEOUT_MS: process.env.NEXT_PUBLIC_ALGOLIA_TIMEOUT_MS,
    ...newSecretKeyRuntimeEnv,
  },
  isServer: typeof window === "undefined" || process.env.NODE_ENV === "test",
  onValidationError: formatEnvValidationError,
});
