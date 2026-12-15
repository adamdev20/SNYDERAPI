import { defineRoute } from './_route.js';

// Belum terhubung ke penyedia musik AI. Endpoint ini jujur mengembalikan mode demo
// (tanpa audio_url palsu). Sambungkan provider di dalam handler saat siap.
const route = defineRoute({
  name: 'music',
  description: 'Metadata komposisi musik AI (mode demo — belum menghasilkan audio).',
  category: 'AI',
  rateLimit: { limit: 20, windowSec: 60 },
  params: {
    title: { type: 'string', default: 'Neon Horizon', maxLength: 100, aliases: ['text'] },
    style: { type: 'string', default: 'Synthwave', maxLength: 50 }
  },
  handler: ({ params }) => ({
    mode: 'demo',
    task_id: `demo_${crypto.randomUUID().slice(0, 10)}`,
    title: params.title,
    style: params.style,
    audio_url: null,
    status_task: 'not_available',
    note: 'Generator audio belum dihubungkan ke provider.'
  })
});

export const { meta, onRequestOptions, onRequestGet } = route;
