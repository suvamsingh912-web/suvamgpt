// Redis cache abstraction supporting both Upstash (HTTPS REST) and local Redis (redis://)
let redisClient: {
  get: (key: string) => Promise<string | null>;
  set: (key: string, value: string, ttlSeconds: number) => Promise<void>;
  del: (key: string) => Promise<void>;
  incr: (key: string) => Promise<number>;
  expire: (key: string, seconds: number) => Promise<void>;
  ttl: (key: string) => Promise<number>;
} | null = null;

async function initRedis() {
  const url = process.env.REDIS_URL;
  if (!url) return null;

  try {
    // Upstash Redis via HTTPS (production)
    if (url.startsWith("https")) {
      const { Redis } = await import("@upstash/redis");
      const client = new Redis({
        url,
        token: process.env.UPSTASH_REDIS_TOKEN || "",
      });
      return {
        get: async (key: string) => {
          const val = await client.get<string>(key);
          return val ?? null;
        },
        set: async (key: string, value: string, ttlSeconds: number) => {
          await client.set(key, value, { ex: ttlSeconds });
        },
        del: async (key: string) => { await client.del(key); },
        incr: async (key: string) => client.incr(key),
        expire: async (key: string, seconds: number) => { await client.expire(key, seconds); },
        ttl: async (key: string) => client.ttl(key) ?? -1,
      };
    }

    // Local Redis via redis:// protocol (Docker/localhost)
    if (url.startsWith("redis://") || url.startsWith("rediss://")) {
      const { default: IORedis } = await import("ioredis");
      const client = new IORedis(url, {
        maxRetriesPerRequest: 1,
        retryStrategy(times) {
          if (times > 2) return null;
          return Math.min(times * 100, 1000);
        },
        lazyConnect: true,
      });
      // Squelch connection errors — Redis is optional
      client.on("error", () => {});
      const connected = await client.connect().then(() => true).catch(() => false);
      if (!connected) return null;
      return {
        get: async (key: string) => client.get(key),
        set: async (key: string, value: string, ttlSeconds: number) => {
          await client.set(key, value, "EX", ttlSeconds);
        },
        del: async (key: string) => { await client.del(key); },
        incr: async (key: string) => client.incr(key),
        expire: async (key: string, seconds: number) => { await client.expire(key, seconds); },
        ttl: async (key: string) => client.ttl(key),
      };
    }
  } catch {
    // Redis unavailable — operations will gracefully return null/fallback
  }

  return null;
}

async function getClient() {
  if (!redisClient) {
    redisClient = await initRedis();
  }
  return redisClient;
}

export const CACHE_KEYS = {
  USER_SESSION: (userId: string) => `session:${userId}`,
  CONVERSATIONS: (userId: string) => `conversations:${userId}`,
  MESSAGES: (conversationId: string) => `messages:${conversationId}`,
  USER_SETTINGS: (userId: string) => `settings:${userId}`,
  RATE_LIMIT: (ip: string) => `ratelimit:${ip}`,
};

export async function getCache<T>(key: string): Promise<T | null> {
  const client = await getClient();
  if (!client) return null;

  const data = await client.get(key);
  if (data === null || data === undefined) return null;

  try {
    return JSON.parse(data) as T;
  } catch {
    return data as unknown as T;
  }
}

export async function setCache(
  key: string,
  value: any,
  ttlSeconds = 3600
): Promise<void> {
  const client = await getClient();
  if (!client) return;

  const stringValue = typeof value === "object" ? JSON.stringify(value) : String(value);
  await client.set(key, stringValue, ttlSeconds);
}

export async function deleteCache(key: string): Promise<void> {
  const client = await getClient();
  if (!client) return;
  await client.del(key);
}

export async function incrCache(key: string): Promise<number | null> {
  const client = await getClient();
  if (!client) return null;
  return client.incr(key);
}

export async function expireCache(key: string, seconds: number): Promise<void> {
  const client = await getClient();
  if (!client) return;
  await client.expire(key, seconds);
}

export async function ttlCache(key: string): Promise<number | null> {
  const client = await getClient();
  if (!client) return null;
  return client.ttl(key);
}
