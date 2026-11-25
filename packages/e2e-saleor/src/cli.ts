/* eslint-disable no-console */
import { ensureSnapshot, resolveSnapshot } from "./snapshot";

/*
 * For CI, which caches snapshots between runners:
 *   snapshot resolve <tag>  prints the snapshot image name for the tag's current build
 *   snapshot build <tag>    builds that snapshot unless it is already loaded
 */
const [command, tag] = process.argv.slice(2);

if (!tag || (command !== "resolve" && command !== "build")) {
  console.error("usage: snapshot resolve|build <saleor tag>");
  process.exit(2);
}

const snapshot = command === "resolve" ? await resolveSnapshot(tag) : await ensureSnapshot(tag);

console.log(snapshot.image);
