import { rateLimit } from "@/lib/rate-limiter";

export async function checkRateLimit(
  identifier: string,
  maxRequests: number = 30,
  windowMs: number = 60000
) {
  const result = await rateLimit(identifier, {
    interval: Math.floor(windowMs / 1000),
    maxRequests,
  });

  return result;
}
