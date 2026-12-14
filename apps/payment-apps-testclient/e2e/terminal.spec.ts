import { createServer, type Server } from "node:http";

import { expect, type Page, test } from "@playwright/test";

type Attempt = {
  attemptId: string;
  checkoutId: string;
  locationId: string;
  deviceId: string;
  actor: { id: string };
  version: string;
};

type Payment = {
  transactionId: string;
  terminalCheckoutId: string;
  status: string;
  pollUseful: boolean;
  operatorActionRequired?: boolean;
};

// The fake Saleor API runs on localhost, which the client accepts without HTTPS.
const saleorApiUrl = "http://localhost:4319/graphql/";
const checkoutId = "browser-poc-checkout";
const sessionKey = `payment-testclient:terminal:${encodeURIComponent(saleorApiUrl)}:${checkoutId}`;
const paymentPath = `/env/${encodeURIComponent(
  saleorApiUrl,
)}/checkout/${checkoutId}/payment-gateway/square/terminal`;
let server: Server;
let attempts: Map<string, Payment>;
let starts: Attempt[];
let observations: string[];
let complete: boolean;
let loseFirstResponse: boolean;
let authFailures: string[];
let failedStatusRequests: number;
let malformedInitiation: boolean;
let holdInitiation: boolean;
let releaseInitiation: (() => void) | undefined;
let requireOperator: boolean;

const eventFor = (payment: Payment) =>
  payment.status === "COMPLETED"
    ? "CHARGE_SUCCESS"
    : payment.status === "CANCELED"
    ? "CHARGE_FAILURE"
    : "CHARGE_ACTION_REQUIRED";

const sessionResult = (payment: Payment) => ({
  transaction: { id: payment.transactionId },
  transactionEvent: { type: eventFor(payment), message: "" },
  data: {
    version: "saleor.app.square.terminal.v1",
    terminalCheckoutId: payment.terminalCheckoutId,
    status: payment.status,
    pollUseful: payment.pollUseful,
    operatorActionRequired: payment.operatorActionRequired ?? false,
    message: `Terminal payment is ${payment.status.toLowerCase()}.`,
  },
  errors: [],
});

/*
 * Simulates Saleor's transactionInitialize and transactionProcess for the POS app. The browser
 * and the client's Next.js POS backend are real; Square Terminal itself is outside this suite.
 */
test.beforeAll(async () => {
  server = createServer(async (request, response) => {
    response.setHeader("content-type", "application/json");
    if (request.headers.authorization !== "Bearer browser-pos-app-token") {
      authFailures.push(String(request.headers.authorization));
      response.writeHead(401);
      response.end(JSON.stringify({ errors: [{ message: "Invalid app token" }] }));

      return;
    }

    let body = "";

    for await (const chunk of request) body += chunk;
    const { query, variables } = JSON.parse(body) as {
      query: string;
      variables: Record<string, unknown>;
    };

    if (query.includes("transactionInitialize")) {
      const data = variables.data as Omit<Attempt, "attemptId" | "checkoutId">;
      const attemptId = variables.idempotencyKey as string;

      if (variables.paymentGatewayId !== "saleor.app.square.terminal") {
        authFailures.push(`Unexpected gateway ${String(variables.paymentGatewayId)}`);
      }
      starts.push({ ...data, attemptId, checkoutId: variables.checkoutId as string });
      let payment = attempts.get(attemptId);

      // Saleor reuses the transaction for a repeated idempotency key.
      if (!payment) {
        payment = {
          transactionId: `transaction-${attempts.size + 1}`,
          terminalCheckoutId: `terminal-${attempts.size + 1}`,
          status: "PENDING",
          pollUseful: true,
        };
        attempts.set(attemptId, payment);
      }
      if (loseFirstResponse) {
        loseFirstResponse = false;
        // Saleor accepted the payment, but the client cannot read its response.
        response.end("unreadable upstream response");

        return;
      }
      if (malformedInitiation) {
        malformedInitiation = false;
        response.end(
          JSON.stringify({
            data: {
              transactionInitialize: {
                transaction: null,
                transactionEvent: null,
                data: null,
                errors: [],
              },
            },
          }),
        );

        return;
      }
      const reply = () =>
        response.end(JSON.stringify({ data: { transactionInitialize: sessionResult(payment) } }));

      if (holdInitiation) {
        releaseInitiation = reply;

        return;
      }
      reply();

      return;
    }

    const action = (variables.data as { action: string }).action;
    const payment = [...attempts.values()].find(
      (value) => value.transactionId === variables.transactionId,
    );

    if (!payment) {
      response.end(
        JSON.stringify({ errors: [{ message: "Couldn't resolve to a node: transaction" }] }),
      );

      return;
    }
    observations.push(`${action}:${payment.transactionId}`);
    if (action === "STATUS" && failedStatusRequests > 0) {
      failedStatusRequests -= 1;
      response.writeHead(503);
      response.end(JSON.stringify({ errors: [{ message: "Temporary status failure" }] }));

      return;
    }
    if (action === "STATUS" && requireOperator) {
      payment.status = "RECONCILIATION_NEEDED";
      payment.pollUseful = false;
      payment.operatorActionRequired = true;
    } else if (action === "CANCEL") {
      payment.status = "CANCELED";
      payment.pollUseful = false;
    } else if (complete) {
      payment.status = "COMPLETED";
      payment.pollUseful = false;
    }
    response.end(JSON.stringify({ data: { transactionProcess: sessionResult(payment) } }));
  });
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(4319, resolve);
  });
});

