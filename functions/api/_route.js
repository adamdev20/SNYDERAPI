import { jsonResponse, errorResponse, optionsResponse, ApiError, CORS_HEADERS } from './_utils.js';
import { checkRateLimit } from './_ratelimit.js';
import { API_VERSION } from './_config.js';

/**
 * Skema parameter:
 *   { type: 'string'|'number'|'url'|'enum', required, default, options,
 *     min, max, clamp, integer, maxLength, aliases, helper }
 */

const PRIVATE_HOST =
  /^(localhost|.*\.(local|internal|localdomain))$|^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;

export function isPublicHttpUrl(value) {
  try {
    const u = new URL(value);
    if (!['http:', 'https:'].includes(u.protocol)) return false;
    const host = u.hostname.toLowerCase();
    if (host.startsWith('[') || PRIVATE_HOST.test(host)) return false; // blok IPv6 literal & jaringan privat (SSRF)
    return true;
  } catch {
    return false;
  }
}

function readRaw(input, name, spec) {
  for (const key of [name, ...(spec.aliases || [])]) {
    const v = input[key];
    if (v !== undefined && v !== null && String(v).trim() !== '') return v;
  }
  return undefined;
}

export function validateParams(input, schema = {}) {
  const values = {};
  const details = [];

  for (const [name, spec] of Object.entries(schema)) {
    let raw = readRaw(input, name, spec);
    if (raw === undefined) {
      if (spec.required) {
        details.push({ param: name, message: 'wajib diisi' });
        continue;
      }
      values[name] = spec.default;
      continue;
    }

    const type = spec.type || 'string';
    if (type === 'number') {
      let n = Number(raw);
      if (!Number.isFinite(n)) {
        details.push({ param: name, message: 'harus berupa angka' });
        continue;
      }
      if (spec.integer !== false) n = Math.trunc(n);
      if (spec.clamp) {
        if (spec.min !== undefined) n = Math.max(spec.min, n);
        if (spec.max !== undefined) n = Math.min(spec.max, n);
      } else if ((spec.min !== undefined && n < spec.min) || (spec.max !== undefined && n > spec.max)) {
        details.push({ param: name, message: `harus antara ${spec.min ?? '-∞'} dan ${spec.max ?? '∞'}` });
        continue;
      }
      values[name] = n;
      continue;
    }

    const str = String(raw).trim();
    const maxLength = spec.maxLength ?? (type === 'url' ? 2048 : 500);
    if (str.length > maxLength) {
      details.push({ param: name, message: `maksimal ${maxLength} karakter` });
      continue;
    }
    if (type === 'enum') {
      const hit = (spec.options || []).find((o) => o.toLowerCase() === str.toLowerCase());
      if (!hit) {
        details.push({ param: name, message: `harus salah satu dari: ${(spec.options || []).join(', ')}` });
        continue;
      }
      values[name] = hit;
    } else if (type === 'url') {
      if (!isPublicHttpUrl(str)) {
        details.push({ param: name, message: 'harus URL http(s) publik yang valid' });
        continue;
      }
      values[name] = str;
    } else {
      values[name] = str;
    }
  }

  return { values, details };
}

function clientIp(request) {
  return (
    request.headers.get('cf-connecting-ip') ||
    (request.headers.get('x-forwarded-for') || '').split(',')[0].trim() ||
    'anon'
  );
}

function withHeaders(response, extra) {
  const res = new Response(response.body, response);
  for (const [k, v] of Object.entries(extra)) res.headers.set(k, String(v));
  return res;
}

async function readInput(request) {
  const url = new URL(request.url);
  const input = Object.fromEntries(url.searchParams.entries());
  if (request.method === 'POST' && (request.headers.get('content-type') || '').includes('application/json')) {
    try {
      const body = await request.json();
      if (body && typeof body === 'object' && !Array.isArray(body)) Object.assign(input, body);
    } catch {
      throw new ApiError('Body JSON tidak valid', 400);
    }
  }
  return input;
}

/**
 * Definisikan 1 endpoint lengkap: validasi, rate limit, error standar, metadata docs.
 *
 *   export default? tidak perlu — cukup:
 *   const route = defineRoute({ name, description, category, params, rateLimit, handler });
 *   export const { meta, onRequestOptions, onRequestGet, onRequestPost } = route;
 *
 * handler({ params, request, env, ctx, ip }) boleh mengembalikan:
 *   - object  → dibungkus { status:true, ...object }
 *   - Response → dikirim apa adanya
 *   - throw new ApiError(msg, status, extra)
 */
export function defineRoute({
  name,
  description = '',
  category = 'Tools',
  methods = ['GET'],
  params = {},
  rateLimit = { limit: 60, windowSec: 60 },
  handler
}) {
  const meta = { name, description, category, methods, params, rateLimit };

  const run = async (context) => {
    const { request, env = {} } = context;
    const rlOff = rateLimit === false || env.RATE_LIMIT === 'off';
    let rlHeaders = {};

    try {
      if (!rlOff) {
        const ip = clientIp(request);
        const rl = checkRateLimit(`${name}:${ip}`, rateLimit);
        rlHeaders = {
          'X-RateLimit-Limit': rl.limit,
          'X-RateLimit-Remaining': rl.remaining
        };
        if (!rl.allowed) {
          return withHeaders(
            errorResponse(`Terlalu banyak request. Coba lagi dalam ${rl.retryAfterSec} detik.`, 429, {
              retry_after: rl.retryAfterSec
            }),
            { ...rlHeaders, 'Retry-After': rl.retryAfterSec }
          );
        }
      }

      const input = await readInput(request);
      const { values, details } = validateParams(input, params);
      if (details.length) {
        return withHeaders(
          errorResponse(`Parameter tidak valid: ${details.map((d) => `${d.param} ${d.message}`).join('; ')}`, 400, {
            details
          }),
          rlHeaders
        );
      }

      const out = await handler({ ...context, params: values, input, ip: clientIp(request) });
      const res = out instanceof Response ? out : jsonResponse({ status: true, ...out });
      return withHeaders(res, { ...rlHeaders, 'X-API-Version': API_VERSION });
    } catch (err) {
      if (err instanceof ApiError) {
        return withHeaders(errorResponse(err.message, err.status, err.extra), rlHeaders);
      }
      console.error(`[${name}]`, err);
      return withHeaders(errorResponse('Terjadi kesalahan pada server', 500), rlHeaders);
    }
  };

  const route = { meta, onRequestOptions: () => optionsResponse() };
  if (methods.includes('GET')) route.onRequestGet = run;
  if (methods.includes('POST')) route.onRequestPost = run;
  return route;
}

export { CORS_HEADERS };
