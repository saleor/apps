import { randomBytes } from "node:crypto";

import { type Context, ROOT_CONTEXT, SpanKind, trace, TraceFlags } from "@opentelemetry/api";
import { SamplingDecision } from "@opentelemetry/sdk-trace-node";
import { describe, expect, it } from "vitest";

import { CronTraceSampler, withSamplingDecision } from "./cron-trace-sampler";

const sampler = new CronTraceSampler({ cronPaths: ["/api/cron/", "/api/jobs/"] });
const traceIds = Array.from({ length: 1000 }, () => randomBytes(16).toString("hex"));

const withParent = (sampled: boolean) =>
  trace.setSpanContext(ROOT_CONTEXT, {
    traceId: "b".repeat(32),
    spanId: "c".repeat(16),
    traceFlags: sampled ? TraceFlags.SAMPLED : TraceFlags.NONE,
    isRemote: true,
  });

/** A request's server span when `target` is set, an internal span otherwise. */
const isSampled = (context: Context, traceId: string, target?: string) =>
  sampler.shouldSample(
    context,
    traceId,
    "span",
    target ? SpanKind.SERVER : SpanKind.INTERNAL,
    target ? { "http.target": target } : {},
    [],
  ).decision === SamplingDecision.RECORD_AND_SAMPLED;

describe("CronTraceSampler", () => {
  it("keeps about 10% of cron requests, ignoring a sampled parent", () => {
    const kept = traceIds.filter((id) => isSampled(withParent(true), id, "/api/cron/sync-tick"));

    expect(kept.length).toBeGreaterThan(50);
    expect(kept.length).toBeLessThan(150);
  });

  it("follows the parent for webhooks", () => {
    const target = "/api/webhooks/saleor/product_updated";

    expect(isSampled(withParent(true), traceIds[0], target)).toBe(true);
    expect(isSampled(withParent(false), traceIds[0], target)).toBe(false);
  });

  it("keeps root spans unless a decision is inherited", () => {
    expect(isSampled(ROOT_CONTEXT, traceIds[0])).toBe(true);
    expect(isSampled(withSamplingDecision(ROOT_CONTEXT, false), traceIds[0])).toBe(false);
    expect(isSampled(withSamplingDecision(ROOT_CONTEXT, true), traceIds[0])).toBe(true);
  });
});
