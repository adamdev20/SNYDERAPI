import { errorResponse, optionsResponse } from '../../_utils.js';

const ALLOWED = ['desustream.net', 'otakudesu.show', 'otakudesu.blog', 'otakudesu.live'];
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36 Edg/136.0.0.0';

const ok = (u) => {
  try {
    const h = new URL(u).hostname;
    return ALLOWED.some((a) => h === a || h.endsWith('.' + a));
  } catch {
    return false;
  }
};

export const onRequestOptions = () => optionsResponse();

export const onRequestGet = async ({ request }) => {
  const target = new URL(request.url).searchParams.get('url');
  if (!target) return errorResponse('Parameter url wajib diisi', 400);
  if (!ok(target)) return errorResponse('Host tidak diizinkan', 403);

  const res = await fetch(target, {
    headers: {
      'User-Agent': UA,
      Referer: 'https://desustream.net/',
      Accept: '*/*',
      ...(request.headers.get('range') ? { Range: request.headers.get('range') } : {})
    },
    redirect: 'follow'
  });

  const ct = res.headers.get('content-type') || '';

  if (target.includes('.m3u8') || ct.includes('mpegurl')) {
    let text = await res.text();
    const base = new URL(res.url || target);
    text = text.replace(/^(?!#)(.+)$/gm, (line) => {
      const t = line.trim();
      if (!t) return line;
      try {
        const abs = new URL(t, base).toString();
        return ok(abs) ? `/api/stream/anime/proxy?url=${encodeURIComponent(abs)}` : line;
      } catch {
        return line;
      }
    });
    return new Response(text, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.apple.mpegurl',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'no-store'
      }
    });
  }

  const headers = new Headers();
  headers.set('Content-Type', ct || 'application/octet-stream');
  headers.set('Access-Control-Allow-Origin', '*');
  if (res.headers.get('content-range')) headers.set('Content-Range', res.headers.get('content-range'));
  if (res.headers.get('content-length')) headers.set('Content-Length', res.headers.get('content-length'));

  return new Response(res.body, { status: res.status, headers });
};
