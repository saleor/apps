import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    css: false,
    workspace: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/**/*.integration.test.ts"],
          environment: "jsdom",
          setupFiles: "./src/setup-tests.ts",
          sequence: {
            /**
             * Shuffle tests to avoid side effects, where test_2 relies on something that test_1 did.
             * Now tests will fail a little earlier
             */
            shuffle: true,
          },
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["src/**/*.integration.test.ts"],
          environment: "node",
          globalSetup: "./src/__tests__/integration/global-setup.ts",
        },
      },
      {
        extends: true,
        test: {
          name: "e2e",
          include: ["e2e/**/*.e2e.test.ts"],
          environment: "node",
          // Starting Saleor migrates its database once per Saleor build, which takes minutes in CI
          hookTimeout: 15 * 60_000,
          testTimeout: 5 * 60_000,
        },
      },
    ],
  },
});
