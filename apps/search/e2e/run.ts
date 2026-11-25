/* eslint-disable node/no-process-env -- passes the suite environment to the processes it starts */
import { execFileSync } from "node:child_process";

import { appEnv } from "./config";

/**
 * `build` or `test` runs only that half, so CI (saleor-e2e.yml) builds once for every Saleor
 * version. `test` runs the queue's DynamoDB tests, then the suite against a local Saleor, with
 * a fake Algolia.
 */
const options = { env: { ...process.env, ...appEnv }, stdio: "inherit" as const };
const step = process.argv[2];

if (step !== "test") execFileSync("pnpm", ["build"], options);
if (step !== "build") {
  execFileSync("pnpm", ["run", "test:integration"], options);
  execFileSync("pnpm", ["exec", "vitest", "run", "--project=e2e"], options);
}
