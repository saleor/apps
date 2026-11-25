import { createRequire } from "node:module";
import path from "node:path";

import { docker, type DockerOptions } from "./docker";

/*
 * Resolved through the app's own dependency on this package rather than `import.meta.url`:
 * Playwright and tsx load these files differently, and the working directory is the app
 * (or this package, for the CLI) either way.
 */
export const baseComposeFile = () =>
  createRequire(path.join(process.cwd(), "package.json")).resolve("@saleor/e2e-saleor/compose.yml");

export type ComposeProject = {
  project: string;
  files: string[];
  profiles?: string[];
  env: Record<string, string>;
};

export const composeCommand =
  ({ project, files, profiles = [], env }: ComposeProject) =>
  (args: string[], options: DockerOptions = {}) =>
    docker(
      [
        "compose",
        "-p",
        project,
        ...files.flatMap((file) => ["-f", file]),
        ...profiles.flatMap((profile) => ["--profile", profile]),
        ...args,
      ],
      { ...options, env: { ...process.env, ...env, ...options.env } },
    );
