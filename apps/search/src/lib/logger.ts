import { attachLoggerConsoleTransport, rootLogger } from "@saleor/apps-logger";

import { env } from "../env";

rootLogger.settings.maskValuesOfKeys = ["token", "secretKey"];

if (env.NODE_ENV !== "production") {
  attachLoggerConsoleTransport(rootLogger);
}

/*
 * Awaited, not `.then()`: tslog copies the transport list into a sub-logger when it's created, so
 * every `createLogger` call that ran before the transports were attached logged nothing on Vercel.
 * Top-level await makes importers of this module wait until they are attached.
 */
if (typeof window === "undefined") {
  // Dynamic imports keep node-specific code out of the browser bundle
  const [transports, packageJson, { loggerContext }] = await Promise.all([
    import("@saleor/apps-logger/node"),
    import("../../package.json"),
    import("./logger-context"),
  ]);

  transports.attachLoggerSentryTransport(rootLogger);

  if (env.NODE_ENV === "production") {
    transports.attachLoggerVercelRuntimeTransport(
      rootLogger,
      packageJson.default.version,
      loggerContext,
    );
  }
}

export const createLogger = (name: string, params?: Record<string, unknown>) =>
  rootLogger.getSubLogger(
    {
      name: name,
    },
    params,
  );
