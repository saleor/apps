import { resolveHostAddress } from "@saleor/e2e-saleor";

import { ports } from "./env";

export { ports };
const hostAddress = resolveHostAddress();

export const appUrl = `http://${hostAddress}:${ports.app}`;
export const TABLE = "search-e2e-main";
export const CRON_SECRET = "e2e-cron-secret";
export const PREFIX = "e2e";

/** The app's environment, the same for `next build` and `next start`. */
export const appEnv = {
  APL: "dynamodb",
  DYNAMODB_MAIN_TABLE_NAME: TABLE,
  AWS_REGION: "us-east-1",
  AWS_ACCESS_KEY_ID: "local",
  AWS_SECRET_ACCESS_KEY: "local",
  AWS_ENDPOINT_URL_DYNAMODB: `http://localhost:${ports.dynamodb}`,
  SECRET_KEY: "e2e".repeat(16),
  CRON_SECRET,
  APP_API_BASE_URL: appUrl,
  ALGOLIA_HOST_URL: `http://localhost:${ports.algolia}`,
  APP_LOG_LEVEL: "info",
};
