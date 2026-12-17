import { API_ROUTES, API_ROUTE_PATHS } from '../functions/api/index.js';
import { jsonResponse, errorResponse } from '../functions/api/_utils.js';

function resolveHandler(mod, method) {
  if (method === 'OPTIONS') {
    return mod.onRequestOptions || mod.onRequest || null;
  }
  if (method === 'POST') {
    return mod.onRequestPost || mod.onRequestGet || mod.onRequest || null;
  }
  if (method === 'GET') {
    return mod.onRequestGet || mod.onRequest || null;
  }
  return mod.onRequest || null;
}

function findRoute(pathSegments) {
  let current = API_ROUTES;
  for (const segment of pathSegments) {
    if (!current || typeof current !== 'object') return null;
    current = current[segment];
  }
  return current && typeof current === 'object' ? current : null;
}

// Cache singkat khusus endpoint stream (detik). server & image tidak di-cache di sini.
function cacheTtl(slug) {
  const m = slug.match(/^(?:stream\/)?(?:anime|donghua)\/([a-z]+)$/);
  if (!m || m[1] === 'server' || m[1] === 'image') return 0;
  return m[1] === 'episode' ? 60 : 600;
}

async function runStream(slug, url, ctx, run) {
  const ttl = cacheTtl(slug);
  if (!ttl) return run();
  const cache = globalThis.caches?.default;
  const key = new Request(url.toString());
  const hit = await cache?.match(key);
  if (hit) return hit;

  const res = await run();
  if (!res.ok) return res;

  // Daftar halaman pertama yang kosong berarti struktur situs sumber berubah.
  if (/(ongoing|completed)$/.test(slug) && Number(url.searchParams.get('page') || 1) <= 1) {
    const body = await res.clone().json();
    if (body?.data?.animeList?.length === 0) {
      return errorResponse('Data sumber kosong, kemungkinan struktur situs berubah', 502);
    }
  }

  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', `public, max-age=${ttl}`);
  if (cache) ctx.waitUntil(cache.put(key, out.clone()));
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Handle every /api/* request through the nested route registry.
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const slug = url.pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');

      if (!slug) {
        return jsonResponse({
          status: true,
          service: 'SnyderAPI',
          version: '2.0.0',
          endpoints: API_ROUTE_PATHS.map((path) => `/api/${path}`)
        });
      }

      const segments = slug.split('/').filter(Boolean);
      const mod = findRoute(segments);
      const isRouteModule = Boolean(
        mod &&
          (typeof mod.onRequestGet === 'function' ||
            typeof mod.onRequestPost === 'function' ||
            typeof mod.onRequest === 'function' ||
            typeof mod.onRequestOptions === 'function')
      );
      const handler = isRouteModule ? resolveHandler(mod, request.method.toUpperCase()) : null;

      if (!isRouteModule || !handler) {
        const available = API_ROUTE_PATHS.map((path) => `/api/${path}`);
        const status = isRouteModule ? 405 : 404;
        return errorResponse(
          isRouteModule
            ? `Method ${request.method} tidak didukung pada /api/${slug}`
            : `Endpoint /api/${slug} tidak ditemukan`,
          status,
          { available_endpoints: available }
        );
      }

      try {
        const run = () => handler({
          request,
          env,
          params: {},
          waitUntil: ctx.waitUntil.bind(ctx),
          next: () => env.ASSETS.fetch(request)
        });
        return request.method === 'GET'
          ? await runStream(slug, url, ctx, run)
          : await run();
      } catch (err) {
        return errorResponse(err?.message || 'Internal Server Error', 500);
      }
    }

    // 2. Serve static assets and fall back to the SPA entry point.
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) {
      return assetResponse;
    }

    const indexUrl = new URL('/index.html', url.origin);
    return env.ASSETS.fetch(new Request(indexUrl.toString(), request));
  }
};
