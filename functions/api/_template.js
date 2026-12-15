import { defineRoute } from './_route.js';
import { ApiError } from './_utils.js';

// 1. Salin file ini jadi functions/api/nama-fitur.js
// 2. Daftarkan di functions/api/index.js
// 3. (opsional) tambahkan ke src/data/endpoints.js agar muncul di playground
const route = defineRoute({
  name: 'contoh',
  description: 'Deskripsi singkat — otomatis muncul di /api/docs.',
  category: 'Tools',
  methods: ['GET'],                       // tambah 'POST' bila perlu
  rateLimit: { limit: 60, windowSec: 60 },
  params: {
    query: { type: 'string', required: true, maxLength: 200 }
    // type: 'string' | 'number' | 'url' | 'enum'  (lihat _route.js)
  },
  // Kembalikan object → dibungkus { status:true, ... }. Lempar ApiError untuk error.
  handler: async ({ params, env }) => {
    if (params.query === 'error') throw new ApiError('Contoh error', 400);
    return { query: params.query, result: `Hasil contoh untuk: ${params.query}` };
  }
});

export const { meta, onRequestOptions, onRequestGet } = route;
