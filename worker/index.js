import { API_ROUTES } from '../functions/api/index.js';
import { jsonResponse, errorResponse } from '../functions/api/_utils.js';
import { API_VERSION, SERVICE_NAME, VERSION_PREFIX } from '../functions/api/_config.js';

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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Handle semua request /api/*
    if (url.pathname.startsWith('/api')) {
      // Dukung /api/<slug> (legacy) dan /api/v1/<slug>
      const slug = url.pathname
        .replace(/^\/api\/?/, '')
        .replace(new RegExp(`^${VERSION_PREFIX}(/|$)`), '')
        .replace(/\/+$/, '');

      // Root /api -> daftar semua endpoint aktif
      if (!slug) {
        return jsonResponse({
          status: true,
          service: SERVICE_NAME,
          version: API_VERSION,
          docs: '/api/docs',
          endpoints: Object.keys(API_ROUTES).map((key) => `/api/${VERSION_PREFIX}/${key}`)
        });
      }

      const mod = API_ROUTES[slug];
      if (!mod) {
        return errorResponse(`Endpoint /api/${slug} tidak ditemukan`, 404, {
          available_endpoints: Object.keys(API_ROUTES).map((key) => `/api/${key}`)
        });
      }

      const handler = resolveHandler(mod, request.method.toUpperCase());
      if (!handler) {
        return errorResponse(`Method ${request.method} tidak didukung pada /api/${slug}`, 405);
      }

      try {
        return await handler({
          request,
          env,
          params: {},
          waitUntil: ctx.waitUntil.bind(ctx),
          next: () => env.ASSETS.fetch(request)
        });
      } catch (err) {
        console.error('[worker]', err);
        return errorResponse('Internal Server Error', 500);
      }
    }

    // 2. Serve static asset dari dist/ atau fallback SPA ke /index.html
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) {
      return assetResponse;
    }

    const indexUrl = new URL('/index.html', url.origin);
    return env.ASSETS.fetch(new Request(indexUrl.toString(), request));
  }
};
