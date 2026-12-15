import { errorResponse, getParams, optionsResponse } from '../_utils.js';
import {
  createDownloadResponse,
  decodeHtml,
  fetchText,
  hostIs,
  isAllowedMediaHost,
  isTikTokUrl,
  normalizeDownloads,
  parseHttpUrl,
  resolveShortUrl,
  streamMedia,
  validateDownloaderParams
} from './_shared.js';

export const onRequestOptions = () => optionsResponse();

const SSSTIK_HOME_CANDIDATES = ['https://ssstik.io/', 'https://ssstik.io/id'];
const SSSTIK_SUBMIT = 'https://ssstik.io/abc?url=dl';

function decodeBase64Url(value) {
  try {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

function unwrapSsstikUrl(rawHref) {
  let href = decodeHtml(rawHref).trim();
  if (!href || href.startsWith('#') || /^javascript:/i.test(href)) return null;

  try {
    const parsed = new URL(href, 'https://ssstik.io');
    for (const key of ['url', 'download', 'redirect', 'target']) {
      const nested = parsed.searchParams.get(key);
      if (nested && /^https?:\/\//i.test(nested)) {
        href = nested;
        break;
      }
    }
  } catch {
    return null;
  }

  let parsed = parseHttpUrl(href);
  if (!parsed || parsed.protocol !== 'https:') return null;

  // SSSTik has historically wrapped direct media URLs in a Base64 path on ssscdn.io.
  if (hostIs(parsed.hostname, 'ssscdn.io')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    for (let start = segments.length - 1; start >= 0; start -= 1) {
      const decoded = decodeBase64Url(segments.slice(start).join('/'));
      if (/^https:\/\//i.test(decoded || '')) {
        const decodedUrl = parseHttpUrl(decoded);
        if (decodedUrl?.protocol === 'https:') {
          parsed = decodedUrl;
          break;
        }
      }
    }
  }

  const host = parsed.hostname.toLowerCase();
  const trustedHost = isAllowedMediaHost(host);
  const ssstikDownloadPath = hostIs(host, 'ssstik.io') && /\/(?:dl|download|file)(?:\/|$)/i.test(parsed.pathname);
  if (!trustedHost && !ssstikDownloadPath) return null;

  return parsed.toString();
}

function stripMarkup(value) {
  return decodeHtml(String(value || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function getSsstikTitle(html) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match ? stripMarkup(match[1]).replace(/\s*[|–-]\s*SSSTik.*$/i, '') : 'TikTok Media';
}

function parseSsstikResults(html) {
  const anchors = [...html.matchAll(/<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a>/gi)];
  const downloads = [];
  const seen = new Set();

  for (const match of anchors) {
    const [, before = '', , rawHref = '', after = '', inner = ''] = match;
    const targetUrl = unwrapSsstikUrl(rawHref);
    if (!targetUrl || seen.has(targetUrl)) continue;

    const label = stripMarkup(`${before} ${inner} ${after}`).slice(0, 100);
    const parsed = parseHttpUrl(targetUrl);
    if (!parsed) continue;

    const path = parsed.pathname.toLowerCase();
    const extension = path.match(/\.([a-z0-9]{2,5})$/i)?.[1] || '';
    const labelLower = label.toLowerCase();
    const isAudio = /\b(audio|mp3|music)\b/.test(labelLower) || ['mp3', 'm4a', 'aac', 'ogg'].includes(extension);
    const isImage = /\b(photo|image|slide|gif)\b/.test(labelLower) || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(extension);
    const type = isAudio ? 'audio' : isImage ? 'image' : 'video';
    const format = extension || (type === 'audio' ? 'mp3' : type === 'image' ? 'jpg' : 'mp4');

    downloads.push({
      quality: label || (type === 'audio' ? 'Original Audio' : type === 'image' ? `Image ${downloads.length + 1}` : 'Video Download'),
      format,
      type,
      url: targetUrl
    });
    seen.add(targetUrl);
  }

  if (!downloads.length) return null;

  return {
    platform: 'tiktok',
    media_type: downloads.some((item) => item.type === 'image') ? 'slideshow' : 'video',
    title: getSsstikTitle(html),
    author: null,
    thumbnail: null,
    duration: null,
    downloads
  };
}

function extractSsstikToken(html) {
  const patterns = [
    /\btt\s*:\s*["'`]([\w-]+)["'`]/i,
    /["']tt["']\s*:\s*["'`]([\w-]+)["'`]/i,
    /\btt\s*=\s*["'`]([\w-]+)["'`]/i,
    /name=["']tt["'][^>]*value=["']([^"']+)["']/i,
    /value=["']([^"']+)["'][^>]*name=["']tt["']/i,
    /data-tt=["']([^"']+)["']/i
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match?.[1]) return decodeHtml(match[1]);
  }
  return null;
}

function cookieHeaderFrom(response) {
  const raw = response.headers.get('set-cookie') || '';
  return raw
    .split(/,(?=[^;,\s]+=)/)
    .map((part) => part.split(';', 1)[0].trim())
    .filter(Boolean)
    .join('; ');
}

async function fetchFromSsstik(targetUrl) {
  let home = null;
  let homeUrl = null;
  let token = null;
  let lastHomeReason = 'ssstik_form_token_missing';

  // The site serves slightly different markup on its root and localized page.
  // Try both pages, but never attempt to bypass a challenge or CAPTCHA.
  for (const candidate of SSSTIK_HOME_CANDIDATES) {
    try {
      const fetched = await fetchText(
        candidate,
        {
          method: 'GET',
          headers: {
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
            'Cache-Control': 'no-cache',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Upgrade-Insecure-Requests': '1'
          }
        },
        9000
      );

      if (!fetched.response.ok) {
        lastHomeReason = `ssstik_home_http_${fetched.response.status}`;
        continue;
      }

      const pageToken = extractSsstikToken(fetched.text);
      if (pageToken) {
        home = fetched;
        homeUrl = candidate;
        token = pageToken;
        break;
      }

      lastHomeReason = /captcha|turnstile|verify you are human|access denied|cloudflare/i.test(fetched.text)
        ? 'ssstik_challenge'
        : 'ssstik_form_token_missing';
    } catch (error) {
      lastHomeReason = error?.name === 'TimeoutError' ? 'ssstik_timeout' : 'ssstik_unreachable';
    }
  }

  if (!home || !homeUrl || !token) return { result: null, reason: lastHomeReason };

  const headers = {
    Accept: 'text/html, */*; q=0.01',
    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
    'HX-Current-URL': homeUrl,
    'HX-Request': 'true',
    'HX-Target': 'target',
    'HX-Trigger': '_gcaptcha_pt',
    Origin: 'https://ssstik.io',
    Referer: homeUrl,
    'X-Requested-With': 'XMLHttpRequest',
    'Cache-Control': 'no-cache'
  };
  const cookie = cookieHeaderFrom(home.response);
  if (cookie) headers.Cookie = cookie;

  let submitted;
  try {
    submitted = await fetchText(
      SSSTIK_SUBMIT,
      {
        method: 'POST',
        headers,
        body: new URLSearchParams({ id: targetUrl, locale: 'id', tt: token }).toString()
      },
      14000
    );
  } catch (error) {
    return { result: null, reason: error?.name === 'TimeoutError' ? 'ssstik_submit_timeout' : 'ssstik_submit_failed' };
  }

  if (!submitted.response.ok) {
    return { result: null, reason: `ssstik_submit_http_${submitted.response.status}` };
  }

  const result = parseSsstikResults(submitted.text);
  if (!result) {
    const blocked = /captcha|turnstile|verify you are human|access denied/i.test(submitted.text);
    return { result: null, reason: blocked ? 'ssstik_challenge' : 'ssstik_no_download_links' };
  }

  return { result, reason: null };
}

export const onRequestGet = async ({ request }) => {
  const params = await getParams(request);
  if (String(params.mode || '').toLowerCase() === 'stream') {
    return streamMedia(request, params);
  }

  const validated = validateDownloaderParams(params, ['auto', 'video', 'audio']);
  if (validated.error) return validated.error;

  const { rawUrl, requestedType } = validated;
  const resolvedUrl = await resolveShortUrl(rawUrl);
  if (!isTikTokUrl(resolvedUrl)) {
    return errorResponse('Endpoint ini khusus URL TikTok. Gunakan /api/downloader/instagram untuk Instagram Reels.', 400, {
      expected_platform: 'tiktok'
    });
  }

  const { result: extracted, reason } = await fetchFromSsstik(resolvedUrl);
  const result = normalizeDownloads(extracted, requestedType);
  if (!result) {
    return errorResponse(
      'SSSTik belum mengembalikan tautan unduhan untuk URL ini. Pastikan konten publik, lalu coba lagi.',
      502,
      {
        platform: 'tiktok',
        source: 'SSSTik website',
        requested_type: requestedType,
        reason: reason || 'requested_type_not_available',
        source_url: rawUrl
      }
    );
  }

  return createDownloadResponse(
    request,
    result,
    'tiktok',
    rawUrl,
    resolvedUrl,
    'TikTok Downloader (SSSTik Web)'
  );
};

export const onRequestPost = onRequestGet;
