/*
 * Waits (V19), redaction (V21), evidence (V18) and scenarios (V2, V20).
 */
import fs from "node:fs";
import path from "node:path";

import type { Page } from "@playwright/test";
import {
  appendEvidence,
  captureScreenshot,
  type EvidenceEntry as KitEvidenceEntry,
  evidenceBaseName,
  gitReviewContext,
  type ReviewRunMeta,
} from "@saleor/verify-kit";

import { app, log, readJson, type RunState, sleep, writeJson } from "./context.mts";
import { dismissPromos } from "./dashboard.mts";

/**
 * Every wait has a timeout and prints progress (V19). Each check gets its own timeout too, because
 * one hung check (a page mid-navigation, a stuck request) would otherwise stall the whole loop.
 */
export async function poll<T>(
  label: string,
  check: () => Promise<T | undefined | false | null> | T | undefined | false | null,
  { timeoutMs = 60_000, intervalMs = 2_000 }: { timeoutMs?: number; intervalMs?: number } = {},
): Promise<T> {
  const started = Date.now();
  let lastReport = started;
  let lastError: unknown;

  for (;;) {
    // Cleared after each check: a pending timer would keep the process alive for 30 s after it's done.
    let checkTimer: NodeJS.Timeout | undefined;

    try {
      const value = await Promise.race([
        Promise.resolve(check()),
        new Promise<never>((_, reject) => {
          checkTimer = setTimeout(
            () => reject(new Error("a single check took longer than 30s")),
            30_000,
          );
        }),
      ]);

      if (value) return value as T;
    } catch (error) {
      lastError = error;
    } finally {
      clearTimeout(checkTimer);
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error(
        `Timed out after ${Math.round(timeoutMs / 1000)}s waiting for ${label}${
          lastError ? `: ${String(lastError)}` : ""
        }`,
      );
    }
    if (Date.now() - lastReport > 10_000) {
      log(`still waiting for ${label} (${Math.round((Date.now() - started) / 1000)}s)`);
      lastReport = Date.now();
    }
    await sleep(intervalMs);
  }
}

// ---------------------------------------------------------------------------------------------
// Redaction (V21): every text artifact and every screenshot.

const BASE_SECRET_PATTERNS: RegExp[] = [
  /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g, // JWTs
  /Bearer\s+[A-Za-z0-9._~+/=-]{16,}/g,
  /-----BEGIN [A-Z ]+-----[\s\S]+?-----END [A-Z ]+-----/g,
];

const secretPatterns = () => [...BASE_SECRET_PATTERNS, ...(app().config.redactPatterns ?? [])];

function runSecrets(state: RunState) {
  return [
    ...Object.values(state.secrets ?? {}),
    state.limited?.password,
    state.seedApp?.token,
  ].filter((value): value is string => Boolean(value && value.length > 2));
}

export function redactText(text: string, state?: RunState): string {
  let out = text;

  for (const pattern of secretPatterns()) out = out.replace(pattern, "•••redacted•••");
  const identity = state?.identity;

  if (identity) {
    for (const value of [identity.email, identity.name].filter((v) => v && v.length > 2)) {
      out = out.split(value).join(value === identity.email ? identity.maskedEmail : "Staff user");
    }
  }
  if (state) for (const value of runSecrets(state)) out = out.split(value).join("•••redacted•••");

  return out;
}

const SECRET_FIELD = /token|secret|hash|session|credential|password|challenge|verifier|key$/i;

/** Masks string values under secret-looking field names, for stored records. */
export function redactFields(value: unknown, keyName = ""): unknown {
  if (typeof value === "string") return SECRET_FIELD.test(keyName) ? "•••" : value;
  if (Array.isArray(value)) return value.map((item) => redactFields(item, keyName));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, redactFields(v, k)]));
  }

  return value;
}

export function maskEmail(email: string) {
  const [user, domain] = email.split("@");

  return `${user.slice(0, 1)}•••@${domain ?? ""}`;
}

/** Masks the user's name and email, JWTs, the app's patterns and the run's secrets in every frame. */
async function redactPage(page: Page, state: RunState) {
  const values = [state.identity?.email, state.identity?.name, ...runSecrets(state)].filter(
    (v): v is string => Boolean(v && v.length > 2),
  );
  const sources = secretPatterns().map((pattern) => pattern.source);
  // Plain JS source: tsx's keepNames wraps named inner functions in a __name() the page lacks,
  // and the call then fails without an error.
  const script = `(${PAGE_REDACT})(${JSON.stringify({ secrets: values, sources })})`;

  for (const frame of page.frames()) await frame.evaluate(script).catch(() => undefined);
}

const PAGE_REDACT = `function ({ secrets, sources }) {
  function mask(text) {
    var out = text;
    secrets.forEach(function (secret) { out = out.split(secret).join("•••"); });
    sources.forEach(function (source) { out = out.replace(new RegExp(source, "g"), "•••redacted•••"); });
    return out;
  }
  var walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT);
  for (var node = walker.nextNode(); node; node = walker.nextNode()) {
    var masked = mask(node.textContent || "");
    if (masked !== node.textContent) node.textContent = masked;
  }
  document.querySelectorAll("input, textarea").forEach(function (input) {
    var value = mask(input.value);
    if (value !== input.value) input.value = value;
  });
}`;

