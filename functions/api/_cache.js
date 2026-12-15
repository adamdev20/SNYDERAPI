// Wrapper tipis Cloudflare Cache API. Aman dipanggil di luar Workers (no-op).
const store = () => (typeof caches !== 'undefined' ? caches.default : null);
const toKey = (key) => new Request(`https://cache.snyderapi.internal/${encodeURIComponent(key)}`);

export async function cacheGet(key) {
  try {
    const hit = await store()?.match(toKey(key));
    if (!hit) return null;
    const res = new Response(hit.body, hit);
    res.headers.set('X-Cache', 'HIT');
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch {
    return null;
  }
}

export async function cachePut(key, response, ttlSec = 300) {
  try {
    const s = store();
    if (!s) return;
    const copy = new Response(response.clone().body, response);
    copy.headers.set('Cache-Control', `public, max-age=${ttlSec}`);
    await s.put(toKey(key), copy);
  } catch {
    // cache hanya optimasi — jangan pernah gagalkan request
  }
}
