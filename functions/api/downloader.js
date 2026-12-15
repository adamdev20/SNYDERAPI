import { defineRoute } from './_route.js';
import { jsonResponse, ApiError } from './_utils.js';
import { cacheGet, cachePut } from './_cache.js';
import { SUPPORTED, detectPlatform, resolveUrl } from './_downloader/platforms.js';
import { providersFor } from './_downloader/providers/index.js';
import { runProviders } from './_downloader/core.js';

// Alur: validasi → deteksi platform → resolve short link → provider berurutan → hasil seragam.
// Logika per sumber ada di ./_downloader/providers/*.js
const route = defineRoute({
  name: 'downloader',
  description: `Unduh media dari ${SUPPORTED.join(', ')} (TikTok, Reels/Post Instagram, YouTube, Facebook). Hasil di-cache 5 menit.`,
  category: 'Downloader',
  methods: ['GET', 'POST'],
  rateLimit: { limit: 15, windowSec: 60 },
  params: {
    url: { type: 'url', required: true, helper: 'Link TikTok, Instagram, YouTube, atau Facebook.' },
    type: { type: 'enum', options: ['auto', 'video', 'audio'], default: 'auto' }
  },
  handler: async ({ params, env }) => {
    const platform = detectPlatform(params.url);
    if (!platform) {
      throw new ApiError('Platform tidak didukung.', 400, { supported: SUPPORTED });
    }

    const cacheKey = `dl:${params.type}:${params.url}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const url = await resolveUrl(params.url, platform);
    const { result, tried } = await runProviders(providersFor(platform), {
      url,
      platform,
      mediaType: params.type,
      env
    });

    if (!result) {
      throw new ApiError(
        'Media tidak dapat diambil saat ini. Pastikan tautan publik, lalu coba lagi beberapa saat.',
        502,
        { platform, resolved_url: url, tried }
      );
    }

    const res = jsonResponse({ status: true, source_url: params.url, resolved_url: url, ...result });
    await cachePut(cacheKey, res, 300);
    return res;
  }
});

export const { meta, onRequestOptions, onRequestGet, onRequestPost } = route;
