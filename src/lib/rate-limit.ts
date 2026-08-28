// In-memory sliding-window rate limiter.
//
// NOTE for production (multi-instance deployment): this only limits per
// server process. Swap for Upstash Redis / Vercel KV before scaling beyond
// one instance — see CUSTOMIZATION_GUIDE.md section 5 "Rate limiting".

type Bucket = { count: number; windowStart: number };

const buckets = new Map<string, Bucket>();

// Periodic cleanup so the Map doesn't grow unbounded in a long-running dev/prod process.
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets) {
    if (now - bucket.windowStart > 10 * 60 * 1000) buckets.delete(key);
  }
}, 5 * 60 * 1000).unref?.();

export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now - bucket.windowStart > windowMs) {
    buckets.set(key, { count: 1, windowStart: now });
    return false;
  }

  bucket.count += 1;
  return bucket.count > limit;
}
