import { z } from "zod";

import { type FeatureFlagEnvName, featureFlagEnvName } from "./feature-flag-key";

/**
 * The value is a regex matched against the whole Saleor API URL: it is wrapped in `^(?:…)$`, so
 * `https://client-a\.eu\.saleor\.cloud/graphql/` doesn't also match `client-ab`.
 * Unset or empty means off for everyone, `.*` means on for everyone.
 */
const enabledForSchema = z
  .string()
  .optional()
  .transform((value, ctx) => {
    const pattern = value?.trim();

    if (!pattern) {
      return undefined;
    }

    try {
      return new RegExp(`^(?:${pattern})$`);
    } catch (error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Not a valid regex: ${error instanceof Error ? error.message : String(error)}`,
      });

      return z.NEVER;
    }
  });

export type EnabledForPattern = z.infer<typeof enabledForSchema>;

/**
 * Declares one `FEATURE_<KEY>_ENABLED_FOR` env var per flag key. Spread `serverSchema` into the
 * `server` section and `runtimeEnv` into the `runtimeEnv` section of createEnv() in the app's env.ts.
 */
export const featureFlagsEnv = <const Key extends string>(keys: readonly Key[]) => {
  const names = keys.map((key) => featureFlagEnvName(key));

  return {
    serverSchema: Object.fromEntries(names.map((name) => [name, enabledForSchema])) as Record<
      FeatureFlagEnvName<Key>,
      typeof enabledForSchema
    >,
    runtimeEnv: Object.fromEntries(names.map((name) => [name, process.env[name]])) as Record<
      FeatureFlagEnvName<Key>,
      string | undefined
    >,
  };
};
