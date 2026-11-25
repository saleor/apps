import { type EnabledForPattern } from "./env";
import { featureFlagEnvName } from "./feature-flag-key";

type Installation = { saleorApiUrl: string };

/** The app's parsed env. Only its `FEATURE_<KEY>_ENABLED_FOR` vars are read. */
type ParsedFeatureFlagsEnv = Partial<Record<`FEATURE_${string}_ENABLED_FOR`, EnabledForPattern>>;

/** Keys declared with featureFlagsEnv(), read back from the env var names: `FEATURE_<KEY>_ENABLED_FOR` → `<KEY>`. */
type DeclaredFeatureFlagKey<Env> = {
  [Name in keyof Env]-?: Name extends `FEATURE_${infer Key}_ENABLED_FOR` ? Key : never;
}[keyof Env];

type FeatureFlagDeclaration = {
  description: string;
};

/**
 * Declares an app's flags. A flag is on for an installation when its Saleor API URL matches the flag's
 * `FEATURE_<KEY>_ENABLED_FOR` pattern, and off when the env var is unset.
 *
 * `flags` has one entry per key passed to featureFlagsEnv(), so a flag and its env var are added and
 * removed together. Callers name a flag by its key:
 *
 * - `isEnabled(key, installation)` decides one flag, e.g. in a webhook handler.
 * - `resolveAll(installation)` decides every flag, e.g. in the one tRPC procedure that hands the
 *   Dashboard UI all of the app's flags.
 *
 * Both return promises, so deciding flags in the Vercel Flags dashboard later, which is asynchronous,
 * doesn't change any call site.
 */
export const createFeatureFlags = <Env extends ParsedFeatureFlagsEnv>(
  env: Env,
  flags: Record<DeclaredFeatureFlagKey<Env>, FeatureFlagDeclaration>,
) => {
  type Key = DeclaredFeatureFlagKey<Env>;

  const keys = Object.keys(flags) as Key[];

  const decide = (key: Key, installation: Installation): boolean =>
    env[featureFlagEnvName(key)]?.test(installation.saleorApiUrl) ?? false;

  return {
    isEnabled: async (key: Key, installation: Installation): Promise<boolean> =>
      decide(key, installation),

    resolveAll: async (installation: Installation): Promise<Record<Key, boolean>> =>
      Object.fromEntries(keys.map((key) => [key, decide(key, installation)])) as Record<
        Key,
        boolean
      >,
  };
};
