import { type Context, createContextKey, SpanKind } from "@opentelemetry/api";
import {
  AlwaysOnSampler,
  ParentBasedSampler,
  type Sampler,
  SamplingDecision,
  type SamplingResult,
  TraceIdRatioBasedSampler,
} from "@opentelemetry/sdk-trace-node";

const SAMPLED_KEY = createContextKey("saleor-apps.sampled");

/**
 * Starts a new trace in `context` with the same sampling decision as the current one. For work in
 * `after()` or `waitUntil`, which needs its own trace but should be kept exactly when its request is.
 */
export const withSamplingDecision = (context: Context, sampled: boolean) =>
  context.setValue(SAMPLED_KEY, sampled);

/**
 * - Requests under `cronPaths` (cron ticks and the workers they start): `ratio` of traces. Vercel's proxy sends its own `traceparent` on them, so
 *   following the parent would keep ~90%. The ratio works on the trace ID, so the worker request
 *   the tick calls (same trace) gets the tick's decision.
 * - Everything else follows the parent, so webhooks are kept exactly when Saleor keeps its trace.
 *   Spans without a parent are kept.
 */
export class CronTraceSampler implements Sampler {
  #cronPaths: string[];
  #cron: TraceIdRatioBasedSampler;
  #default = new ParentBasedSampler({ root: new AlwaysOnSampler() });

  constructor({ cronPaths, ratio = 0.1 }: { cronPaths: string[]; ratio?: number }) {
    this.#cronPaths = cronPaths;
    this.#cron = new TraceIdRatioBasedSampler(ratio);
  }

  shouldSample(...args: Parameters<Sampler["shouldSample"]>): SamplingResult {
    const [context, traceId, , spanKind, attributes] = args;
    const target = attributes["http.target"];

    if (
      spanKind === SpanKind.SERVER &&
      typeof target === "string" &&
      this.#cronPaths.some((path) => target.startsWith(path))
    ) {
      return this.#cron.shouldSample(context, traceId);
    }

    const inherited = context.getValue(SAMPLED_KEY);

    if (typeof inherited === "boolean") {
      return {
        decision: inherited ? SamplingDecision.RECORD_AND_SAMPLED : SamplingDecision.NOT_RECORD,
      };
    }

    return this.#default.shouldSample(...args);
  }

  toString() {
    return `CronTraceSampler{cron=${this.#cron.toString()}, default=${this.#default.toString()}}`;
  }
}