test.afterAll(async () => {
  if (server)
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
});

test.beforeEach(async ({ page }) => {
  attempts = new Map();
  starts = [];
  observations = [];
  authFailures = [];
  complete = false;
  loseFirstResponse = false;
  failedStatusRequests = 0;
  malformedInitiation = false;
  holdInitiation = false;
  releaseInitiation = undefined;
  requireOperator = false;
  // Seed a prepared checkout once; reload must use the session saved by the UI.
  await page.goto("/");
  await page.evaluate(({ key, session }) => localStorage.setItem(key, JSON.stringify(session)), {
    key: sessionKey,
    session: { saleorApiUrl, checkoutId, channel: "default-channel" },
  });
  await page.goto(paymentPath);
  await page.getByLabel("Square location ID").fill("sandbox-location");
  await page.getByLabel("Square device ID").fill("sandbox-device");
});

test.afterEach(() => {
  releaseInitiation?.();
  expect(authFailures).toEqual([]);
});

async function startPayment(page: Page) {
  await page.getByRole("button", { name: "Take payment on Terminal" }).click();
  await expect(page.getByText("PENDING", { exact: true })).toBeVisible();
}

async function expectSummary(page: Page) {
  await expect(page).toHaveURL(/\/summary$/);
  await expect(page.getByRole("heading", { name: "Payment complete" })).toBeVisible();
  await expect(page.getByText("terminal-1", { exact: true })).toBeVisible();
  await expect(page.getByText("transaction-1", { exact: true })).toBeVisible();
  expect(starts).toHaveLength(1);
  expect(starts[0]).toMatchObject({
    version: "saleor.app.square.terminal.v1",
    checkoutId,
    locationId: "sandbox-location",
    deviceId: "sandbox-device",
    actor: { id: "staff-001" },
  });
}

test("starts payment, polls, and displays confirmed transaction", async ({ page }) => {
  await startPayment(page);
  await expect(page.getByLabel("Square location ID")).toHaveValue("sandbox-location");
  await expect(page.getByLabel("Square device ID")).toHaveValue("sandbox-device");
  complete = true;
  await expectSummary(page);
  expect(observations).toContain("STATUS:transaction-1");
});

test("refresh resumes the same pending attempt without starting again", async ({ page }) => {
  await startPayment(page);
  const attemptId = starts[0]!.attemptId;

  await page.reload();
  await expect(page.getByRole("status")).toContainText("Recovered the last terminal attempt");
  await expect(page.getByLabel("Square location ID")).toHaveValue("sandbox-location");
  await expect(page.getByLabel("Square device ID")).toHaveValue("sandbox-device");
  complete = true;
  await expectSummary(page);
  const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), sessionKey);

  expect(saved.attemptId).toBe(attemptId);
});

