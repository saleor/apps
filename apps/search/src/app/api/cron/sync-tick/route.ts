import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";
import { postToCronRoute, withCronAuthAppRouter } from "@saleor/apps-shared/cron";

import { env } from "../../../../env";
import { createLogger } from "../../../../lib/logger";
import { loggerContext } from "../../../../lib/logger-context";
import { syncQueueRepository as repository } from "../../../../modules/sync-queue/sync-queue";
import { type TenantClaim } from "../../../../modules/sync-queue/sync-queue-repository";

const logger = createLogger("sync-tick-cron");

/** Tenants synced at the same time. Each gets its own function invocation. */
const MAX_CONCURRENT_TENANTS = 10;
/** Longer than a run's 240 s budget, so a live worker never loses its tenant. */
const LEASE_MS = 330_000;

/**
 * Every minute: claim the tenants that waited longest and start one worker for each.
 *
 * TODO: move this to a Vercel Schedule once Schedules is GA (docs/architecture.md, section 6).
 */
const handler = withCronAuthAppRouter({ secret: env.CRON_SECRET, logger }, async (req) => {
  const now = new Date();
  const due = await repository.findDueTenants({ now, limit: MAX_CONCURRENT_TENANTS });
  const claims = await Promise.all(
    due.map((tenant) =>
      repository.claimTenant({ tenant, now, leaseMs: LEASE_MS }).catch((error) => {
        logger.warn("Failed to claim a tenant", { saleorApiUrl: tenant.saleorApiUrl, error });

        return null;
      }),
    ),
  );
  const workerUrl = new URL("/api/jobs/sync-tenant", env.APP_API_BASE_URL ?? req.url);

  const dispatched = await Promise.all(
    claims
      .filter((claim): claim is TenantClaim => claim !== null)
      .map(async (claim) => {
        try {
          const response = await postToCronRoute({
            url: workerUrl,
            secret: env.CRON_SECRET,
            body: claim,
          });

          if (response.status !== 202) {
            throw new Error(`Worker answered ${response.status}`);
          }

          return true;
        } catch (error) {
          logger.warn("Failed to start a worker, the tenant stays due", {
            saleorApiUrl: claim.saleorApiUrl,
            error,
          });
          await repository.releaseTenant({
            claim,
            hasWorkLeft: true,
            failed: false,
            nextRunAt: now,
          });

          return false;
        }
      }),
  );

  return Response.json({ dispatched: dispatched.filter(Boolean).length });
});

export const GET = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(handler),
  loggerContext,
);
