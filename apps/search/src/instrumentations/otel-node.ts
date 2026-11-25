import { ATTR_SERVICE_VERSION } from "@opentelemetry/semantic-conventions";
import {
  ATTR_DEPLOYMENT_ENVIRONMENT_NAME,
  ATTR_SERVICE_INSTANCE_ID,
} from "@opentelemetry/semantic-conventions/incubating";
import { createAwsInstrumentation } from "@saleor/apps-otel/src/aws-instrumentation-factory";
import { createBatchSpanProcessor } from "@saleor/apps-otel/src/batch-span-processor-factory";
import { CronTraceSampler } from "@saleor/apps-otel/src/cron-trace-sampler";
import { createHttpInstrumentation } from "@saleor/apps-otel/src/http-instrumentation-factory";
import { ObservabilityAttributes } from "@saleor/apps-otel/src/observability-attributes";
import { createServiceInstanceId } from "@saleor/apps-otel/src/service-instance-id-factory";
import * as Sentry from "@sentry/nextjs";
import { registerOTel } from "@vercel/otel";

import pkg from "../../package.json";

registerOTel({
  serviceName: process.env.OTEL_SERVICE_NAME,
  attributes: {
    [ATTR_SERVICE_VERSION]: pkg.version,
    [ATTR_DEPLOYMENT_ENVIRONMENT_NAME]: process.env.ENV,
    [ATTR_SERVICE_INSTANCE_ID]: createServiceInstanceId(),
    [ObservabilityAttributes.COMMIT_SHA]: process.env.VERCEL_GIT_COMMIT_SHA,
    [ObservabilityAttributes.REPOSITORY_URL]: process.env.REPOSITORY_URL,
    // override attribute set by `@vercel/otel` - if you are using OSS version you can remove it
    env: undefined,
    [ObservabilityAttributes.VERCEL_ENV]: process.env.VERCEL_ENV,
  },
  // Every-minute cron ticks and the sync workers they start keep 10% of traces
  traceSampler: new CronTraceSampler({ cronPaths: ["/api/cron/", "/api/jobs/"] }),
  spanProcessors: [
    createBatchSpanProcessor({
      accessToken: process.env.OTEL_ACCESS_TOKEN,
    }),
  ],
  // DynamoDB (APL and the sync queue) gets operation spans; the aws-sdk's own HTTP calls are suppressed
  instrumentations: [createAwsInstrumentation(), createHttpInstrumentation()],
  // Sentry skips its own OTEL setup when OTEL is enabled (./sentry-node.ts), but its context manager is still required to isolate Sentry scopes per request
  contextManager: new Sentry.SentryContextManager(),
});
