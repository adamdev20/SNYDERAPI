// Rate limiter fixed-window, in-memory per isolate (best-effort, tanpa dependensi).
// Untuk limit global yang ketat, ganti isi `checkRateLimit` dengan KV / Durable Object / WAF rule.
const buckets = new Map();
const MAX_BUCKETS = 5000;

export function checkRateLimit(key, { limit = 60, windowSec = 60 } = {}, now = Date.now()) {
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, b] of buckets) if (b.reset <= now) buckets.delete(k);
  }

  let bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    bucket = { count: 0, reset: now + windowSec * 1000 };
    buckets.set(key, bucket);
  }
  bucket.count += 1;

  const allowed = bucket.count <= limit;
  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    retryAfterSec: Math.max(1, Math.ceil((bucket.reset - now) / 1000))
  };
}

export function resetRateLimits() {
  buckets.clear();
}
