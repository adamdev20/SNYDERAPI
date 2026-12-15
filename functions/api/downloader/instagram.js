import { errorResponse, getParams, optionsResponse } from '../_utils.js';
import {
  createDownloadResponse,
  decodeHtml,
  fetchText,
  isInstagramUrl,
  normalizeDownloads,
  resolveShortUrl,
  streamMedia,
  validateDownloaderParams
} from './_shared.js';

export const onRequestOptions = () => optionsResponse();

function extractShortcode(url) {
  const match = String(url).match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
  return match?.[1] || null;
}

function getMetaContent(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const name = tag.match(/(?:property|name)=["']([^"']+)["']/i)?.[1];
    if (name?.toLowerCase() !== key.toLowerCase()) continue;
    const content = tag.match(/content=["']([^"']*)["']/i)?.[1];
    if (content) return decodeHtml(content);
  }
  return null;
}

function collectMatches(html, pattern) {
  return [...html.matchAll(pattern)]
    .map((match) => decodeHtml(match[1]))
    .filter((value) => /^https:\/\//i.test(value));
}

function parseInstagramHtml(html, shortcode) {
  const videoUrls = [
    ...collectMatches(html, /"video_url"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g),
    getMetaContent(html, 'og:video'),
    getMetaContent(html, 'og:video:secure_url'),
    getMetaContent(html, 'twitter:player:stream')
  ].filter((value) => value && /^https:\/\//i.test(value));

  const uniqueVideos = [...new Set(videoUrls)];
  const embeddedImages = collectMatches(
    html,
    /"display_url"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g
  );
  const fallbackImages = [getMetaContent(html, 'og:image'), getMetaContent(html, 'twitter:image')]
    .filter((value) => value && /^https:\/\//i.test(value));
  // og:image is usually only the Reel thumbnail. Do not expose it as a
  // separate download when an actual video URL was found.
  const imageUrls = uniqueVideos.length ? [] : [...embeddedImages, ...fallbackImages];
  const uniqueImages = [...new Set(imageUrls)];
  const downloads = [];

  uniqueVideos.forEach((url, index) => {
    downloads.push({
      quality: uniqueVideos.length > 1 ? `Video ${index + 1} (HD)` : 'HD Video',
      format: 'mp4',
      type: 'video',
      url
    });
  });

  uniqueImages.forEach((url, index) => {
    downloads.push({
      quality: uniqueImages.length > 1 ? `Photo ${index + 1}` : 'HD Photo',
      format: 'jpg',
      type: 'image',
      url
    });
  });

  if (!downloads.length) return null;

  const title = getMetaContent(html, 'og:title') || getMetaContent(html, 'twitter:title') || `Instagram ${shortcode}`;
  const description = getMetaContent(html, 'og:description') || '';
  const username = description.match(/@([A-Za-z0-9._]+)/)?.[1] || null;

  return {
    platform: 'instagram',
    media_type: uniqueVideos.length ? (uniqueVideos.length > 1 ? 'carousel' : 'video') : (uniqueImages.length > 1 ? 'carousel' : 'image'),
    title,
    author: username ? { username: `@${username}` } : null,
    thumbnail: uniqueImages[0] || null,
    duration: null,
    downloads
  };
}

async function fetchInstagramPublicMedia(canonicalUrl, shortcode) {
  const embedUrls = [
    `https://www.instagram.com/p/${shortcode}/embed/captioned/`,
    `https://www.instagram.com/reel/${shortcode}/embed/captioned/`
  ];
  const candidates = [...new Set(embedUrls)];
  let lastReason = 'instagram_embed_empty';
  let lastStatus = null;
  let retryAfterSeconds = null;

  for (const targetUrl of candidates) {
    try {
      const { response, text } = await fetchText(
        targetUrl,
        {
          method: 'GET',
          headers: {
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            Referer: 'https://www.instagram.com/'
          }
        },
        8500
      );

      if (!response.ok) {
        lastStatus = response.status;
        const retryAfter = Number(response.headers.get('retry-after') || 0);
        retryAfterSeconds = retryAfter > 0 ? retryAfter : null;
        lastReason = `instagram_embed_http_${response.status}`;
        // Respect Instagram's rate limit instead of sending more requests.
        if (response.status === 429) return { result: null, reason: lastReason, status: 429, retryAfterSeconds };
        continue;
      }

      const result = parseInstagramHtml(text, shortcode);
      if (result) return { result, reason: null };
      lastReason = 'instagram_embed_no_media';
    } catch (error) {
      lastReason = error?.name === 'TimeoutError' ? 'instagram_embed_timeout' : 'instagram_embed_network';
    }
  }

  // Last public-page attempt: some posts expose og:video even when the embed response is sparse.
  try {
    const { response, text } = await fetchText(
      canonicalUrl,
      {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Referer: 'https://www.instagram.com/'
        }
      },
      8500
    );

    if (response.ok) {
      const result = parseInstagramHtml(text, shortcode);
      if (result) return { result, reason: null };
      lastReason = 'instagram_public_page_no_media';
    } else {
      lastStatus = response.status;
      const retryAfter = Number(response.headers.get('retry-after') || 0);
      retryAfterSeconds = retryAfter > 0 ? retryAfter : null;
      lastReason = `instagram_public_page_http_${response.status}`;
      if (response.status === 429) return { result: null, reason: lastReason, status: 429, retryAfterSeconds };
    }
  } catch (error) {
    lastReason = error?.name === 'TimeoutError' ? 'instagram_public_page_timeout' : 'instagram_public_page_network';
  }

  return { result: null, reason: lastReason, status: lastStatus, retryAfterSeconds };
}

export const onRequestGet = async ({ request }) => {
  const params = await getParams(request);
  if (String(params.mode || '').toLowerCase() === 'stream') {
    return streamMedia(request, params);
  }

  const validated = validateDownloaderParams(params, ['auto', 'video', 'image']);
  if (validated.error) return validated.error;

  const { rawUrl, requestedType } = validated;
  const resolvedUrl = await resolveShortUrl(rawUrl);
  if (!isInstagramUrl(resolvedUrl)) {
    return errorResponse('Endpoint ini khusus URL Instagram Reels/Post. Gunakan /api/downloader/tiktok untuk TikTok.', 400, {
      expected_platform: 'instagram'
    });
  }

  const shortcode = extractShortcode(resolvedUrl);
  if (!shortcode) {
    return errorResponse('URL Instagram harus berupa Reel, Reels, Post, atau IGTV publik.', 400, {
      expected_path: ['/reel/{shortcode}', '/reels/{shortcode}', '/p/{shortcode}', '/tv/{shortcode}']
    });
  }

  const { result: extracted, reason, status: upstreamStatus, retryAfterSeconds } = await fetchInstagramPublicMedia(resolvedUrl, shortcode);
  const result = normalizeDownloads(extracted, requestedType);
  if (!result) {
    return errorResponse(
      upstreamStatus === 429
        ? 'Instagram sedang membatasi request dari server SnyderAPI. Tunggu sebelum mencoba lagi; request tambahan dihentikan agar tidak memperparah pembatasan.'
        : 'Instagram tidak memberikan media publik yang bisa dibaca. Pastikan Reel/Post tidak privat, tidak dihapus, dan dapat dibuka tanpa login.',
      upstreamStatus === 429 ? 429 : 502,
      {
        platform: 'instagram',
        source: 'Instagram public embed/page',
        requested_type: requestedType,
        reason: reason || 'requested_type_not_available',
        ...(retryAfterSeconds ? { retry_after_seconds: retryAfterSeconds } : {}),
        source_url: rawUrl
      }
    );
  }

  return createDownloadResponse(
    request,
    result,
    'instagram',
    rawUrl,
    resolvedUrl,
    'Instagram Downloader (Public Embed)'
  );
};

export const onRequestPost = onRequestGet;
