import { defineRoute } from './_route.js';
import { API_ROUTES } from './index.js';
import { API_VERSION, SERVICE_NAME, DOMAIN } from './_config.js';

const BOOT_TIME = Date.now();

const route = defineRoute({
  name: 'status',
  description: 'Status operasional layanan, versi API, daftar endpoint, dan timestamp server.',
  category: 'Tools',
  rateLimit: { limit: 120, windowSec: 60 },
  handler: () => ({
    service: SERVICE_NAME,
    domain: DOMAIN,
    version: API_VERSION,
    runtime: 'Cloudflare Workers',
    total_endpoints: Object.keys(API_ROUTES).length,
    endpoints: Object.entries(API_ROUTES).map(([slug, mod]) => ({
      path: `/api/${slug}`,
      category: mod.meta?.category || null,
      rate_limit: mod.meta?.rateLimit || null
    })),
    // Catatan: uptime dihitung sejak isolate Worker ini dibuat, bukan uptime global.
    isolate_uptime_seconds: Math.round((Date.now() - BOOT_TIME) / 1000),
    timestamp: new Date().toISOString(),
    operational: true
  })
});

export const { meta, onRequestOptions, onRequestGet } = route;
