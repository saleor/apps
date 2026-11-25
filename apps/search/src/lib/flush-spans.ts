import { ProxyTracerProvider, trace } from "@opentelemetry/api";

/**
 * `@vercel/otel` flushes when the request ends. Work in `after()` ends later, so its spans sit in the
 * batch processor until the function freezes and are lost. Await this at the end of such work.
 */
export const flushSpans = async () => {
  const provider = trace.getTracerProvider();
  const delegate = provider instanceof ProxyTracerProvider ? provider.getDelegate() : provider;

  await (delegate as { forceFlush?: () => Promise<void> }).forceFlush?.();
};
