import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  type ElementBox,
  formatElementLabel,
  resolveElementAtPoint,
  resolveElementsInBox,
} from "./elements.ts";
import { buildFrameConcatList, parseFrameFiles, type RecordedFrame } from "./record.ts";
import { buildReviewHtml, serializeForInlineScript, writeReviewHtml } from "./review-html.ts";
import {
  buildOrderedArtifacts,
  computeBeforeAfterPairs,
  type EvidenceEntry,
  formatFeedbackPrompt,
  inferEntryKind,
  parseRepoSlug,
  parseRepoUrl,
  type ReviewRunMeta,
} from "./review-model.ts";
import { startReviewServer } from "./review-server.ts";

describe("DOM hit-map resolution", () => {
  it("resolves the element at a point and inside a box", () => {
    const sampleElements: ElementBox[] = [
      { x: 0, y: 0, w: 1280, h: 900, tag: "main" },
      { x: 900, y: 800, w: 340, h: 64, tag: "div", testId: "save-bar" },
      { x: 1120, y: 812, w: 96, h: 40, tag: "button", testId: "save-bar-confirm", text: "Save" },
      { x: 1000, y: 812, w: 96, h: 40, tag: "button", testId: "save-bar-cancel", text: "Cancel" },
    ];

    const hit = resolveElementAtPoint(sampleElements, 1150, 830);

    expect(hit?.testId).toBe("save-bar-confirm");
    expect(formatElementLabel(hit!)).toBe('button[data-test-id="save-bar-confirm"] ("Save")');

    const outside = resolveElementAtPoint(sampleElements, 2000, 2000);

    expect(outside).toBe(undefined);

    const inBox = resolveElementsInBox(sampleElements, { x: 980, y: 805, w: 250, h: 55 }, 2);

    expect(inBox.map((el) => el.testId)).toStrictEqual(["save-bar-confirm", "save-bar-cancel"]);
  });
});

describe("video frame trimming", () => {
  it("drops hidden frames and maps step timestamps", () => {
    const rawFrames: RecordedFrame[] = [
      // Hidden setup frames (0..2) -> dropped in normal run
      { file: "000000-0-000-1000.jpg", visible: false, segment: 0, time: 1000 },
      { file: "000001-0-000-2000.jpg", visible: false, segment: 0, time: 2000 },
      { file: "000002-0-000-3000.jpg", visible: false, segment: 0, time: 3000 },
      // Segment 1 (3..4): 250ms apart
      { file: "000003-1-001-3100.jpg", visible: true, segment: 1, time: 3100 },
      { file: "000004-1-001-3350.jpg", visible: true, segment: 1, time: 3350 },
      // Hidden spinner gap (5) -> 5s gap must NOT stretch frame 4
      { file: "000005-0-001-8000.jpg", visible: false, segment: 1, time: 8000 },
      // Segment 2 (6): final frame gets endHoldMs (1500ms)
      { file: "000006-1-002-8500.jpg", visible: true, segment: 2, time: 8500 },
    ];

    const trimmed = buildFrameConcatList(rawFrames, {
      rawDir: "/tmp/raw",
      frameIntervalMs: 50,
      endHoldMs: 1500,
      stepMarks: [
        { label: "Start flow", frameIndex: 3 },
        { label: "Result ready", frameIndex: 6 },
      ],
    });

    expect(trimmed.keptCount).toBe(3);
    // 250ms (3->4) + 50ms (end of seg 1) + 1500ms (endHold) = 1800ms
    expect(trimmed.durationMs).toBe(1800);
    expect(trimmed.steps).toStrictEqual([
      { label: "Start flow", timeMs: 0 },
      { label: "Result ready", timeMs: 300 },
    ]);

    const failureConcat = buildFrameConcatList(rawFrames, {
      rawDir: "/tmp/raw",
      frameIntervalMs: 50,
      keepAll: true,
    });

    expect(failureConcat.keptCount).toBe(rawFrames.length);

    expect(() =>
      buildFrameConcatList(
        [{ file: "000000-0-000-1000.jpg", visible: false, segment: 0, time: 1000 }],
        { rawDir: "/tmp/raw", frameIntervalMs: 50 },
      ),
    ).toThrow(/no visible frames/);
  });

  it("orders frame files by capture time, not file name", () => {
    // Two runs that both start their frame index at 0; file-name order interleaves them.
    const frames = parseFrameFiles([
      "000000-1-001-5000.jpg",
      "000000-1-001-1000.jpg",
      "000001-1-001-5100.jpg",
      "000001-1-001-1100.jpg",
      "frames.txt",
    ]);

    expect(frames.map((frame) => frame.time)).toStrictEqual([1000, 1100, 5000, 5100]);
    expect(frames[0]).toStrictEqual({
      file: "000000-1-001-1000.jpg",
      visible: true,
      segment: 1,
      time: 1000,
    });
  });

  it("refuses a frame list longer than the run it came from", () => {
    // Frames from two runs interleaved: every step back in time stretches the frame before it.
    const interleaved: RecordedFrame[] = [
      { file: "000000-1-001-1000.jpg", visible: true, segment: 1, time: 1000 },
      { file: "000000-1-001-43000.jpg", visible: true, segment: 1, time: 43000 },
      { file: "000001-1-001-1100.jpg", visible: true, segment: 1, time: 1100 },
      { file: "000001-1-001-43100.jpg", visible: true, segment: 1, time: 43100 },
    ];

    expect(() =>
      buildFrameConcatList(interleaved, { rawDir: "/tmp/raw", frameIntervalMs: 50 }),
    ).toThrow(/frame list spans 86s but the run took 44s/);
  });
});

