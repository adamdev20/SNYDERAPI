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
      Referer: 'https://otakudesu.show/',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    },
    redirect: 'follow'
  });

  let html = await res.text();

  html = html.replace(/https?:\/\/[^"'\s)]+/g, (u) => {
    if (!ok(u)) return u;
    return `/api/stream/anime/embed?url=${encodeURIComponent(u)}`;
  });

  return new Response(html, {
    status: res.status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    }
  });
};
