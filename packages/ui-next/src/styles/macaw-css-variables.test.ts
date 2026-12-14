import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const SRC = path.resolve(__dirname, "..");

const cssFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      return cssFiles(full);
    }

    return entry.name.endsWith(".css") ? [full] : [];
  });

/*
 * Macaw emits its theme variables in kebab case (`--mu-colors-text-default-disabled`), while the
 * TypeScript contract names them in camel case (`defaultDisabled`). A camel-case name in CSS
 * resolves to nothing, and the rule silently draws transparent.
 */
describe("macaw CSS variables", () => {
  it("are referenced in kebab case", () => {
    const camelCase = cssFiles(SRC).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/--mu-[\w-]*[A-Z][\w-]*/g)].map(
        ([name]) => `${path.relative(SRC, file)}: ${name}`,
      ),
    );

    expect(camelCase).toStrictEqual([]);
  });
});
