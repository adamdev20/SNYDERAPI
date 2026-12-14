import * as status from '../functions/api/status.js';
import * as tools from '../functions/api/tools.js';
import * as chat from '../functions/api/chat.js';
import * as music from '../functions/api/music.js';
import * as downloader from '../functions/api/downloader.js';
import * as anime from '../functions/api/anime.js';
import * as canvas from '../functions/api/canvas.js';
import * as random from '../functions/api/random.js';
import { jsonResponse } from '../functions/api/_utils.js';

const API_ROUTES = { status, tools, chat, music, downloader, anime, canvas, random };

export default {
async fetch(request, env, ctx) {
const url = new URL(request.url);

if (url.pathname.startsWith('/api/')) {
  const slug = url.pathname.replace(/^\/api\//, '').replace(/\/+$/, '');
  const mod = API_ROUTES[slug];
  if (!mod) return jsonResponse({ status: false, error: `Endpoint /api/${slug} tidak ditemukan` }, 404);

  const method = request.method.toUpperCase();
  const handler =
    (method === 'OPTIONS' && (mod.onRequestOptions
  mod.onRequest)) 
    (method === 'POST' && (mod.onRequestPost
  mod.onRequest)) 
    (method === 'GET' && (mod.onRequestGet
  mod.onRequest)) 
    mod.onRequest;

  if (!handler) return jsonResponse({ status: false, error:
 Method ${method} tidak diizinkan 
}, 405);

  return handler({
    request,
    env,
    params: {},
    waitUntil: ctx.waitUntil.bind(ctx),
    next: () => env.ASSETS.fetch(request)
  });
}

const assetResponse = await env.ASSETS.fetch(request);
if (assetResponse.status !== 404) return assetResponse;

return env.ASSETS.fetch(new Request(new URL('/index.html', url.origin).toString(), request));
}
};