test("unreadable initiation response preserves the recovery key across refresh", async ({
  page,
}) => {
  loseFirstResponse = true;
  await page.getByRole("button", { name: "Take payment on Terminal" }).click();
  await expect(page.getByRole("status")).toContainText("readable response");
  await page.reload();
  await expect(page.getByLabel("Square location ID")).toHaveValue("sandbox-location");
  await expect(page.getByLabel("Square device ID")).toHaveValue("sandbox-device");
  await page.getByRole("button", { name: "Recover terminal attempt" }).click();
  await expect(page.getByText("PENDING", { exact: true })).toBeVisible();
  expect(starts).toHaveLength(2);
  expect(starts[1]).toEqual(starts[0]);
  expect(attempts.size).toBe(1);
});

test("confirmed cancellation allows a new attempt with a new key", async ({ page }) => {
  await startPayment(page);
  await page.getByRole("button", { name: "Cancel payment", exact: true }).click();
  await expect(page.getByText("CANCELED", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close attempt" }).click();
  await expect(page.getByLabel("Square device ID")).toBeEnabled();
  await startPayment(page);
  expect(starts).toHaveLength(2);
  expect(starts[1]!.attemptId).not.toBe(starts[0]!.attemptId);
  expect(attempts.size).toBe(2);
});

test("temporary status failure retries the original payment and reaches success", async ({
  page,
}) => {
  failedStatusRequests = 1;
  await startPayment(page);
  await expect(page.getByRole("status")).toContainText("Temporary status failure");
  await expect(page.getByRole("button", { name: "Take payment on Terminal" })).toHaveCount(0);
  complete = true;
  await expectSummary(page);
  expect(observations.length).toBeGreaterThanOrEqual(2);
  expect(new Set(observations)).toEqual(new Set(["STATUS:transaction-1"]));
});

test("malformed successful response cannot confirm payment and remains recoverable", async ({
  page,
}) => {
  malformedInitiation = true;
  await page.getByRole("button", { name: "Take payment on Terminal" }).click();
  await expect(page.getByRole("status")).toContainText("did not return a transaction");
  await expect(page).toHaveURL(/\/square\/terminal$/);
  await expect(page.getByRole("heading", { name: "Payment complete" })).toHaveCount(0);
  await page.getByRole("button", { name: "Recover terminal attempt" }).click();
  await expect(page.getByText("PENDING", { exact: true })).toBeVisible();
  expect(starts).toHaveLength(2);
  expect(starts[1]).toEqual(starts[0]);
  expect(attempts.size).toBe(1);
});

test("repeated clicks while initiation is pending send only one request", async ({ page }) => {
  holdInitiation = true;
  const button = page.getByRole("button", { name: "Take payment on Terminal" });
  const bounds = await button.boundingBox();

  expect(bounds).not.toBeNull();
  await button.click();
  await expect(page.getByRole("button", { name: "Sending…" })).toBeDisabled();
  await expect.poll(() => starts.length).toBe(1);
  // Real pointer clicks on the disabled control must not start another request.
  await page.mouse.click(bounds!.x + bounds!.width / 2, bounds!.y + bounds!.height / 2, {
    clickCount: 2,
  });
  releaseInitiation!();
  releaseInitiation = undefined;
  await expect(page.getByText("PENDING", { exact: true })).toBeVisible();
  complete = true;
  await expectSummary(page);
  expect(attempts.size).toBe(1);
});

test("operator reconciliation shows a warning and stops automatic polling", async ({ page }) => {
  requireOperator = true;
  await startPayment(page);
  await expect(page.getByText("RECONCILIATION NEEDED", { exact: true })).toBeVisible();
  await expect(
    page.getByText("Stop. An operator must reconcile this attempt before retrying."),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Take payment on Terminal" })).toHaveCount(0);
  await expect(page).toHaveURL(/\/square\/terminal$/);
  const calls = observations.length;

  // Wait beyond the first polling interval to prove pollUseful=false is respected.
  await page.waitForTimeout(3_000);
  expect(observations).toHaveLength(calls);
  expect(starts).toHaveLength(1);
});
