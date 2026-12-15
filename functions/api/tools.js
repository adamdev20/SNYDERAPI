import { defineRoute } from './_route.js';
import { sha256Hex, md5Hex, utf8ToBase64 } from './_utils.js';

const route = defineRoute({
  name: 'tools',
  description: 'Utilitas developer: SHA-256, MD5, Base64, deteksi IP, dan UUID v4.',
  category: 'Tools',
  params: {
    action: { type: 'enum', options: ['sha256', 'md5', 'base64', 'ip', 'uuid'], default: 'uuid' },
    text: { type: 'string', default: 'SnyderAPI', maxLength: 1000 }
  },
  handler: async ({ params, request }) => {
    const { action, text } = params;
    let result;
    if (action === 'sha256') result = { algorithm: 'SHA-256', input: text, hash: await sha256Hex(text) };
    else if (action === 'md5') result = { algorithm: 'MD5', input: text, hash: md5Hex(text) };
    else if (action === 'base64') result = { action: 'base64', input: text, output: utf8ToBase64(text) };
    else if (action === 'ip') {
      result = {
        ip:
          request.headers.get('cf-connecting-ip') ||
          (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
          null,
        region: request.headers.get('cf-ipcountry') || null
      };
    } else result = { uuid: crypto.randomUUID(), version: 4 };

    return { tool: action, result };
  }
});

export const { meta, onRequestOptions, onRequestGet } = route;
