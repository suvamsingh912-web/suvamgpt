import { getCache, incrCache, expireCache, ttlCache } from "@/lib/cache";

interface RateLimitConfig {
  interval: number; // Time window in seconds
  maxRequests: number; // Max requests in the window
}

const defaultConfig: RateLimitConfig = {
  interval: 60,
  maxRequests: 30,
};

export async function rateLimit(
  identifier: string,
  config: RateLimitConfig = defaultConfig
): Promise<{ success: boolean; remaining: number; reset: number }> {
  try {
    const key = `ratelimit:${identifier}`;

    // Get current count
    const count = await getCache<number>(key);

    if (count !== null && count >= config.maxRequests) {
      const remainingTtl = await ttlCache(key);
      return {
        success: false,
        remaining: 0,
        reset: remainingTtl ?? config.interval,
      };
    }

    // Increment count
    const newCount = await incrCache(key);
    if (newCount === 1) {
      await expireCache(key, config.interval);
    }

    return {
      success: true,
      remaining: config.maxRequests - (newCount ?? 0),
      reset: config.interval,
    };
  } catch {
    // If Redis fails, allow the request
    return { success: true, remaining: 1, reset: 0 };
  }
}

export async function rateLimitByIp(
  ip: string,
  config?: RateLimitConfig
) {
  return rateLimit(`ip:${ip}`, config);
}

export async function rateLimitByUser(
  userId: string,
  config?: RateLimitConfig
) {
  return rateLimit(`user:${userId}`, config);
}
