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

export const onRequestOptions = () => optionsResponse();

export const onRequestGet = async ({ request }) => {
  const target = new URL(request.url).searchParams.get('url');
  if (!target) return errorResponse('Parameter url wajib diisi', 400);
  if (!isSafeUrl(target)) return errorResponse('URL tidak valid / diblokir', 403);

  const upstream = await fetch(target, {
    headers: {
      'User-Agent': UA,
      Referer: 'https://otakudesu.show/',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
    },
    redirect: 'follow'
  });

  const ct = upstream.headers.get('content-type') || '';
  const finalUrl = upstream.url || target;

  // Kalau ternyata bukan HTML (misal redirect langsung ke video/m3u8/json), teruskan apa adanya
  if (!ct.includes('text/html')) {
    const headers = new Headers();
    headers.set('Content-Type', ct || 'application/octet-stream');
    headers.set('Access-Control-Allow-Origin', '*');
    if (upstream.headers.get('content-range')) headers.set('Content-Range', upstream.headers.get('content-range'));
    if (upstream.headers.get('content-length')) headers.set('Content-Length', upstream.headers.get('content-length'));
    return new Response(upstream.body, { status: upstream.status, headers });
  }

  let html = await upstream.text();
  const proxyBase = '/api/stream/anime/proxy';
  const refEnc = encodeURIComponent(finalUrl);

  // Shim untuk override fetch, XHR, setAttribute, dan src media/script di dalam iframe
  const shim = `<script>
(function(){
  var UP = ${JSON.stringify(finalUrl)};
  var PB = ${JSON.stringify(proxyBase)};
  var REF = ${JSON.stringify(refEnc)};
  function toProxy(u){
    try {
      if (!u || typeof u !== 'string') return u;
      if (/^(data:|blob:|javascript:|about:)/i.test(u)) return u;
      if (u.indexOf(PB) === 0) return u;
      var abs = new URL(u, UP).href;
      if (abs.indexOf(location.origin + PB) === 0) return u;
      return PB + '?url=' + encodeURIComponent(abs) + '&ref=' + REF;
    } catch(e){ return u; }
  }
  var _fetch = window.fetch;
  if (_fetch) {
    window.fetch = function(input, init){
      try {
        if (typeof input === 'string') input = toProxy(input);
        else if (input && input.url) input = new Request(toProxy(input.url), input);
      } catch(e){}
      return _fetch.call(this, input, init);
    };
  }
  var _open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url){
    var args = Array.prototype.slice.call(arguments);
    args[1] = toProxy(url);
    return _open.apply(this, args);
  };
  var _setAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function(name, value){
    if (/^(src|poster|data-src)$/i.test(name)) value = toProxy(value);
    return _setAttr.call(this, name, value);
  };
  ['HTMLMediaElement','HTMLSourceElement','HTMLImageElement','HTMLScriptElement'].forEach(function(klass){
    var proto = window[klass] && window[klass].prototype;
    if (!proto) return;
    var desc = Object.getOwnPropertyDescriptor(proto, 'src');
    if (desc && desc.set && desc.get) {
      Object.defineProperty(proto, 'src', {
        get: desc.get,
        set: function(v){ return desc.set.call(this, toProxy(v)); },
        configurable: true
      });
    }
  });
})();
</script>`;

  // Inject <base> dan shim di awal <head>
  const inject = `<base href="${finalUrl}">${shim}`;
  if (/<head[^>]*>/i.test(html)) {
    html = html.replace(/<head([^>]*)>/i, `<head$1>${inject}`);
  } else {
    html = inject + html;
  }

  // Rewrite atribut src/href/poster/data-src/action ke /proxy
  html = html.replace(/\b(src|href|poster|data-src|action)=["']([^"']+)["']/gi, (m, attr, val) => {
    if (/^(data:|blob:|javascript:|#|mailto:|tel:)/i.test(val)) return m;
    try {
      const abs = new URL(val, finalUrl).href;
      if (abs.startsWith(new URL(request.url).origin + proxyBase)) return m;
      return `${attr}="${proxyBase}?url=${encodeURIComponent(abs)}&ref=${refEnc}"`;
    } catch {
      return m;
    }
  });

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store'
    }
  });
};
