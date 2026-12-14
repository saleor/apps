import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import type { Locator, Page } from "@playwright/test";

import { collectElementHitMap } from "./elements.ts";
import { writeReviewHtml } from "./review-html.ts";
import {
  type EvidenceEntry,
  parseRepoSlug,
  parseRepoUrl,
  type ReviewRunMeta,
} from "./review-model.ts";

/** `2026-11-26T13-30-00-000Z`: sortable and safe in file names. */
export const evidenceStamp = () => new Date().toISOString().replace(/[:.]/g, "-");

export const evidenceBaseName = (revision: string, label: string) =>
  `${evidenceStamp()}-${revision.slice(0, 7)}-${label.replace(/[^\w.-]+/g, "_")}`;

export const readEvidenceIndex = (evidenceDir: string): EvidenceEntry[] => {
  const index = path.join(evidenceDir, "index.json");

  return fs.existsSync(index)
    ? (JSON.parse(fs.readFileSync(index, "utf8")) as EvidenceEntry[])
    : [];
};

/** Appends one entry to the run's `index.json` and rewrites `review.html`. */
export const appendEvidence = (run: ReviewRunMeta, entry: EvidenceEntry): EvidenceEntry => {
  const recorded = { ...entry, createdAt: entry.createdAt ?? new Date().toISOString() };
  const entries = [...readEvidenceIndex(run.evidenceDir), recorded];

  fs.mkdirSync(run.evidenceDir, { recursive: true });
  fs.writeFileSync(path.join(run.evidenceDir, "index.json"), JSON.stringify(entries, null, 2));
  writeReviewHtml(run);

  return recorded;
};

export const routeFromUrl = (url: string): string | undefined => {
  try {
    const parsed = new URL(url);

    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return undefined;
  }
};

const HEADING_SCRIPT = `(() => {
  const heading =
    document.querySelector('[role="dialog"] h1, [role="dialog"] h2, [data-test-id="dashboard-modal-title"]') ??
    document.querySelector("h1, [data-test-id='page-header']");
  const text = heading && heading.textContent ? heading.textContent.replace(/\\s+/g, " ").trim() : "";
  return text.slice(0, 120);
})()`;

/** The most specific visible heading: a dialog's, then the app frame's, then the page's. */
const readHeading = async (page: Page): Promise<string | undefined> => {
  const frames = [...page.frames().filter((frame) => frame !== page.mainFrame()), page.mainFrame()];

  for (const frame of frames) {
    const text = await frame.evaluate<string>(HEADING_SCRIPT).catch(() => "");

    if (text) {
      return text;
    }
  }

  return undefined;
};

export interface CaptureOptions {
  evidenceDir: string;
  baseName: string;
  /** Applied to every text artifact: the ARIA snapshot, the hit-map and the heading. */
  redact: (text: string) => string;
  /** Painted over in the screenshot, e.g. the signed-in user's name. */
  mask?: Locator[];
  fullPage?: boolean;
}

/**
 * Saves a screenshot with its ARIA snapshot and DOM hit-map, and returns the fields of the
 * evidence entry that describe them. The caller adds its own fields and appends the entry.
 */
export const captureScreenshot = async (
  page: Page,
  { evidenceDir, baseName, redact, mask = [], fullPage = true }: CaptureOptions,
): Promise<EvidenceEntry> => {
  fs.mkdirSync(evidenceDir, { recursive: true });

  const file = `${baseName}.png`;
  const ariaFile = `${baseName}.aria.txt`;
  const elementsFile = `${baseName}.elements.json`;

  await page.screenshot({ path: path.join(evidenceDir, file), fullPage, mask });
  fs.writeFileSync(
    path.join(evidenceDir, ariaFile),
    redact(await page.locator("body").ariaSnapshot()),
  );

  const hitMap = await collectElementHitMap(page, redact).catch(() => undefined);

  if (hitMap) {
    fs.writeFileSync(path.join(evidenceDir, elementsFile), JSON.stringify(hitMap));
  }

  const viewport = page.viewportSize();
  const heading = await readHeading(page);

  return {
    kind: "screenshot",
    file,
    label: baseName,
    ariaFile,
    ...(hitMap ? { elementsFile } : {}),
    ...(heading ? { heading: redact(heading) } : {}),
    url: page.url(),
    route: routeFromUrl(page.url()),
    ...(viewport ? { width: viewport.width, height: viewport.height } : {}),
  };
};

/** Repository and branch of a checkout, for the review page's links. */
export const gitReviewContext = (
  cwd: string,
): Pick<ReviewRunMeta, "repo" | "repoUrl" | "branch"> => {
  const git = (...args: string[]) => {
    try {
      return (
        execFileSync("git", args, {
          cwd,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "ignore"],
        }).trim() || undefined
      );
    } catch {
      return undefined;
    }
  };
  const remote = git("remote", "get-url", "origin");
  const branch = git("rev-parse", "--abbrev-ref", "HEAD");

  return {
    ...(remote ? { repo: parseRepoSlug(remote), repoUrl: parseRepoUrl(remote) } : {}),
    ...(branch && branch !== "HEAD" ? { branch } : {}),
  };
};