// ---------------------------------------------------------------------------------------------
// Evidence (V18): <run>/evidence/<timestamp>-<sha7>-<name>.<ext>, indexed in index.json in
// @saleor/verify-kit's format, so the run opens in the same review page as verify-dashboard's.

export type EvidenceMeta = {
  feature?: string;
  entryPoint?: string;
  harness?: string;
  caption?: string;
  tag?: "before" | "after";
};

export type EvidenceEntry = KitEvidenceEntry & { servedRef?: string; harness?: string };

export const evidenceDir = (state: RunState) => path.join(state.runDir, "evidence");
export const evidenceIndexFile = (state: RunState) => path.join(evidenceDir(state), "index.json");

/** What the review page shows about the run: repository links, target, served revision. */
export function reviewMeta(state: RunState): ReviewRunMeta {
  return {
    id: state.runId,
    target: state.target.kind,
    saleor: state.identity?.saleorVersion ?? "",
    scenario: app().name,
    revision: state.served?.sha.slice(0, 7) ?? "",
    ...gitReviewContext(app().repo),
    dashboardUrl: state.target.dashboardUrl,
    apiUrl: state.target.saleorApiUrl,
    evidenceDir: evidenceDir(state),
  };
}

/** The fields every entry of this run carries: feature, revision, served ref. */
export const evidenceFields = (state: RunState, meta: EvidenceMeta) => ({
  ...(meta.feature ? { feature: meta.feature } : {}),
  ...(meta.entryPoint ? { entryPoint: meta.entryPoint } : {}),
  ...(meta.caption ? { caption: meta.caption } : {}),
  ...(meta.tag ? { tag: meta.tag } : {}),
  harness: meta.harness ?? "playwright",
  target: state.target.kind,
  saleor: state.identity?.saleorVersion,
  revision: state.served?.sha ?? "",
  servedRef: state.served?.ref ?? "",
});

/** Appends one entry and rewrites `review.html`; returns the evidence file's absolute path. */
export function recordEvidence(state: RunState, entry: EvidenceEntry) {
  appendEvidence(reviewMeta(state), entry);

  return path.join(evidenceDir(state), entry.file);
}

export const baseName = (state: RunState, name: string) =>
  evidenceBaseName(state.served?.sha ?? "nosha", name.replace(/[^a-z0-9._-]+/gi, "-"));

export function writeTextEvidence(
  state: RunState,
  name: string,
  content: unknown,
  meta: EvidenceMeta = {},
) {
  const file = `${baseName(state, name)}.${typeof content === "string" ? "txt" : "json"}`;

  fs.mkdirSync(evidenceDir(state), { recursive: true });
  fs.writeFileSync(
    path.join(evidenceDir(state), file),
    redactText(typeof content === "string" ? content : JSON.stringify(content, null, 2), state),
  );

  return recordEvidence(state, {
    ...evidenceFields(state, { harness: "helper", ...meta }),
    kind: "text",
    file,
    label: name,
  });
}

export type CaptureMeta = EvidenceMeta & { fullPage?: boolean; actor?: string; theme?: string };

/**
 * A screenshot with announcements closed and secrets masked, plus its ARIA snapshot and DOM
 * hit-map, so the review page can pin feedback to the element under the cursor (V16, V18, V21).
 */
export async function capture(state: RunState, page: Page, name: string, meta: CaptureMeta = {}) {
  await dismissPromos(page);
  await redactPage(page, state);
  const shot = await captureScreenshot(page, {
    evidenceDir: evidenceDir(state),
    baseName: baseName(state, name),
    redact: (text) => redactText(text, state),
    fullPage: meta.fullPage ?? false,
  });
  const file = recordEvidence(state, {
    ...shot,
    ...evidenceFields(state, meta),
    label: name,
    ...(meta.actor ? { actor: meta.actor } : {}),
    ...(meta.theme ? { theme: meta.theme } : {}),
  });

  log(`captured ${file}`);

  return file;
}

// ---------------------------------------------------------------------------------------------
// Scenarios (V2, V20).

export type Scenario = {
  id: string;
  outcome?: "passed" | "failed" | "blocked";
  class?: "unit" | "local-live" | "sandbox-live" | "hosted";
  reason?: string;
  evidence: string[];
  entryPoints: string[];
  revision?: string;
  updatedAt: string;
};

export const scenariosFile = (state: RunState) => path.join(state.runDir, "scenarios.json");

export function updateScenario(state: RunState, id: string, patch: Partial<Scenario>) {
  const scenarios = readJson<Record<string, Scenario>>(scenariosFile(state), {});
  const previous = scenarios[id] ?? { id, evidence: [], entryPoints: [], updatedAt: "" };

  scenarios[id] = {
    ...previous,
    ...patch,
    evidence: [...new Set([...previous.evidence, ...(patch.evidence ?? [])])],
    entryPoints: [...new Set([...previous.entryPoints, ...(patch.entryPoints ?? [])])],
    revision: patch.outcome ? state.served?.sha : previous.revision,
    updatedAt: new Date().toISOString(),
  };
  writeJson(scenariosFile(state), scenarios);
}
