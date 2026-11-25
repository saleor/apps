import { execFileSync } from "node:child_process";
import { networkInterfaces } from "node:os";

/**
 * Saleor (in a container) and the app (on the host) must agree on one URL for the app:
 * Saleor fetches the manifest and POSTs `/api/register` to it, and an app may call itself
 * through it (GMC's `invokeHop` does).
 *
 * `localhost` fails the container side, `host.docker.internal` fails the host side on macOS
 * — so the only address both sides resolve is the host's own routable IP.
 */
export const resolveHostAddress = (): string => {
  if (process.env.E2E_HOST_ADDRESS) {
    return process.env.E2E_HOST_ADDRESS;
  }

  if (process.platform === "linux") {
    /*
     * The docker bridge gateway is a real interface *on* the host, so it resolves from
     * both sides. Preferred over the LAN IP on CI runners, which often have none.
     */
    const bridge = firstIpv4(["docker0"]);

    if (bridge) {
      return bridge;
    }
  }

  if (process.platform === "darwin") {
    for (const device of ["en0", "en1"]) {
      try {
        const address = execFileSync("ipconfig", ["getifaddr", device], {
          encoding: "utf8",
        }).trim();

        if (address) {
          return address;
        }
      } catch {
        // No address on that interface. Try the next one.
      }
    }
  }

  const fallback = firstIpv4();

  if (!fallback) {
    throw new Error(
      "Could not resolve an address reachable from both the host and Docker. " +
        "Connect to a network, or set E2E_HOST_ADDRESS to an IP the containers can reach.",
    );
  }

  return fallback;
};

const firstIpv4 = (only?: string[]): string | null => {
  for (const [name, addresses] of Object.entries(networkInterfaces())) {
    if (only && !only.includes(name)) {
      continue;
    }

    for (const address of addresses ?? []) {
      if (address.family === "IPv4" && !address.internal) {
        return address.address;
      }
    }
  }

  return null;
};
