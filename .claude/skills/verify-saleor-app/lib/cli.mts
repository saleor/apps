/*
 * Entry point: `cli.mts <app> <command> [args…]`. `<app>` is a directory under apps/ (`square`), its
 * path, or its package name. The overrides file imports index.mts, never this file, so loading it
 * here can't deadlock on a top-level await.
 */
import { repoRoot } from "./context.mts";
import { loadVerifyApp, resolveAppDir } from "./infer.mts";
import { main } from "./index.mts";

const [given, ...argv] = process.argv.slice(2);

if (!given || given.startsWith("-")) {
  console.error(
    "usage: verify-saleor-app <app> <command> [args…]   e.g. verify-saleor-app square up",
  );
  process.exit(1);
}
const repo = repoRoot();
const appDir = resolveAppDir(repo, given);

await main(await loadVerifyApp(repo, appDir), argv).catch((error: Error) => {
  console.error(`verify-saleor-app ${given}: ${error.message}`);
  process.exit(1);
});
