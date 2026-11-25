import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { baseComposeFile, composeCommand } from "./compose";
import { type DockerOptions } from "./docker";
import { log, poll, step } from "./progress";
import { dashboardTag, ensureSnapshot, saleorTag, type Snapshot } from "./snapshot";

export type SaleorStackOptions = {
  /** The Compose project. One per suite, so suites run side by side. */
  project: string;
  /** Host ports the suite publishes; each suite owns its defaults (`e2e/env.ts`). */
  ports: { saleor: number; dashboard?: number; dynamodb?: number };
  profiles?: ("dashboard" | "dynamodb")[];
  /** The suite's own services, merged into the same project. */
  composeFiles?: string[];
  /**
   * Saleor builds the `saleor-api-url` it sends apps from the Site domain, so it must be
   * the host the app and the tests call; `apiUrl` uses it too. `localhost:<saleor port>`
   * by default.
   */
  siteDomain?: string;
  defaultChannelSlug?: string;
  /** `e2e/test-results` of the app by default; CI uploads it on failure. */
  resultsDir?: string;
};

/**
 * One suite's Saleor. Building the handle starts nothing, so the test process and its
 * workers can all use it; `start` is called once, in the suite's setup.
 */
export const saleorStack = (options: SaleorStackOptions) => {
  const { project, ports, profiles = [] } = options;
  const tag = saleorTag();
  const resultsDir = options.resultsDir ?? path.join(process.cwd(), "e2e/test-results");
  const stackLog = path.join(resultsDir, "stack.log");
  const siteDomain = options.siteDomain ?? `localhost:${ports.saleor}`;
  const apiUrl = `http://${siteDomain}/graphql/`;
  const run = composeCommand({
    project,
    files: [baseComposeFile(), ...(options.composeFiles ?? [])],
    profiles,
    env: {
      SALEOR_VERSION: tag,
      SALEOR_DASHBOARD_VERSION: dashboardTag(tag),
      SALEOR_API_PORT: String(ports.saleor),
      SALEOR_DASHBOARD_PORT: String(ports.dashboard ?? ""),
      DYNAMODB_PORT: String(ports.dynamodb ?? ""),
      SALEOR_DEFAULT_CHANNEL_SLUG: options.defaultChannelSlug ?? "default-channel",
    },
  });

  const compose = (args: string[], dockerOptions: DockerOptions = {}) => {
    mkdirSync(resultsDir, { recursive: true });

    return run(args, { logFile: stackLog, ...dockerOptions });
  };

  /** `--no-deps`: never touch the running database. */
  const manage = (args: string[], env: Record<string, string> = {}) =>
    compose([
      "run",
      "--rm",
      "--no-deps",
      ...Object.entries(env).flatMap(([key, value]) => ["-e", `${key}=${value}`]),
      "api",
      "python3",
      "manage.py",
      ...args,
    ]);

  /**
   * Runs a SQL script inside the database container. `-f -` reads it from stdin, so a
   * `COPY ... FROM stdin` block can carry its rows inline exactly as `pg_dump` writes them.
   */
  const psql = (sql: string, args: string[] = []) =>
    run(
      [
        "exec",
        "-T",
        "db",
        "psql",
        "-U",
        "saleor",
        "-d",
        "saleor",
        "-v",
        "ON_ERROR_STOP=1",
        ...args,
        "-f",
        "-",
      ],
      { input: sql },
    );

  /** One column, one row per line, no headers or padding — `-tA`. */
  const psqlRows = async (sql: string) =>
    (await psql(sql, ["-tA"]))
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const start = async (): Promise<Snapshot> => {
    mkdirSync(resultsDir, { recursive: true });
    writeFileSync(stackLog, "");
    const snapshot = await step(`resolving Saleor ${tag}`, () => ensureSnapshot(tag));

    // Later processes (test workers, `manage`) run Compose against the same database image.
    process.env.SALEOR_DB_IMAGE = snapshot.image;
    await step(`starting Saleor ${snapshot.image.split(":")[1]} as ${project}`, async () => {
      // A stack kept by E2E_KEEP_STACK, or left by a killed run.
      await compose(["down", "--volumes", "--remove-orphans"]);
      await compose(["up", "-d", "--wait", "db", "cache"]);
      // Before the API starts: Django caches the Site per process.
      await psql(`UPDATE django_site SET domain = '${siteDomain}', name = '${project}';`);
      await compose(["up", "-d", "--wait"]);
    });

    return snapshot;
  };

  /** Writes Saleor's logs next to the results, then removes the stack unless E2E_KEEP_STACK=1. */
  const stop = async () => {
    try {
      writeFileSync(path.join(resultsDir, "saleor.log"), await run(["logs", "--no-color"]));
    } finally {
      if (process.env.E2E_KEEP_STACK === "1") {
        log(`kept ${project} running; remove it with: docker compose -p ${project} down -v`);
      } else {
        await compose(["down", "--volumes", "--remove-orphans"]);
      }
    }
  };

  /**
   * Saleor's own command fetches the manifest and installs in one synchronous call, so there
   * is no installation status to poll. The URL must be one the container can reach.
   */
  const installApp = (manifestUrl: string) =>
    manage(["install_app", manifestUrl, "--activate", "--quiet"]);

  return { apiUrl, project, compose, manage, psql, psqlRows, installApp, start, stop };
};

export type SaleorStack = ReturnType<typeof saleorStack>;

export const waitForHttp = async (url: string, timeoutMs = 180_000) =>
  poll(
    `waiting for ${url}`,
    async () => {
      try {
        const response = await fetch(url);

        return response.status < 500 ? true : `status ${response.status}`;
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
    },
    { timeoutMs },
  );
