import { withSentryConfig } from "@sentry/nextjs/config";
import { type NextConfig } from "next";

/*
 * Dashboard loads the iframe from APP_IFRAME_BASE_URL (a tunnel in local development). Next 16 blocks
 * dev resources like /_next/hmr from other origins, and after repeated HMR reconnect failures it
 * reloads the iframe at its current path. That URL no longer carries Dashboard's ?saleorApiUrl, so
 * App Bridge comes back without it and every tRPC call fails with "Token and Saleor API URL unknown".
 */
const iframeHost = process.env.APP_IFRAME_BASE_URL
  ? new URL(process.env.APP_IFRAME_BASE_URL).hostname
  : undefined;

const nextConfig: NextConfig = {
  reactStrictMode: true,
  allowedDevOrigins: iframeHost ? [iframeHost] : undefined,
  transpilePackages: [
    "@saleor/apps-shared",
    "@saleor/apps-otel",
    "@saleor/apps-logger",
    "@saleor/apps-ui",
    "@saleor/apps-ui-next",
    "@saleor/webhook-utils",
    "@saleor/react-hook-form-macaw",
  ],
  experimental: {
    optimizePackageImports: [
      "@sentry/nextjs",
      "@sentry/node",
      "@saleor/app-sdk",
      "@trpc/server",
      "@trpc/client",
      "@trpc/react-query",
      "@trpc/next",
    ],
  },
  bundlePagesRouterDependencies: true,
  serverExternalPackages: [
    /*
     * Share one @opentelemetry/api instance between instrumentation and routes. With a bundled
     * copy, tracers created at module load (e.g. app-sdk DynamoAPL) stay no-op when a route
     * loads before register(), which happens on Vercel since Next 16.
     */
    "@opentelemetry/api",
    "@aws-sdk/client-dynamodb",
    "@aws-sdk/lib-dynamodb",
    "@aws-sdk/util-dynamodb",
    "dynamodb-toolbox",
  ],
};

// Make sure to export sentry config as the last one - https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/#apply-instrumentation-to-your-app
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: true,
  widenClientFileUpload: true,
  tunnelRoute: "/monitoring",
  webpack: {
    // Sentry's API route wrapper stops @vercel/otel from recording spans when Sentry tracing is off. Errors are still captured via onRequestError (src/instrumentation.ts)
    autoInstrumentServerFunctions: false,
    treeshake: {
      removeDebugLogging: true,
    },
  },
});
