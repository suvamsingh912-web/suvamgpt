import { describe, it, expect } from "vitest";

describe("Service Exports", () => {
  it("search module exports searchWeb function", async () => {
    const mod = await import("../../src/lib/search");
    expect(typeof mod.searchWeb).toBe("function");
  });

  it("search module exports extractWebContent function", async () => {
    const mod = await import("../../src/lib/search");
    expect(typeof mod.extractWebContent).toBe("function");
  });
});