describe("entry kinds", () => {
  it("treats text notes as non-visual evidence", () => {
    expect(inferEntryKind({ file: "001-doctor.txt", label: "doctor" })).toBe("text");
    expect(inferEntryKind({ file: "002-gql.json", label: "gql" })).toBe("gql");
    expect(inferEntryKind({ file: "003-home.png", label: "home" })).toBe("screenshot");
  });
});

describe("review model and server", () => {
  it("pairs Before/After, orders artifacts, formats the fix prompt and serves the review page", async () => {
    const entries: EvidenceEntry[] = [
      {
        kind: "screenshot",
        file: "001-revA-products-admin-1280-light.png",
        label: "products-admin-1280-light",
        route: "/products/",
        actor: "admin",
        width: 1280,
        theme: "light",
        revision: "revA",
      },
      {
        kind: "screenshot",
        file: "002-revB-products-admin-1280-light.png",
        label: "products-admin-1280-light",
        caption: "Products list after updating primary Create Product button",
        route: "/products/",
        actor: "admin",
        width: 1280,
        theme: "light",
        revision: "revB",
      },
      {
        kind: "screenshot",
        file: "003-orders-before.png",
        label: "before-orders",
        route: "/orders/",
        actor: "admin",
        width: 1280,
        theme: "light",
        tag: "before",
        revision: "revB",
      },
      {
        kind: "screenshot",
        file: "004-orders-after.png",
        label: "after-orders",
        route: "/orders/",
        actor: "admin",
        width: 1280,
        theme: "light",
        tag: "after",
        revision: "revB",
      },
      {
        kind: "screenshot",
        file: "005-customers-admin-1280-light.png",
        label: "customers-admin-1280-light",
        route: "/customers/",
        actor: "admin",
        width: 1280,
        theme: "light",
        revision: "revB",
      },
      {
        kind: "gql",
        file: "006-gql.json",
        label: "gql",
        actor: "admin",
        revision: "revB",
      },
      {
        kind: "video",
        file: "007-create-product.mp4",
        posterFile: "007-create-product.png",
        label: "create-product",
        route: "/products/",
        actor: "admin",
        width: 1280,
        height: 800,
        theme: "light",
        durationMs: 4200,
        steps: [{ label: "Open dialog", timeMs: 0 }],
        revision: "revB",
      },
    ];

    const pairs = computeBeforeAfterPairs(entries);

    expect(pairs["002-revB-products-admin-1280-light.png"]?.beforeFile).toBe(
      "001-revA-products-admin-1280-light.png",
    );
    expect(pairs["004-orders-after.png"]?.beforeFile).toBe("003-orders-before.png");

    const ordered = buildOrderedArtifacts(entries, pairs);

    expect(ordered.map((a) => `${a.kind}:${a.entry.file}`)).toStrictEqual([
      "video:007-create-product.mp4",
      "comparison:002-revB-products-admin-1280-light.png",
      "comparison:004-orders-after.png",
      "screenshot:005-customers-admin-1280-light.png",
    ]);

    expect(parseRepoSlug("git@github.com:saleor/saleor-dashboard.git")).toBe(
      "saleor/saleor-dashboard",
    );
    expect(parseRepoSlug("https://github.com/saleor/saleor-dashboard.git")).toBe(
      "saleor/saleor-dashboard",
    );
    expect(parseRepoUrl("git@github.com:saleor/saleor-dashboard.git")).toBe(
      "https://github.com/saleor/saleor-dashboard",
    );
    expect(parseRepoUrl("https://user:secret@github.com/saleor/saleor-dashboard.git")).toBe(
      "https://github.com/saleor/saleor-dashboard",
    );
    expect(parseRepoUrl("ssh://git@github.com/saleor/saleor-dashboard.git")).toBe(
      "https://github.com/saleor/saleor-dashboard",
    );

    const runMeta: ReviewRunMeta = {
      id: "test-run-local",
      target: "local",
      saleor: "stable",
      scenario: "default",
      revision: "revB",
      repo: "saleor/saleor-dashboard",
      repoUrl: "https://github.com/saleor/saleor-dashboard",
      branch: "feat/visual-review",
      prNumber: 4242,
      prUrl: "https://github.com/saleor/saleor-dashboard/pull/4242",
      dashboardUrl: "http://localhost:9400/",
      apiUrl: "http://localhost:8400/graphql/",
      evidenceDir: "/tmp/verify-dashboard/test-run-local/evidence",
    };

    const prompt = formatFeedbackPrompt(
      {
        runId: runMeta.id,
        submittedAt: "2026-11-24T12:00:00.000Z",
        summaryNote: "Overall direction looks good, two small UI fixes needed.",
        approvedFiles: [],
        pins: [
          {
            id: "p1",
            number: 1,
            file: "002-revB-products-admin-1280-light.png",
            kind: "screenshot",
            comment: "Save button overlaps badge at 1280px",
            xPct: 0.9,
            yPct: 0.92,
            xPx: 1150,
            yPx: 830,
            elements: ['button[data-test-id="save-bar-confirm"] ("Save")'],
            comparedWith: "001-revA-products-admin-1280-light.png",
            cropFile: "feedback-crops/pin-1.png",
          },
          {
            id: "p2",
            number: 2,
            file: "007-create-product.mp4",
            kind: "video",
            comment: "Modal flickers when opening",
            xPct: 0.5,
            yPct: 0.5,
            xPx: 640,
            yPx: 400,
            videoTimeSec: 1.4,
            videoStep: "Open dialog",
          },
        ],
      },
      runMeta,
      entries,
    );

    expect(prompt.includes("## Issues to fix (2)")).toBe(true);
    expect(prompt.includes('Element: `button[data-test-id="save-bar-confirm"] ("Save")`')).toBe(
      true,
    );
    expect(
      prompt.includes(
        "Compared against: `/tmp/verify-dashboard/test-run-local/evidence/001-revA-products-admin-1280-light.png`",
      ),
    ).toBe(true);
    expect(
      prompt.includes(
        "Crop: `/tmp/verify-dashboard/test-run-local/evidence/feedback-crops/pin-1.png`",
      ),
    ).toBe(true);
    expect(prompt.includes('at `0:01.4` (step: "Open dialog")')).toBe(true);

    const escaped = serializeForInlineScript({ text: "</script><img src=x onerror=1>" });

    expect(!escaped.includes("</script>")).toBe(true);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "verify-review-test-"));

    try {
      const evDir = path.join(tmpDir, "evidence");

      fs.mkdirSync(evDir, { recursive: true });
      // Minimal 1x1 transparent PNG
      const pngBytes = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64",
      );

      fs.writeFileSync(path.join(evDir, "001-revA-products-admin-1280-light.png"), pngBytes);
      fs.writeFileSync(path.join(evDir, "002-revB-products-admin-1280-light.png"), pngBytes);
      fs.writeFileSync(
        path.join(evDir, "index.json"),
        JSON.stringify(entries.slice(0, 2), null, 2),
      );
      fs.writeFileSync(path.join(tmpDir, "secret.txt"), "top-secret");

      const testRun: ReviewRunMeta = { ...runMeta, evidenceDir: evDir };
      const htmlPath = writeReviewHtml(testRun);

      expect(fs.existsSync(htmlPath)).toBe(true);
      const renderedHtml = buildReviewHtml({
        run: testRun,
        entries: entries.slice(0, 2),
        artifacts: buildOrderedArtifacts(entries.slice(0, 2), pairs),
        pairs,
        elementsByFile: {},
      });

      expect(renderedHtml.includes("Saleor Dev")).toBe(true);
      expect(renderedHtml.includes("Copy fix prompt")).toBe(true);
      expect(renderedHtml.includes("prefers-color-scheme: dark")).toBe(true);
      expect(renderedHtml.includes("saleor/saleor-dashboard")).toBe(true);
      expect(renderedHtml.includes("feat/visual-review")).toBe(true);
      expect(renderedHtml.includes("#4242")).toBe(true);

      let callbackCalled = false;
      const srv = await startReviewServer({
        run: testRun,
        port: 0,
        onFeedback: () => {
          callbackCalled = true;
        },
      });

      try {
        const health = await fetch(`${srv.url}api/health`);

        expect(health.status).toBe(200);
        expect(await health.json()).toStrictEqual({ ok: true, runId: testRun.id });

        const pageRes = await fetch(srv.url);

        expect(pageRes.status).toBe(200);
        expect((await pageRes.text()).includes("Saleor Dev")).toBe(true);

        // Byte range request support for media seeking
        const rangeRes = await fetch(`${srv.url}002-revB-products-admin-1280-light.png`, {
          headers: { range: "bytes=0-3" },
        });

        expect(rangeRes.status).toBe(206);
        expect(rangeRes.headers.get("accept-ranges")).toBe("bytes");
        expect((await rangeRes.arrayBuffer()).byteLength).toBe(4);

        // Path traversal blocked
        const traversal = await fetch(`${srv.url}..%2Fsecret.txt`);

        expect(traversal.status === 403 || traversal.status === 404).toBe(true);

        // Submit feedback with base64 crop -> persists JSON, Markdown, and PNG crop file
        const submitRes = await fetch(`${srv.url}api/feedback`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            runId: testRun.id,
            submittedAt: "2026-11-24T12:00:00.000Z",
            approvedFiles: [],
            pins: [
              {
                id: "pin-1",
                number: 1,
                file: "002-revB-products-admin-1280-light.png",
                kind: "screenshot",
                comment: "Broken alignment",
                xPct: 0.5,
                yPct: 0.5,
                xPx: 640,
                yPx: 450,
                cropDataUrl: `data:image/png;base64,${pngBytes.toString("base64")}`,
              },
            ],
          }),
        });

        expect(submitRes.status).toBe(200);
        expect(callbackCalled).toBe(true);

        const savedJson = JSON.parse(fs.readFileSync(path.join(evDir, "feedback.json"), "utf8"));

        expect(savedJson.pins.length).toBe(1);
        expect(savedJson.pins[0].cropFile).toBe("feedback-crops/pin-1.png");
        expect(savedJson.pins[0].cropDataUrl).toBe(undefined);
        expect(fs.existsSync(path.join(evDir, "feedback-crops", "pin-1.png"))).toBe(true);
        expect(
          fs.readFileSync(path.join(evDir, "feedback.md"), "utf8").includes("Broken alignment"),
        ).toBe(true);
      } finally {
        await srv.close();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
