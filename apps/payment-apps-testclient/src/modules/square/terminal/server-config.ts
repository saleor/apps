import { readTerminalEnvironment } from "@/env";

export function posAppToken() {
  const token = readTerminalEnvironment().posAppToken?.trim();

  if (!token) throw new Error("TERMINAL_POS_APP_TOKEN is not configured.");

  return token;
}

export const terminalAppIdentifier = () => readTerminalEnvironment().appIdentifier;

export function validateSaleorUrl(value: unknown) {
  if (typeof value !== "string") throw new Error("Saleor API URL is required.");
  const url = new URL(value);

  if (!url.pathname.endsWith("/graphql/")) throw new Error("Saleor API URL must end in /graphql/.");
  if (url.protocol !== "https:" && url.hostname !== "localhost") {
    throw new Error("Saleor API URL must use HTTPS unless it targets localhost.");
  }

  return url;
}

export const isTerminalConfigured = () => Boolean(readTerminalEnvironment().posAppToken?.trim());
