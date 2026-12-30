/**
 * Rate limiting for public write endpoints (contact form + AI assistant).
 *
 * Uses Upstash Redis (sliding window) when UPSTASH_REDIS_REST_URL and
 * UPSTASH_REDIS_REST_TOKEN are configured, and falls back to an in-memory
 * limiter otherwise. The fallback is per-instance and best-effort on
 * serverless, but it never crashes the route.
 */

export type RateLimitBucket = "contact" | "chat";

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  /** Unix timestamp in milliseconds when the window resets. */
  reset: number;
}

interface BucketConfig {
  tokens: number;
  windowMs: number;
  window: "10 m" | "1 m";
  prefix: string;
}

const BUCKETS: Record<RateLimitBucket, BucketConfig> = {
  contact: { tokens: 5, windowMs: 10 * 60 * 1000, window: "10 m", prefix: "mdf:rl:contact" },
  chat: { tokens: 20, windowMs: 60 * 1000, window: "1 m", prefix: "mdf:rl:chat" },
};

interface LimiterLike {
  limit(identifier: string): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
  }>;
}

const globalForRateLimit = globalThis as unknown as {
  __mdfRateLimitMemory?: Map<string, number[]>;
  __mdfRateLimitUpstash?: Partial<Record<RateLimitBucket, LimiterLike | null>>;
  __mdfRateLimitWarned?: boolean;
};

function memoryStore(): Map<string, number[]> {
  if (!globalForRateLimit.__mdfRateLimitMemory) {
    globalForRateLimit.__mdfRateLimitMemory = new Map();
  }
  return globalForRateLimit.__mdfRateLimitMemory;
}

function upstashStore(): Partial<Record<RateLimitBucket, LimiterLike | null>> {
  if (!globalForRateLimit.__mdfRateLimitUpstash) {
    globalForRateLimit.__mdfRateLimitUpstash = {};
  }
  return globalForRateLimit.__mdfRateLimitUpstash;
}

function hasUpstashEnv(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
}

async function getUpstashLimiter(bucket: RateLimitBucket): Promise<LimiterLike | null> {
  if (!hasUpstashEnv()) return null;
  const store = upstashStore();
  if (store[bucket] !== undefined) return store[bucket] ?? null;

  try {
    const [{ Ratelimit }, { Redis }] = await Promise.all([
      import("@upstash/ratelimit"),
      import("@upstash/redis"),
    ]);
    const config = BUCKETS[bucket];
    const limiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(config.tokens, config.window),
      analytics: false,
      prefix: config.prefix,
      ephemeralCache: new Map(),
    });
    store[bucket] = limiter as unknown as LimiterLike;
    return store[bucket] ?? null;
  } catch (error) {
    store[bucket] = null;
    if (!globalForRateLimit.__mdfRateLimitWarned) {
      globalForRateLimit.__mdfRateLimitWarned = true;
      console.warn(
        "[rate-limit] Upstash could not be initialised; using the in-memory limiter.",
        error,
      );
    }
    return null;
  }
}

function checkMemoryLimit(bucket: RateLimitBucket, identifier: string): RateLimitResult {
  const config = BUCKETS[bucket];
  const store = memoryStore();
  const key = `${bucket}:${identifier}`;
  const now = Date.now();
  const windowStart = now - config.windowMs;

  const timestamps = (store.get(key) ?? []).filter((time) => time > windowStart);

  if (timestamps.length >= config.tokens) {
    const oldest = timestamps[0] ?? now;
    store.set(key, timestamps);
    return {
      success: false,
      limit: config.tokens,
      remaining: 0,
      reset: oldest + config.windowMs,
    };
  }

  timestamps.push(now);
  store.set(key, timestamps);

  // Opportunistic cleanup so long-running dev servers do not grow unbounded.
  if (store.size > 5000) {
    for (const [entryKey, entryTimestamps] of store) {
      if (entryTimestamps.length === 0 || entryTimestamps[entryTimestamps.length - 1]! <= windowStart) {
        store.delete(entryKey);
      }
    }
  }

  return {
    success: true,
    limit: config.tokens,
    remaining: Math.max(0, config.tokens - timestamps.length),
    reset: now + config.windowMs,
  };
}

export async function checkRateLimit(
  bucket: RateLimitBucket,
  identifier: string,
): Promise<RateLimitResult> {
  const limiter = await getUpstashLimiter(bucket);
  if (limiter) {
    try {
      const result = await limiter.limit(identifier);
      return {
        success: result.success,
        limit: result.limit,
        remaining: result.remaining,
        reset: result.reset,
      };
    } catch (error) {
      if (!globalForRateLimit.__mdfRateLimitWarned) {
        globalForRateLimit.__mdfRateLimitWarned = true;
        console.warn(
          "[rate-limit] Upstash request failed; falling back to the in-memory limiter.",
          error,
        );
      }
    }
  }
  return checkMemoryLimit(bucket, identifier);
}

/** Best-effort client IP from proxy headers. */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const vercel = request.headers.get("x-vercel-forwarded-for");
  if (vercel) {
    const first = vercel.split(",")[0]?.trim();
    if (first) return first;
  }
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  return "unknown";
}
