import { API_ROUTES } from '../functions/api/index.js';
import { jsonResponse, errorResponse, methodNotAllowedResponse, optionsResponse } from '../functions/api/_utils.js';
import { getApiSlug, resolveApiHandler } from '../functions/api/_router.js';

const API_ENDPOINTS = () => Object.keys(API_ROUTES).map((key) => `/api/${key}`);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const slug = getApiSlug(url.pathname);

    if (slug !== null) {
      if (!slug) {
        if (request.method === 'OPTIONS') return optionsResponse();
        if (request.method !== 'GET') {
          return methodNotAllowedResponse('Method tidak didukung pada /api', 'GET, OPTIONS');
        }
        return jsonResponse({
          status: true,
          service: 'SnyderAPI',
          version: '2.0.0',
          endpoints: API_ENDPOINTS()
        });
      }

      const mod = API_ROUTES[slug];
      if (!mod) {
        return errorResponse(`Endpoint /api/${slug} tidak ditemukan`, 404, {
          available_endpoints: API_ENDPOINTS()
        });
      }

      const handler = resolveApiHandler(mod, request.method);
      if (!handler) {
        return methodNotAllowedResponse(
          `Method ${request.method} tidak didukung pada /api/${slug}`,
          'GET, POST, OPTIONS'
        );
      }

      try {
        return await handler({
          request,
          env,
          params: {},
          waitUntil: ctx.waitUntil.bind(ctx),
          next: () => env.ASSETS.fetch(request)
        });
      } catch (error) {
        console.error(`[SnyderAPI] ${request.method} /api/${slug} failed`, error);
        return errorResponse('Internal Server Error', 500);
      }
    }

    // Serve static assets and fall back to the React SPA for client-side routes.
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) return assetResponse;

    const indexUrl = new URL('/index.html', url.origin);
    return env.ASSETS.fetch(new Request(indexUrl.toString(), request));
  }
};
