import { trace } from "@opentelemetry/api";
import { BasicTracerProvider } from "@opentelemetry/sdk-trace-base";
import { afterEach, describe, expect, it, vi } from "vitest";

import { flushSpans } from "./flush-spans";

describe("flushSpans", () => {
  afterEach(() => trace.disable());

  it("flushes the registered tracer provider", async () => {
    const provider = new BasicTracerProvider();
    const forceFlush = vi.spyOn(provider, "forceFlush");

    trace.setGlobalTracerProvider(provider);
    await flushSpans();

    expect(forceFlush).toHaveBeenCalledOnce();
  });

  it("does nothing when no provider is registered", async () => {
    await expect(flushSpans()).resolves.toBeUndefined();
  });
});
