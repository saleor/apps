/* eslint-disable node/no-process-env -- the suite configures the app it starts */
import { type ChildProcess, spawn } from "node:child_process";

import {
  createDynamoTable,
  saleorClient,
  saleorStack,
  step,
  waitForHttp,
} from "@saleor/e2e-saleor";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { appEnv, appUrl, CRON_SECRET, ports, PREFIX, TABLE } from "./config";
import { startFakeAlgolia } from "./fake-algolia";

/**
 * Saleor sends real webhooks to the built app, the app records them in DynamoDB, the test ticks the
 * cron (Vercel would every minute), and the worker writes to a fake Algolia. Run from apps/search
 * through `pnpm test:e2e` after `pnpm test:e2e build`.
 */
Object.assign(process.env, appEnv);

const saleor = saleorStack({ project: "search-e2e", ports, profiles: ["dynamodb"] });
const { gql, adminToken } = saleorClient(saleor.apiUrl);
const algolia = startFakeAlgolia(ports.algolia);
let app: ChildProcess | undefined;

const tick = () =>
  fetch(`${appUrl}/api/cron/sync-tick`, { headers: { authorization: `Bearer ${CRON_SECRET}` } });

/** For `expect.poll`: ticks before every read, the way the minute cron would between checks. */
const afterTick =
  <T>(read: () => T | Promise<T>) =>
  async () => {
    await tick();

    return read();
  };
const syncPolling = { timeout: 120_000, interval: 3_000 };

const usdIndex = `${PREFIX}.e2e-usd.USD.products`;
const eurIndex = `${PREFIX}.e2e-eur.EUR.products`;

let mutate: <T>(query: string, variables?: Record<string, unknown>) => Promise<T>;
let ids: { usd: string; eur: string; product: string; variant: string; category: string };
let tenant: { saleorApiUrl: string; appId: string };

const gross = (index: string) =>
  (
    algolia.records(index).find(({ objectID }) => objectID === `${ids.product}_${ids.variant}`) as
      | { pricing: { price: { gross: number } } }
      | undefined
  )?.pricing.price.gross;
const prices = () => ({ usd: gross(usdIndex), eur: gross(eurIndex) });

const setPrice = (channelId: string, price: number) =>
  mutate(
    `mutation($id: ID!, $input: [ProductVariantChannelListingAddInput!]!) { productVariantChannelListingUpdate(id: $id, input: $input) { errors { field code message } } }`,
    { id: ids.variant, input: [{ channelId, price }] },
  );

const listProduct = (channelId: string, isPublished: boolean) =>
  mutate(
    `mutation($id: ID!, $input: ProductChannelListingUpdateInput!) { productChannelListingUpdate(id: $id, input: $input) { errors { field code message } } }`,
    {
      id: ids.product,
      input: {
        updateChannels: [
          { channelId, isPublished, visibleInListings: true, isAvailableForPurchase: true },
        ],
      },
    },
  );

const installAndConfigureApp = async () => {
  await step("starting Saleor", () => saleor.start());
  await step("creating the app table", () =>
    createDynamoTable({
      endpoint: `http://localhost:${ports.dynamodb}`,
      table: TABLE,
      indexes: ["GSI1"],
    }),
  );

  app = spawn("npx", ["next", "start", "-p", String(ports.app)], {
    env: { ...process.env, ...appEnv },
    stdio: ["ignore", "inherit", "inherit"],
  });
  await step("starting the app", () => waitForHttp(`${appUrl}/api/manifest`));
  await step("installing the app", () => saleor.installApp(`${appUrl}/api/manifest`));

  const { saleorApp } = await import("../saleor-app");
  const authData = (await saleorApp.apl.getAll())[0];

  if (!authData) throw new Error("The app didn't save its auth data on install");
  tenant = authData;

  await step("configuring Algolia and enabling webhooks", async () => {
    const { AppConfig } = await import("../src/modules/configuration/configuration");
    const { AppConfigMetadataManager } = await import(
      "../src/modules/configuration/app-config-metadata-manager"
    );
    const { WebhookActivityTogglerService } = await import(
      "../src/domain/WebhookActivityToggler.service"
    );
    const { createInstrumentedGraphqlClient } = await import(
      "../src/lib/create-instrumented-graphql-client"
    );
    const config = new AppConfig();

    config.setAlgoliaSettings({ appId: "FAKE", secretKey: "fake-key", indexNamePrefix: PREFIX });
    await AppConfigMetadataManager.createFromAuthData(authData).set(config, authData.saleorApiUrl);
    await new WebhookActivityTogglerService(
      authData.appId,
      createInstrumentedGraphqlClient({
        saleorApiUrl: authData.saleorApiUrl,
        token: authData.token,
      }),
    ).enableOwnWebhooks();
  });

  const token = await adminToken();

  mutate = (query, variables = {}) => gql(query, variables as never, token);
};

