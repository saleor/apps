// @vitest-environment node
import * as Sentry from "@sentry/nextjs";
import { type NextApiRequest, type NextApiResponse } from "next";
import { NextRequest } from "next/server";
import { type ILogObj } from "tslog";
import { afterEach, describe, expect, it } from "vitest";

import {
  LoggerContext,
  wrapWithLoggerContext,
  wrapWithLoggerContextAppRouter,
} from "./logger-context";
import { attachLoggerSentryTransport } from "./logger-sentry-transport";
import { rootLogger } from "./root-logger";

type Logged = { message: string; error: unknown; context: Record<string, unknown> };

/** Records what the app would log, with the logger context active when it was logged. */
function captureLogs(loggerContext: LoggerContext) {
  const logs: Logged[] = [];

  rootLogger.attachTransport((log) => {
    const { message, attributes } = log as ILogObj & {
      message: string;
      attributes: Record<string, unknown>;
    };

    logs.push({ message, error: attributes.error, context: { ...loggerContext.getRawContext() } });
  });

  return logs;
}

const saleorApiUrl = "https://shop.saleor.cloud/graphql/";

const pagesRequest = {
  url: "/api/webhooks/order-created",
  headers: { "saleor-api-url": saleorApiUrl },
} as unknown as NextApiRequest;

const appRouterRequest = () =>
  new NextRequest("https://app.example.com/api/webhooks/order-created", {
    headers: { "saleor-api-url": saleorApiUrl },
  });

afterEach(() => {
  rootLogger.settings.attachedTransports.length = 0;
});

describe("request wrappers", () => {
  it("log an error the Pages Router handler did not catch, once, and throw it on", async () => {
    const loggerContext = new LoggerContext();
    const logs = captureLogs(loggerContext);
    const error = new TypeError("Invalid character in header content");
    const handler = wrapWithLoggerContext(async () => {
      throw error;
    }, loggerContext);

    await expect(handler(pagesRequest, {} as NextApiResponse)).rejects.toBe(error);
    expect(logs).toStrictEqual([
      {
        message: "Request handler threw an unhandled error",
        error,
        context: expect.objectContaining({
          path: "/api/webhooks/order-created",
          saleorApiUrl,
        }),
      },
    ]);
  });

  it("log an error the App Router handler did not catch, once, and throw it on", async () => {
    const loggerContext = new LoggerContext();
    const logs = captureLogs(loggerContext);
    const error = new Error("Failed to get APL entry");
    const handler = wrapWithLoggerContextAppRouter(async () => {
      throw error;
    }, loggerContext);

    await expect(handler(appRouterRequest())).rejects.toBe(error);
    expect(logs).toStrictEqual([
      {
        message: "Request handler threw an unhandled error",
        error,
        context: expect.objectContaining({ path: "/api/webhooks/order-created", saleorApiUrl }),
      },
    ]);
  });

  it("log nothing when the handler answers", async () => {
    const loggerContext = new LoggerContext();
    const logs = captureLogs(loggerContext);
    const response = new Response("ok");
    const handler = wrapWithLoggerContextAppRouter(async () => response, loggerContext);

    await expect(handler(appRouterRequest())).resolves.toBe(response);
    expect(logs).toStrictEqual([]);
  });

  it("send one Sentry event when Next.js reports the same error after the log", async () => {
    const events: unknown[] = [];

    Sentry.init({
      dsn: "https://public@sentry.example.com/1",
      defaultIntegrations: false,
      beforeSend: (event) => {
        events.push(event);

        return null;
      },
    });
    attachLoggerSentryTransport(rootLogger);

    const loggerContext = new LoggerContext();
    const handler = wrapWithLoggerContextAppRouter(async () => {
      throw new Error("Failed to get APL entry");
    }, loggerContext);

    const escaped = await handler(appRouterRequest()).catch((error: unknown) => error);

    // What Next.js `onRequestError` does with the error the wrapper threw on.
    Sentry.captureException(escaped);
    await Sentry.flush();

    expect(events).toHaveLength(1);
  });
});
