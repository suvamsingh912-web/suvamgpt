import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the cache module
vi.mock("../../src/lib/cache", () => ({
  getCache: vi.fn(),
  incrCache: vi.fn(),
  expireCache: vi.fn(),
  ttlCache: vi.fn(),
}));

import { rateLimit } from "../../src/lib/rate-limiter";
import { getCache, incrCache, expireCache, ttlCache } from "../../src/lib/cache";

describe("Rate Limiter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows requests under the limit", async () => {
    vi.mocked(getCache).mockResolvedValue(0);
    vi.mocked(incrCache).mockResolvedValue(1);

    const result = await rateLimit("test-key", {
      interval: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(9);
  });

  it("blocks requests over the limit", async () => {
    vi.mocked(getCache).mockResolvedValue(10);
    vi.mocked(ttlCache).mockResolvedValue(30);

    const result = await rateLimit("test-key", {
      interval: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.reset).toBe(30);
  });

  it("allows requests when cache is unavailable", async () => {
    vi.mocked(getCache).mockResolvedValue(null);
    vi.mocked(incrCache).mockResolvedValue(null);

    const result = await rateLimit("test-key", {
      interval: 60,
      maxRequests: 10,
    });

    expect(result.success).toBe(true);
  });

  it("sets expiry on first request", async () => {
    vi.mocked(getCache).mockResolvedValue(null);
    vi.mocked(incrCache).mockResolvedValue(1);

    await rateLimit("test-key", {
      interval: 60,
      maxRequests: 10,
    });

    expect(expireCache).toHaveBeenCalledWith(
      expect.stringContaining("ratelimit"),
      60
    );
  });

  it("uses default config when not specified", async () => {
    vi.mocked(getCache).mockResolvedValue(null);
    vi.mocked(incrCache).mockResolvedValue(1);

    const result = await rateLimit("default-test");

    expect(result.success).toBe(true);
    expect(result.remaining).toBe(29); // default maxRequests is 30
  });
});
