import { createEnv } from "@t3-oss/env-nextjs";
import { vercel } from "@t3-oss/env-nextjs/presets";
import { z } from "zod";

import { envUrlSchema } from "./lib/env-url";

export const env = createEnv({
  shared: {
    PORT: z.coerce.number().optional().default(3001),
  },
  client: {
    NEXT_PUBLIC_INITIAL_DEVICE_ID: z.string().optional(),
    NEXT_PUBLIC_INITIAL_LOCATION_ID: z.string().optional(),
    NEXT_PUBLIC_INITIAL_ENV_URL: envUrlSchema.optional(),
    NEXT_PUBLIC_INITIAL_CHANNEL_SLUG: z.string(),
    NEXT_PUBLIC_INITIAL_CHECKOUT_COUNTRY_CODE: z.enum(["PL", "SE", "US"]).optional().default("US"),
    NEXT_PUBLIC_LOG_LEVEL: z.enum(["info", "warn", "error"]).optional().default("info"),
  },
  runtimeEnv: {
    NEXT_PUBLIC_INITIAL_DEVICE_ID: process.env.NEXT_PUBLIC_INITIAL_DEVICE_ID,
    NEXT_PUBLIC_INITIAL_LOCATION_ID: process.env.NEXT_PUBLIC_INITIAL_LOCATION_ID,
    NEXT_PUBLIC_INITIAL_CHANNEL_SLUG: process.env.NEXT_PUBLIC_INITIAL_CHANNEL_SLUG,
    NEXT_PUBLIC_INITIAL_ENV_URL: process.env.NEXT_PUBLIC_INITIAL_ENV_URL,
    NEXT_PUBLIC_LOG_LEVEL: process.env.NEXT_PUBLIC_LOG_LEVEL,
    NEXT_PUBLIC_INITIAL_CHECKOUT_COUNTRY_CODE:
      process.env.NEXT_PUBLIC_INITIAL_CHECKOUT_COUNTRY_CODE,
    PORT: process.env.PORT,
  },
  extends: [vercel()],
  isServer: typeof window === "undefined",
});

/*
 * Read only on the server. Missing Terminal configuration must not prevent
 * the public Adyen, Stripe, or Square Online client from starting.
 */
export const readTerminalEnvironment = () => ({
  // App token of the Saleor app that plays the POS backend. It must be allowed in Square Terminal.
  posAppToken: process.env.TERMINAL_POS_APP_TOKEN,
  // Square Terminal's app identifier, used as the payment gateway ID.
  appIdentifier: process.env.TERMINAL_APP_IDENTIFIER || "saleor.app.square.terminal",
});
