/*
 * `login --remote`: a machine without a display (a VM) gets a virtual one for the sign-in. The
 * helper's normal Chrome window opens on Xvfb, x11vnc shares that screen behind a one-time
 * password, and websockify serves noVNC on localhost, which the agent's browser pane (T3's preview
 * of an environment port) or an SSH port forward shows the user. The user signs in with any method
 * the Dashboard or Saleor Cloud offers. Nothing is exposed beyond localhost, and everything stops
 * when `login` ends.
 */
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { app, die, log, sh } from "./context.mts";
import { poll } from "./evidence.mts";
import { portHolder, runProcess, stopProcess } from "./serve.mts";

const NOVNC_DIRS = ["/usr/share/novnc", "/opt/novnc"];

function freePort(from: number) {
  for (let port = from; port < from + 200; port++) if (!portHolder(port)) return port;
  die(`No free port from ${from}.`);
}

/** The first X display number without a lock file. */
function freeDisplay() {
  for (let display = 90; display < 200; display++)
    if (!fs.existsSync(`/tmp/.X${display}-lock`)) return display;
  die("No free X display between :90 and :199.");
}

/** Starts the virtual screen and its viewer; sets DISPLAY so the helper's Chrome opens there. */
export async function startRemoteDisplay() {
  const missing = ["Xvfb", "x11vnc", "websockify"].filter(
    (tool) => !sh("which", [tool], { allowFail: true }).ok,
  );
  const novnc = NOVNC_DIRS.find((dir) => fs.existsSync(path.join(dir, "vnc.html")));

  if (missing.length || !novnc)
    die(
      `login --remote needs ${[...missing, ...(novnc ? [] : ["noVNC"])].join(
        ", ",
      )} on this machine (Debian/Ubuntu: apt install xvfb x11vnc novnc websockify). Or sign in with --email-file and --password-file.`,
    );
  const name = (piece: string) => `${app().prefix}-login-${piece}`;
  const display = freeDisplay();
  const vncPort = freePort(5990);
  const webPort = freePort(6090);
  const password = randomBytes(9).toString("base64url");
  // x11vnc reads the password from this file and deletes it (`rm:`), so it never sits in argv.
  const passwordFile = path.join(os.tmpdir(), `${name("vnc")}-${process.pid}.pass`);
  const stop = () => {
    for (const piece of ["web", "vnc", "xvfb"]) stopProcess(name(piece));
    fs.rmSync(passwordFile, { force: true });
  };

  fs.writeFileSync(passwordFile, `${password}\n`, { mode: 0o600 });
  try {
    runProcess(name("xvfb"), `exec Xvfb :${display} -screen 0 1280x900x24 -nolisten tcp`, "/");
    await poll(`display :${display}`, () => fs.existsSync(`/tmp/.X11-unix/X${display}`), {
      timeoutMs: 15_000,
      intervalMs: 250,
    });
    runProcess(
      name("vnc"),
      `exec x11vnc -display :${display} -rfbport ${vncPort} -localhost -forever -shared -quiet -passwdfile rm:${passwordFile}`,
      "/",
    );
    await poll("x11vnc", () => portHolder(vncPort), { timeoutMs: 15_000, intervalMs: 250 });
    runProcess(
      name("web"),
      `exec websockify --web ${novnc} 127.0.0.1:${webPort} 127.0.0.1:${vncPort}`,
      "/",
    );
    await poll("websockify", () => portHolder(webPort), { timeoutMs: 15_000, intervalMs: 250 });
    process.env.DISPLAY = `:${display}`;
    // noVNC reads the password from the query; it works only while `login` runs.
    const viewer = `/vnc.html?autoconnect=1&resize=scale&password=${password}`;

    log(
      `REMOTE: the sign-in window is on a virtual screen, served on localhost port ${webPort}. Show it to the user in your browser pane (this machine's port ${webPort}, path ${viewer}); without one, the user forwards the port (ssh -L ${webPort}:127.0.0.1:${webPort} <this machine>) and opens http://127.0.0.1:${webPort}${viewer}. It stops when login ends.`,
    );

    return { stop };
  } catch (error) {
    stop();
    throw error;
  }
}
