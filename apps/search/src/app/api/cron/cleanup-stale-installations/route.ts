import { wrapWithLoggerContextAppRouter } from "@saleor/apps-logger/node";
import { withSpanAttributesAppRouter } from "@saleor/apps-otel/src/with-span-attributes";
import { withCronAuthAppRouter } from "@saleor/apps-shared/cron";
import { cleanupStaleInstallations } from "@saleor/stale-installations-cleanup";

import { apl, dynamoMainTable } from "../../../../../saleor-app";
import { env } from "../../../../env";
import { createLogger } from "../../../../lib/logger";
import { loggerContext } from "../../../../lib/logger-context";

const logger = createLogger("cleanup-stale-installations-cron");
const table = dynamoMainTable;

const handler = withCronAuthAppRouter({ secret: env.CRON_SECRET, logger }, async () => {
  const { status, body } = await cleanupStaleInstallations({
    getInstallations: () => apl.getAll(),
    table,
    cloudApiUrl: env.SALEOR_CLOUD_API_URL,
    oidcAudience: env.SALEOR_CLOUD_OIDC_AUDIENCE,
    rootDomains: env.SALEOR_CLOUD_ROOT_DOMAINS,
    dryRun: env.STALE_INSTALLATIONS_CLEANUP_DRY_RUN,
    logger,
  });

  return Response.json(body, { status });
});

export const GET = wrapWithLoggerContextAppRouter(
  withSpanAttributesAppRouter(handler),
  loggerContext,
);

export const maxDuration = 300;
