import { spawn } from "node:child_process";
import { appendFileSync } from "node:fs";

export type DockerOptions = {
  env?: NodeJS.ProcessEnv;
  /** Written to stdin, e.g. a SQL script for `psql -f -`. */
  input?: string;
  timeout?: number;
  /** Streams the output instead of returning it. Pulls and migrations print progress. */
  inherit?: boolean;
  /** Appends the command and everything it printed, stderr included, to this file. */
  logFile?: string;
};

/**
 * Resolves with stdout; a failure rejects with stderr, which is where Compose explains
 * itself. Asynchronous on purpose: a migration takes minutes, and a test runner whose event
 * loop is blocked that long times out its own workers.
 */
export const docker = (
  args: string[],
  { env, input, timeout = 20 * 60_000, inherit, logFile }: DockerOptions = {},
) =>
  new Promise<string>((resolve, reject) => {
    const child = spawn("docker", args, {
      env,
      timeout,
      stdio: ["pipe", inherit ? "inherit" : "pipe", inherit ? "inherit" : "pipe"],
    });
    let stdout = "";
    let stderr = "";

    child.stdout?.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
    child.stderr?.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
    child.on("error", reject);
    child.on("close", (code, signal) => {
      if (logFile) appendFileSync(logFile, `$ docker ${args.join(" ")}\n${stdout}${stderr}\n`);
      if (code === 0) resolve(stdout);
      else reject(new Error(`docker ${args.join(" ")} exited with ${code ?? signal}\n${stderr}`));
    });
    child.stdin?.end(input);
  });
