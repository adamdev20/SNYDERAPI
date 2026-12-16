import { errorResponse, optionsResponse } from '../../_utils.js';

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36 Edg/136.0.0.0';

function isSafeUrl(u) {
  try {
    const x = new URL(u);
    if (!/^https?:$/i.test(x.protocol)) return false;
    const h = x.hostname.toLowerCase();
    if (
      h === 'localhost' ||
      h === '127.0.0.1' ||
      h === '0.0.0.0' ||
      h.endsWith('.local') ||
      /^10\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^169\.254\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(h)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function proxyPath(absUrl, ref) {
  return `/api/stream/anime/proxy?url=${encodeURIComponent(absUrl)}&ref=${encodeURIComponent(ref || absUrl)}`;
}

export const onRequestOptions = () => optionsResponse();

export const onRequestGet = async ({ request }) => {
  const reqUrl = new URL(request.url);
  const target = reqUrl.searchParams.get('url');
  const ref = reqUrl.searchParams.get('ref') || target;

  if (!target) return errorResponse('Parameter url wajib diisi', 400);
  if (!isSafeUrl(target)) return errorResponse('URL tidak valid / diblokir', 403);

  const refOrigin = (() => {
    try { return new URL(ref).origin; } catch { return 'https://otakudesu.show'; }
  })();

  const upstream = await fetch(target, {
    headers: {
      'User-Agent': UA,
      Referer: isSafeUrl(ref) ? ref : 'https://otakudesu.show/',
      Origin: refOrigin,
      Accept: request.headers.get('accept') || '*/*',
      ...(request.headers.get('range') ? { Range: request.headers.get('range') } : {})
    },
    redirect: 'follow'
  });

  const ct = upstream.headers.get('content-type') || '';
  const finalUrl = upstream.url || target;

  // Kalau request balik HTML, alihkan ke embed.js supaya ikut di-rewrite & disuntik shim
  if (ct.includes('text/html')) {
    return Response.redirect(
      new URL(`/api/stream/anime/embed?url=${encodeURIComponent(finalUrl)}`, reqUrl.origin).toString(),
      302
    );
  }

  // Tangani M3U8 (playlist HLS)
  const isM3u8 =
    /\.m3u8(\?|$)/i.test(target) ||
    /\.m3u8(\?|$)/i.test(finalUrl) ||
    /mpegurl/i.test(ct);

  if (isM3u8) {
    let text = await upstream.text();
    const base = new URL(finalUrl);

    text = text.split(/\r?\n/).map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      // Rewrite URI di dalam tag #EXT-X-KEY / #EXT-X-MAP / #EXT-X-MEDIA
      if (trimmed.startsWith('#')) {
        return line.replace(/URI="([^"]+)"/g, (m, uri) => {
          try {
            const abs = new URL(uri, base).href;
            return `URI="${proxyPath(abs, finalUrl)}"`;
          } catch {
            return m;
          }
        });
      }

      // Rewrite URL segmen .ts / .m4s / .mp4
      try {
        const abs = new URL(trimmed, base).href;
        return proxyPath(abs, finalUrl);
      } catch {
        return line;
      }
    }).join('\n');

    return new Response(text, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.apple.mpegurl',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store'
      }
    });
  }

  // Teruskan binary / JS / CSS / JSON / video / segment
  const headers = new Headers();
  headers.set('Content-Type', ct || 'application/octet-stream');
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Expose-Headers', 'Content-Range, Content-Length, Accept-Ranges');

  for (const h of ['content-length', 'content-range', 'accept-ranges', 'cache-control', 'etag', 'last-modified']) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  if (!headers.has('accept-ranges') && upstream.status === 206) {
    headers.set('Accept-Ranges', 'bytes');
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers
  });
};
