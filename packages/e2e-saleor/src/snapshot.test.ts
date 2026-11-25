import { describe, expect, it } from "vitest";

import { dashboardTag, snapshotImage } from "./snapshot";

describe("snapshotImage", () => {
  it("names the snapshot after the exact Saleor build", () => {
    expect(snapshotImage("3.23.45", "e5b7e5f80f8b579aa27b18a271da78d8fd835947")).toBe(
      "saleor-e2e-db:3.23.45-e5b7e5f80f8b",
    );
  });

  it("keeps the name a valid Docker tag", () => {
    expect(snapshotImage("3.24.0+rc/1", "abc")).toBe("saleor-e2e-db:3.24.0-rc-1-abc");
  });
});

describe("dashboardTag", () => {
  it("uses the newest release for Saleor main, which has no Dashboard of its own", () => {
    expect(dashboardTag("unstable-main")).toBe("latest");
    expect(dashboardTag("3.23")).toBe("3.23");
  });
});
