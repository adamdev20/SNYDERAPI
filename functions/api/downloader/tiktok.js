import { errorResponse, getParams, optionsResponse } from '../_utils.js';
import {
  createDownloadResponse,
  isTikTokUrl,
  normalizeDownloads,
  resolveShortUrl,
  streamMedia,
  validateDownloaderParams
} from './_shared.js';

export const onRequestOptions = () => optionsResponse();

const TIKWM_API = 'https://www.tikwm.com/api/';
const REQUEST_TIMEOUT = 12000;

function validMediaUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function normalizeTikWM(data, requestedType) {
  if (!data || typeof data !== 'object') return null;
  const downloads = [];
  const add = (value, quality, type, format) => {
    const url = validMediaUrl(value);
    if (!url || (requestedType !== 'auto' && requestedType !== type)) return;
    if (downloads.some((item) => item.url === url)) return;
    downloads.push({ quality, type, format, url });
  };

  // TikWM may return a slideshow, a normal video, and its original audio.
  if (Array.isArray(data.images)) {
    data.images.forEach((image, index) => {
      const url = typeof image === 'string' ? image : image?.url || image?.src;
      add(url, `Image ${index + 1}`, 'image', 'jpg');
    });
  }

  add(data.hdplay, 'HD Video', 'video', 'mp4');
  add(data.play, 'Video', 'video', 'mp4');
  add(data.wmplay, 'Watermarked Video', 'video', 'mp4');
  add(data.music || data.music_info?.play, 'Original Audio', 'audio', 'mp3');

  if (!downloads.length) return null;
  const author = data.author || {};
  return {
    platform: 'tiktok',
    media_type: downloads.some((item) => item.type === 'image')
      ? 'slideshow'
      : requestedType === 'audio' ? 'audio' : 'video',
    title: data.title || 'TikTok Media',
    author: {
      name: author.nickname || 'Unknown',
      username: author.unique_id ? `@${author.unique_id}` : null,
      avatar: validMediaUrl(author.avatar)
    },
    thumbnail: validMediaUrl(data.cover || data.origin_cover),
    duration: Number.isFinite(Number(data.duration)) ? Number(data.duration) : null,
    stats: {
      plays: data.play_count ?? null,
      likes: data.digg_count ?? null,
      comments: data.comment_count ?? null,
      shares: data.share_count ?? null
    },
    downloads
  };
}

async function fetchTikWM(targetUrl, requestedType) {
  const body = new URLSearchParams({
    url: targetUrl,
    count: '12',
    cursor: '0',
    web: '1',
    hd: '1'
  }).toString();

  let response;
  try {
    response = await fetch(TIKWM_API, {
      method: 'POST',
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        Accept: 'application/json, text/plain, */*',
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        Referer: 'https://www.tikwm.com/',
        Origin: 'https://www.tikwm.com'
      },
      body
    });
  } catch (error) {
    return { result: null, reason: error?.name === 'TimeoutError' ? 'tikwm_timeout' : 'tikwm_unreachable' };
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    return { result: null, reason: `tikwm_invalid_json_http_${response.status}` };
  }

  if (!response.ok || payload?.code !== 0 || !payload?.data) {
    return { result: null, reason: payload?.msg || `tikwm_http_${response.status}` };
  }

  return {
    result: normalizeTikWM(payload.data, requestedType),
    reason: null
  };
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
    return errorResponse('Endpoint ini khusus URL TikTok. Gunakan /api/downloader/instagram untuk Instagram.', 400, {
      expected_platform: 'tiktok'
    });
  }

  const urlsToTry = [...new Set([resolvedUrl, rawUrl])];
  let extracted = null;
  let reason = null;
  for (const target of urlsToTry) {
    const attempt = await fetchTikWM(target, requestedType);
    if (attempt.result) {
      extracted = attempt.result;
      break;
    }
    reason = attempt.reason;
  }

  const result = normalizeDownloads(extracted, requestedType);
  if (!result) {
    return errorResponse(
      'TikWM belum mengembalikan media untuk URL ini. Pastikan konten TikTok bersifat publik, lalu coba lagi.',
      502,
      {
        platform: 'tiktok',
        source: 'TikWM',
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
    'TikTok Downloader (TikWM)'
  );
};

export const onRequestPost = onRequestGet;
