import { defineRoute } from './_route.js';

const MODEL = '@cf/meta/llama-3.1-8b-instruct';
const SYSTEM = 'Kamu SnyderAI, asisten ringkas dan ramah. Jawab dalam bahasa yang sama dengan pengguna.';

// Fallback sederhana bila binding Workers AI belum diaktifkan (mis. dev lokal).
function demoReply(text) {
  const t = text.toLowerCase();
  if (/\b(halo|hello|hi)\b/.test(t)) return 'Halo! Saya SnyderAI. Ada yang bisa dibantu?';
  if (t.includes('gratis') || t.includes('pricing')) return 'SnyderAPI gratis, tanpa API key.';
  return `SnyderAI (mode demo) menerima: ${text}`;
}

const route = defineRoute({
  name: 'chat',
  description: 'Chat AI via Cloudflare Workers AI. Otomatis mode demo jika binding AI tidak tersedia.',
  category: 'AI',
  methods: ['GET', 'POST'],
  rateLimit: { limit: 20, windowSec: 60 },
  params: {
    text: { type: 'string', default: 'Hello', maxLength: 500, aliases: ['prompt'] }
  },
  handler: async ({ params, env }) => {
    const started = Date.now();
    let result;
    let mode = 'demo';
    let model = 'snyder-demo';

    if (env?.AI) {
      try {
        const out = await env.AI.run(MODEL, {
          messages: [
            { role: 'system', content: SYSTEM },
            { role: 'user', content: params.text }
          ],
          max_tokens: 256
        });
        result = (out?.response || '').trim();
        if (result) {
          mode = 'ai';
          model = MODEL;
        }
      } catch (err) {
        console.error('[chat] workers-ai gagal, pakai fallback:', err?.message);
      }
    }
    if (!result) result = demoReply(params.text);

    return { mode, model, prompt: params.text, result, latency_ms: Date.now() - started };
  }
});

export const { meta, onRequestOptions, onRequestGet, onRequestPost } = route;
