import { context, ROOT_CONTEXT, trace } from "@opentelemetry/api";
import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSamplingDecision } from "@saleor/apps-otel/src/cron-trace-sampler";
import { ObservabilityAttributes } from "@saleor/apps-otel/src/observability-attributes";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";
import { withCronAuthAppRouter } from "@saleor/apps-shared/cron";
import { after } from "next/server";
import { z } from "zod";

import { saleorApp } from "../../../../../saleor-app";
import { env } from "../../../../env";
import { flushSpans } from "../../../../lib/flush-spans";
import { createLogger } from "../../../../lib/logger";
import { loggerContext } from "../../../../lib/logger-context";
import { syncQueueRepository as repository } from "../../../../modules/sync-queue/sync-queue";
import { syncTenant } from "../../../../modules/sync-queue/sync-tenant";

const logger = createLogger("sync-tenant-job");

const claimSchema = z.object({
  saleorApiUrl: z.string(),
  appId: z.string(),
  leaseUntil: z.string(),
  markerVersion: z.number(),
  failCount: z.number(),
});

/** Answers 202 right away; the run continues after the response, up to `maxDuration`. */
const handler = withCronAuthAppRouter({ secret: env.CRON_SECRET, logger }, async (req) => {
  const claim = claimSchema.safeParse(await req.json().catch(() => null));

  if (!claim.success) {
    return Response.json({ error: "Invalid request" }, { status: 400 });
  }

  loggerContext.set(ObservabilityAttributes.SALEOR_API_URL, claim.data.saleorApiUrl);
  loggerContext.set(
    ObservabilityAttributes.TENANT_DOMAIN,
    new URL(claim.data.saleorApiUrl).hostname,
  );

  /*
   * A fresh trace: @vercel/otel force-ends spans still open when the request's trace ends. It is
   * kept exactly when this request's trace is (see CronTraceSampler).
   */
  const sampled = trace.getActiveSpan()?.isRecording() ?? false;

  after(() =>
    context.with(withSamplingDecision(ROOT_CONTEXT, sampled), async () => {
      logger.info("Tenant claimed, starting its sync run", { failCount: claim.data.failCount });

      try {
        await syncTenant({ claim: claim.data, apl: saleorApp.apl, repository });
      } catch (error) {
        logger.error("Sync run crashed, the lease will expire and the tenant is retried", {
          error,
        });
      } finally {
        await flushSpans();
      }
    }),
  );

  return new Response(null, { status: 202 });
});

export const POST = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(handler),
  loggerContext,
);

export const maxDuration = 300;
