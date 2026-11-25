/**
 * A flag key is SCREAMING_SNAKE_CASE, e.g. `NEW_TAX_ROUNDING`, and appears verbatim in its env var
 * `FEATURE_NEW_TAX_ROUNDING_ENABLED_FOR`, so one search finds the flag, its env var and its uses.
 * The same key names the flag in the Vercel Flags dashboard, so it has to stay stable for the flag's
 * whole life.
 */
const FEATURE_FLAG_KEY_PATTERN = /^[A-Z0-9]+(?:_[A-Z0-9]+)*$/;

export type FeatureFlagEnvName<Key extends string> = `FEATURE_${Key}_ENABLED_FOR`;

export const assertFeatureFlagKey = (key: string) => {
  if (!FEATURE_FLAG_KEY_PATTERN.test(key)) {
    throw new Error(
      `Feature flag key "${key}" must be SCREAMING_SNAKE_CASE, e.g. "NEW_TAX_ROUNDING"`,
    );
  }
};

/** `NEW_TAX_ROUNDING` → `FEATURE_NEW_TAX_ROUNDING_ENABLED_FOR` */
export const featureFlagEnvName = <Key extends string>(key: Key): FeatureFlagEnvName<Key> => {
  assertFeatureFlagKey(key);

  return `FEATURE_${key}_ENABLED_FOR`;
};
