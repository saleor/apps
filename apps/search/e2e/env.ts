/* eslint-disable node/no-process-env -- the suite's own settings, read before anything starts */
import { z } from "zod";

const port = (fallback: number) => z.coerce.number().int().positive().default(fallback);

/**
 * Host ports this suite publishes. The defaults keep it clear of the other e2e suites, so they
 * can run side by side; set the `E2E_*` variable to move one off a busy port.
 */
export const ports = z
  .object({
    saleor: port(18500),
    dynamodb: port(18520),
    app: port(14520),
    algolia: port(14521),
    dynamodbIntegration: port(18522),
  })
  .parse({
    saleor: process.env.E2E_SALEOR_PORT,
    dynamodb: process.env.E2E_DYNAMODB_PORT,
    app: process.env.E2E_APP_PORT,
    algolia: process.env.E2E_ALGOLIA_PORT,
    dynamodbIntegration: process.env.E2E_DYNAMODB_INTEGRATION_PORT,
  });