/** Two channels with their own currency, one product with one variant priced in both. */
const createCatalog = async () => {
  const channel = async (slug: string, currencyCode: string) =>
    (
      await mutate<{ channelCreate: { channel: { id: string } } }>(
        `mutation($input: ChannelCreateInput!) { channelCreate(input: $input) { channel { id } errors { field code message } } }`,
        { input: { name: slug, slug, currencyCode, defaultCountry: "US", isActive: true } },
      )
    ).channelCreate.channel.id;

  const usd = await channel("e2e-usd", "USD");
  const eur = await channel("e2e-eur", "EUR");
  const { productTypeCreate } = await mutate<{
    productTypeCreate: { productType: { id: string } };
  }>(
    `mutation { productTypeCreate(input: { name: "Shirt", hasVariants: true, kind: NORMAL }) { productType { id } errors { field code message } } }`,
  );
  const { categoryCreate } = await mutate<{ categoryCreate: { category: { id: string } } }>(
    `mutation { categoryCreate(input: { name: "Apparel" }) { category { id } errors { field code message } } }`,
  );
  const { productCreate } = await mutate<{ productCreate: { product: { id: string } } }>(
    `mutation($input: ProductCreateInput!) { productCreate(input: $input) { product { id } errors { field code message } } }`,
    {
      input: {
        name: "E2E Shirt",
        productType: productTypeCreate.productType.id,
        category: categoryCreate.category.id,
      },
    },
  );

  ids = {
    usd,
    eur,
    product: productCreate.product.id,
    variant: "",
    category: categoryCreate.category.id,
  };
  await listProduct(usd, true);
  await listProduct(eur, true);

  const { productVariantCreate } = await mutate<{
    productVariantCreate: { productVariant: { id: string } };
  }>(
    `mutation($input: ProductVariantCreateInput!) { productVariantCreate(input: $input) { productVariant { id } errors { field code message } } }`,
    {
      input: { product: ids.product, sku: "e2e-shirt", attributes: [], trackInventory: false },
    },
  );

  ids.variant = productVariantCreate.productVariant.id;
  await setPrice(usd, 10);
  await setPrice(eur, 9);
};

describe("Algolia sync through the DynamoDB queue", () => {
  beforeAll(async () => {
    await installAndConfigureApp();
    await step("creating the catalog", createCatalog);
  });

  afterAll(async () => {
    app?.kill();
    algolia.close();
    await saleor.stop();
  });

  it("Gives each channel's index the price from that channel", async () => {
    await expect.poll(afterTick(prices), syncPolling).toStrictEqual({ usd: 10, eur: 9 });
  });

  it("Indexes the category", async () => {
    await expect
      .poll(
        afterTick(() =>
          algolia.records(`${PREFIX}.categories`).some(({ objectID }) => objectID === ids.category),
        ),
        syncPolling,
      )
      .toBe(true);
  });

  it("Updates only the index of the channel whose price changed", async () => {
    await setPrice(ids.eur, 8);

    await expect.poll(afterTick(prices), syncPolling).toStrictEqual({ usd: 10, eur: 8 });
  });

  it("Removes the record only from the channel where the product was unpublished", async () => {
    await listProduct(ids.eur, false);

    await expect.poll(afterTick(prices), syncPolling).toStrictEqual({ usd: 10, eur: undefined });
  });

  it("Removes the product everywhere when it's deleted", async () => {
    await mutate(
      `mutation($id: ID!) { productDelete(id: $id) { errors { field code message } } }`,
      { id: ids.product },
    );

    await expect
      .poll(afterTick(prices), syncPolling)
      .toStrictEqual({ usd: undefined, eur: undefined });
  });

  it("Leaves the queue empty", async () => {
    const { SyncQueueRepository } = await import("../src/modules/sync-queue/sync-queue-repository");
    const { dynamoMainTable } = await import("../saleor-app");
    const queue = new SyncQueueRepository(dynamoMainTable);

    await expect
      .poll(
        afterTick(async () => (await queue.listDirtyRows({ tenant, limit: 10 })).rows.length),
        syncPolling,
      )
      .toBe(0);
  });
});
