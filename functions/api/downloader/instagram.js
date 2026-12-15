import { errorResponse, getParams, optionsResponse } from '../_utils.js';
import {
  createDownloadResponse,
  isInstagramUrl,
  normalizeDownloads,
  resolveShortUrl,
  streamMedia,
  validateDownloaderParams
} from './_shared.js';

export const onRequestOptions = () => optionsResponse();

const EASYDOWN_ENDPOINT = 'https://api.easydown.org/api/v1/platforms/instagram/parse';
const REQUEST_TIMEOUT = 18000;

function validMediaUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return ['http:', 'https:'].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

function mediaItem(item, type, index) {
  const url = validMediaUrl(item?.url || item?.downloadUrl || item?.src);
  if (!url) return null;
  const mime = String(item?.mimeType || item?.mime_type || '').toLowerCase();
  const format = mime.includes('/') ? mime.split('/')[1].split(';')[0] :
    (type === 'image' ? 'jpg' : type === 'audio' ? 'mp3' : 'mp4');
  return {
    quality: item?.quality || `${type === 'image' ? 'Photo' : type === 'audio' ? 'Audio' : 'Video'} ${index + 1}`,
    type,
    format: format === 'jpeg' ? 'jpg' : format,
    url
  };
}

function normalizeEasyDown(payload) {
  const data = payload?.data;
  const media = data?.media || data;
  if (!media || typeof media !== 'object') return null;

  const downloads = [];
  for (const [key, type] of [['videos', 'video'], ['images', 'image'], ['audios', 'audio']]) {
    const items = Array.isArray(media[key]) ? media[key] : [];
    items.forEach((item, index) => {
      const normalized = mediaItem(item, type, index);
      if (normalized && !downloads.some((entry) => entry.url === normalized.url)) downloads.push(normalized);
    });
  }

  if (!downloads.length) return null;
  const types = new Set(downloads.map((item) => item.type));
  const mediaType = types.size > 1 ? 'mixed' :
    types.has('image') ? (downloads.length > 1 ? 'carousel' : 'image') : [...types][0];
  const user = data?.platformData?.user || {};
  const username = user.username || user.user_name || user.full_name || null;

  return {
    platform: 'instagram',
    media_type: mediaType,
    title: media.title || data?.platformData?.caption?.text || 'Instagram Media',
    author: username ? { name: user.full_name || username, username: `@${username.replace(/^@/, '')}` } : null,
    thumbnail: validMediaUrl(media.thumbnail || media.cover),
    duration: Number.isFinite(Number(media.duration)) ? Number(media.duration) : null,
    downloads,
    ...(data?.platformData?.code ? { shortcode: data.platformData.code } : {})
  };
}

async function fetchEasyDown(targetUrl, token) {
  let response;
  try {
    response = await fetch(EASYDOWN_ENDPOINT, {
      method: 'POST',
      redirect: 'follow',
      signal: AbortSignal.timeout(REQUEST_TIMEOUT),
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ url: targetUrl })
    });
  } catch (error) {
    return { result: null, status: 502, reason: error?.name === 'TimeoutError' ? 'easydown_timeout' : 'easydown_unreachable' };
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    return { result: null, status: 502, reason: `easydown_invalid_json_http_${response.status}` };
  }

  if (!response.ok) {
    const status = [400, 401, 403, 404, 422, 429].includes(response.status) ? response.status : 502;
    return { result: null, status, reason: payload?.message || payload?.msg || payload?.error || `easydown_http_${response.status}` };
  }

  const result = normalizeEasyDown(payload);
  if (!result) return { result: null, status: 502, reason: payload?.msg || 'easydown_no_downloadable_media' };
  return { result, status: 200, reason: null };
}

export const onRequestGet = async ({ request, env }) => {
  const params = await getParams(request);
  if (String(params.mode || '').toLowerCase() === 'stream') {
    return streamMedia(request, params);
  }

  const validated = validateDownloaderParams(params, ['auto', 'video', 'image']);
  if (validated.error) return validated.error;

  const { rawUrl, requestedType } = validated;
  const resolvedUrl = await resolveShortUrl(rawUrl);
  if (!isInstagramUrl(resolvedUrl)) {
    return errorResponse('Endpoint ini khusus URL Instagram. Gunakan /api/downloader/tiktok untuk TikTok.', 400, {
      expected_platform: 'instagram'
    });
  }

  const token = String(env?.EASYDOWN_API_TOKEN || '').trim();
  if (!token) {
    return errorResponse('EasyDown belum dikonfigurasi. Tambahkan EASYDOWN_API_TOKEN pada Cloudflare environment secrets.', 503, {
      platform: 'instagram',
      reason: 'easydown_token_missing'
    });
  }

  const attempt = await fetchEasyDown(resolvedUrl, token);
  const result = normalizeDownloads(attempt.result, requestedType);
  if (!result) {
    return errorResponse(
      'EasyDown belum mengembalikan media Instagram untuk URL ini.',
      attempt.status || 502,
      {
        platform: 'instagram',
        source: 'EasyDown',
        requested_type: requestedType,
        reason: attempt.reason || 'requested_type_not_available',
        source_url: rawUrl,
        resolved_url: resolvedUrl
      }
    );
  }

  return createDownloadResponse(
    request,
    result,
    'instagram',
    rawUrl,
    resolvedUrl,
    'Instagram Downloader (EasyDown)'
  );
};

export const onRequestPost = onRequestGet;
