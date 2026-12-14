import { afterEach, describe, expect, it, vi } from "vitest";

import { scheduleTerminalPolling } from "./terminal-polling";

describe("Terminal status polling", () => {
  afterEach(() => vi.useRealTimers());

  it.each([
    ["answered", vi.fn().mockResolvedValue(true)],
    ["failing", vi.fn().mockRejectedValue(new Error("offline"))],
  ])("backs off 2, 4 and 8 seconds, then polls every 10 seconds when %s", async (_label, poll) => {
    vi.useFakeTimers();
    poll.mockClear();
    const stop = scheduleTerminalPolling(poll);

    for (const delay of [2000, 4000, 8000, 10000, 10000]) {
      const count = poll.mock.calls.length;

      await vi.advanceTimersByTimeAsync(delay - 1);
      expect(poll).toHaveBeenCalledTimes(count);
      await vi.advanceTimersByTimeAsync(1);
      expect(poll).toHaveBeenCalledTimes(count + 1);
    }
    stop();
  });

  it("does not schedule again if stopped during an in-flight request", async () => {
    vi.useFakeTimers();
    let finish!: (value: boolean) => void;
    const poll = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          finish = resolve;
        }),
    );
    const stop = scheduleTerminalPolling(poll);

    await vi.advanceTimersByTimeAsync(2000);
    await vi.advanceTimersByTimeAsync(60000);
    expect(poll).toHaveBeenCalledTimes(1);
    stop();
    finish(false);
    await vi.advanceTimersByTimeAsync(60000);
    expect(poll).toHaveBeenCalledTimes(1);
  });
});
