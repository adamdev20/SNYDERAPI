import { defineRoute } from './_route.js';
import { CORS_HEADERS } from './_utils.js';

const THEMES = {
  crimson: { bg: '#09090c', accent: '#ef4444', text: '#f4f4f7' },
  obsidian: { bg: '#0b0b10', accent: '#a1a1aa', text: '#ffffff' },
  neon: { bg: '#05060f', accent: '#22d3ee', text: '#f0fdff' },
  minimal: { bg: '#fafafa', accent: '#18181b', text: '#18181b' }
};

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function renderSvg(text, t) {
  const size = text.length > 28 ? 56 : text.length > 14 ? 80 : 110;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="${t.bg}"/>
<rect x="60" y="60" width="8" height="510" rx="4" fill="${t.accent}"/>
<text x="110" y="335" font-family="Inter,Arial,sans-serif" font-size="${size}" font-weight="800" fill="${t.text}">${esc(text)}</text>
<text x="110" y="540" font-family="monospace" font-size="26" fill="${t.accent}">api.adamsnyder.my.id</text>
</svg>`;
}

const route = defineRoute({
  name: 'canvas',
  description: 'Banner 1200x630 dengan 4 tema. format=svg mengembalikan gambar SVG siap pakai.',
  category: 'Canvas',
  params: {
    text: { type: 'string', default: 'SnyderAPI', maxLength: 80 },
    theme: { type: 'enum', options: Object.keys(THEMES), default: 'crimson' },
    format: { type: 'enum', options: ['json', 'svg'], default: 'json' }
  },
  handler: ({ params }) => {
    const t = THEMES[params.theme];
    if (params.format === 'svg') {
      return new Response(renderSvg(params.text, t), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'image/svg+xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' }
      });
    }
    return { text: params.text, theme: params.theme, colors: t, width: 1200, height: 630 };
  }
});

export const { meta, onRequestOptions, onRequestGet } = route;
