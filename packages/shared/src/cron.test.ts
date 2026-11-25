import { type NextApiRequest, type NextApiResponse } from "next";
import { describe, expect, it, vi } from "vitest";

import {
  isAuthorizedCronRequest,
  postToCronRoute,
  withCronAuth,
  withCronAuthAppRouter,
} from "./cron";

describe("isAuthorizedCronRequest", () => {
  it("Accepts the bearer token Vercel Cron sends", () => {
    expect(
      isAuthorizedCronRequest(
        { headers: { authorization: "Bearer correct-secret" } },
        "correct-secret",
      ),
    ).toBe(true);
  });

  it.each([
    ["a wrong secret", { authorization: "Bearer wrong-secret" }],
    ["a secret of a different length", { authorization: "Bearer correct" }],
    ["a missing scheme", { authorization: "correct-secret" }],
    ["no header at all", {}],
  ])("Rejects %s", (_label, headers) => {
    expect(isAuthorizedCronRequest({ headers }, "correct-secret")).toBe(false);
  });

  /* Apps keep the secret optional so old deployments keep booting — that must not open the route. */
  it("Rejects everything while the secret is unset", () => {
    expect(isAuthorizedCronRequest({ headers: { authorization: "Bearer " } }, undefined)).toBe(
      false,
    );
    expect(
      isAuthorizedCronRequest({ headers: { authorization: "Bearer undefined" } }, undefined),
    ).toBe(false);
  });
});

describe("withCronAuth", () => {
  const createRes = () => {
    const json = vi.fn();
    const status = vi.fn(() => ({ json }));

    return { res: { status } as unknown as NextApiResponse, status, json };
  };

  const createReq = (authorization?: string) =>
    ({ headers: authorization ? { authorization } : {} }) as NextApiRequest;

  it("Answers 401 without calling the handler when the secret does not match", async () => {
    const handler = vi.fn();
    const logger = { warn: vi.fn() };
    const { res, status, json } = createRes();

    await withCronAuth({ secret: "secret", logger }, handler)(createReq("Bearer nope"), res);

    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({ error: "Unauthorized" });
    expect(handler).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalled();
  });

  it("Passes the untouched request and response to the handler when authorized", async () => {
    const handler = vi.fn();
    const req = createReq("Bearer secret");
    const { res, status } = createRes();

    await withCronAuth({ secret: "secret", logger: { warn: vi.fn() } }, handler)(req, res);

    expect(handler).toHaveBeenCalledWith(req, res);
    expect(status).not.toHaveBeenCalled();
  });
});

describe("withCronAuthAppRouter", () => {
  const createHandler = () => {
    const inner = vi.fn(async () => Response.json({ ok: true }));

    return {
      inner,
      handler: withCronAuthAppRouter({ secret: "secret", logger: { warn: vi.fn() } }, inner),
    };
  };

  it("Answers 401 without calling the handler when the secret does not match", async () => {
    const { inner, handler } = createHandler();

    const response = await handler(
      new Request("https://app.example.com/api/cron", { headers: { authorization: "Bearer x" } }),
    );

    expect(response.status).toBe(401);
    expect(inner).not.toHaveBeenCalled();
  });

  it("Calls the handler when authorized", async () => {
    const { inner, handler } = createHandler();

    const response = await handler(
      new Request("https://app.example.com/api/cron", {
        headers: { authorization: "Bearer secret" },
      }),
    );

    expect(response.status).toBe(200);
    expect(inner).toHaveBeenCalledOnce();
  });
});

describe("postToCronRoute", () => {
  it("Sends a JSON body the cron guard accepts", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 202 }));

    vi.stubGlobal("fetch", fetchMock);

    const response = await postToCronRoute({
      url: "https://app.example/api/jobs/run",
      secret: "correct-secret",
      body: { tenant: "t1" },
    });

    const [url, init] = fetchMock.mock.calls[0];

    expect(response.status).toBe(202);
    expect(url).toBe("https://app.example/api/jobs/run");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toStrictEqual({ tenant: "t1" });
    expect(isAuthorizedCronRequest({ headers: init.headers }, "correct-secret")).toBe(true);

    vi.unstubAllGlobals();
  });
});
