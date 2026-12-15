import { defineRoute } from './_route.js';
import { jsonResponse } from './_utils.js';
import { API_ROUTES } from './index.js';
import { buildOpenApi } from './_openapi.js';

const route = defineRoute({
  name: 'docs',
  description: 'Spesifikasi OpenAPI 3.0 (JSON) yang dibangun otomatis dari semua endpoint.',
  category: 'Tools',
  rateLimit: { limit: 60, windowSec: 60 },
  handler: () => jsonResponse(buildOpenApi(API_ROUTES))
});

export const { meta, onRequestOptions, onRequestGet } = route;
