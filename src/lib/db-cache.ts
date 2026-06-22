/**
 * Database query caching layer.
 * Caches frequent DB queries (e.g. user lookups) in Redis to reduce
 * round-trips to the remote PostgreSQL database (Neon).
 *
 * Falls back to direct DB query if Redis is unavailable.
 */

import { getCache, setCache } from "@/lib/cache";
import { prisma } from "@/lib/db";

const CACHE_TTL = {
  USER_BY_EMAIL: 60,       // 1 minute - user data can change
  USER_BY_ID: 60,          // 1 minute
  CONVERSATION: 30,        // 30 seconds
  AGENTS_LIST: 30,         // 30 seconds
} as const;

export async function getCachedUserByEmail(email: string) {
  const cacheKey = `user:email:${email}`;

  // Try cache first
  const cached = await getCache<{
    id: string;
    name: string | null;
    email: string | null;
    role: string;
    plan: string;
    image: string | null;
    credits: number;
  }>(cacheKey);

  if (cached) return cached;

  // Miss — query DB and cache result
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      plan: true,
      image: true,
      credits: true,
    },
  });

  if (user) {
    // Cache asynchronously — don't block response
    setCache(cacheKey, user, CACHE_TTL.USER_BY_EMAIL);
  }

  return user;
}

export async function getCachedUserById(id: string) {
  const cacheKey = `user:id:${id}`;

  const cached = await getCache<{
    id: string;
    name: string | null;
    email: string | null;
    role: string;
    plan: string;
    image: string | null;
    credits: number;
  }>(cacheKey);

  if (cached) return cached;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      plan: true,
      image: true,
      credits: true,
    },
  });

  if (user) {
    setCache(cacheKey, user, CACHE_TTL.USER_BY_ID);
  }

  return user;
}

export async function invalidateUserCache(email: string, id: string) {
  // Clear both cache entries when user data changes
  await Promise.all([
    setCache(`user:email:${email}`, null, 1),
    setCache(`user:id:${id}`, null, 1),
  ]);
}
