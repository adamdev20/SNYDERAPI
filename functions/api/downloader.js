import { jsonResponse, errorResponse, optionsResponse, getParams } from './_utils.js';

export const onRequestOptions = () => optionsResponse();

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

const REQUEST_TIMEOUT = 10000;
const SIPUTZX = 'https://api.siputzx.my.id';
const VREDEN = 'https://api.vreden.my.id';

async function smartFetch(targetUrl, options = {}, timeoutMs = REQUEST_TIMEOUT) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(targetUrl, {
      redirect: 'follow',
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': CHROME_UA,
        'Accept-Language': 'en-US,en;q=0.9,id;q=0.8',
        ...(options.headers || {})
      }
    });
  } finally {
    clearTimeout(timer);
  }
}

async function smartFetchJson(targetUrl, options = {}, timeoutMs = REQUEST_TIMEOUT) {
  try {
    const res = await smartFetch(
      targetUrl,
      {
        ...options,
        headers: {
          Accept: 'application/json, text/plain, */*',
          ...(options.headers || {})
        }
      },
      timeoutMs
    );

    const rawText = await res.text();
    let data = null;

    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }

    return { ok: res.ok, status: res.status, data, rawText };
  } catch {
    return { ok: false, status: 0, data: null, rawText: '' };
  }
}

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return (url.protocol === 'http:' || url.protocol === 'https:') &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password;
  } catch {
    return false;
  }
}

function hostMatches(host, domain) {
  return host === domain || host.endsWith(`.${domain}`);
}

function detectPlatform(rawUrl) {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, '');

    if (hostMatches(host, 'tiktok.com')) return 'tiktok';
    if (hostMatches(host, 'instagram.com') || hostMatches(host, 'instagr.am')) return 'instagram';
    if (hostMatches(host, 'youtube.com') || hostMatches(host, 'youtu.be')) return 'youtube';
    if (hostMatches(host, 'facebook.com') || hostMatches(host, 'fb.watch') || hostMatches(host, 'fb.com')) return 'facebook';
    if (hostMatches(host, 'twitter.com') || hostMatches(host, 'x.com') || hostMatches(host, 't.co')) return 'twitter';
    if (hostMatches(host, 'threads.net')) return 'threads';
    if (hostMatches(host, 'pinterest.com') || hostMatches(host, 'pinterest.co.uk') || hostMatches(host, 'pin.it')) return 'pinterest';
    if (hostMatches(host, 'soundcloud.com')) return 'soundcloud';
    if (hostMatches(host, 'reddit.com') || hostMatches(host, 'redd.it')) return 'reddit';
    if (hostMatches(host, 'bilibili.com') || hostMatches(host, 'b23.tv')) return 'bilibili';
    return 'universal';
  } catch {
    return 'universal';
  }
}

function cleanCanonicalUrl(rawUrl) {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.toLowerCase();

    if (
      hostMatches(host, 'tiktok.com') &&
      (url.pathname.includes('/video/') || url.pathname.includes('/photo/'))
    ) {
      return `${url.origin}${url.pathname}`;
    }

    if (
      hostMatches(host, 'instagram.com') &&
      /\/(reel|reels|p|tv)\//i.test(url.pathname)
    ) {
      return `${url.origin}${url.pathname}`;
    }

    return url.toString();
  } catch {
    return rawUrl;
  }
}

async function resolveShortUrl(rawUrl) {
  const host = (() => {
    try {
      return new URL(rawUrl).hostname.toLowerCase();
    } catch {
      return '';
    }
  })();

  const shortHosts = [
    'vt.tiktok.com', 'vm.tiktok.com', 't.co', 'pin.it',
    'instagr.am', 'fb.watch', 'b23.tv'
  ];

  if (!shortHosts.some((domain) => hostMatches(host, domain))) {
    return cleanCanonicalUrl(rawUrl);
  }

  try {
    const res = await smartFetch(rawUrl, { method: 'GET' }, 7000);
    if (res.url && res.url !== rawUrl) return cleanCanonicalUrl(res.url);

    const html = await res.text();
    const match =
      html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);

    if (match?.[1] && isValidHttpUrl(match[1])) return cleanCanonicalUrl(match[1]);
  } catch {
    // Keep the original short URL when redirect resolution fails.
  }

  return cleanCanonicalUrl(rawUrl);
}

function normalizeUrl(value, baseUrl) {
  if (typeof value !== 'string' || !value.trim()) return null;

  const input = value.trim();
  try {
    const normalized = input.startsWith('//')
      ? `https:${input}`
      : input.startsWith('/')
        ? new URL(input, baseUrl).toString()
        : input;

    return isValidHttpUrl(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function looksLikeImage(url, hint = '') {
  return /image|photo|picture|thumbnail|cover|carousel/i.test(hint) ||
    /\.(jpe?g|png|webp|gif)(?:[?#]|$)/i.test(url);
}

function looksLikeAudio(url, hint = '') {
  return /audio|music|sound|mp3|m4a|opus/i.test(hint) ||
    /\.(mp3|m4a|aac|ogg|opus|wav)(?:[?#]|$)/i.test(url);
}

function qualityFromItem(item, index, fallback = 'Download') {
  return item?.quality || item?.resolution || item?.label ||
    item?.name || item?.title || (index === 0 ? fallback : `Media ${index + 1}`);
}

/**
 * Converts common response shapes from downloader APIs into
 * SnyderAPI's stable downloads[] format.
 */
function normalizeProviderPayload(input, platform, mediaType, providerName, baseUrl) {
  if (!input || typeof input !== 'object') return null;

  const root = input.data ?? input.result ?? input.response ?? input;
  const metadata = root?.metadata ?? root?.meta ?? input?.metadata ?? {};
  const title =
    root?.title || root?.caption || root?.description ||
    metadata?.title || metadata?.caption || `${platform.toUpperCase()} Media`;

  const authorValue =
    root?.author?.nickname || root?.author?.name || root?.author?.username ||
    root?.username || metadata?.author || metadata?.username;

  const thumbnail = normalizeUrl(
    root?.thumbnail || root?.cover || root?.cover_url ||
    root?.poster || root?.image || metadata?.thumbnail || metadata?.cover,
    baseUrl
  );

  const duration = root?.duration ?? metadata?.duration ?? null;
  const candidates = [];

  const add = (url, item = {}, hint = '') => {
    const normalized = normalizeUrl(url, baseUrl);
    if (!normalized) return;

    const isImage = looksLikeImage(normalized, `${hint} ${item?.type || ''}`);
    const isAudio = !isImage && (
      item?.type === 'audio' || looksLikeAudio(normalized, `${hint} ${item?.format || ''}`)
    );
    const type = isImage ? 'image' : isAudio ? 'audio' : 'video';
    const format = isImage
      ? (normalized.match(/\.(png|webp|gif)(?:[?#]|$)/i)?.[1] || 'jpg').toLowerCase()
      : isAudio
        ? (normalized.match(/\.(m4a|aac|ogg|opus|wav)(?:[?#]|$)/i)?.[1] || 'mp3').toLowerCase()
        : 'mp4';

    if (!candidates.some((entry) => entry.url === normalized)) {
      candidates.push({
        quality: qualityFromItem(item, candidates.length, type === 'image' ? 'Photo' : type === 'audio' ? 'Audio' : 'Video'),
        format,
        type,
        ...(normalizeUrl(item?.thumbnail || item?.thumb, baseUrl)
          ? { thumbnail: normalizeUrl(item.thumbnail || item.thumb, baseUrl) }
          : {}),
        url: normalized
      });
    }
  };

  const addArray = (arr, hint = '') => {
    if (!Array.isArray(arr)) return;

    arr.forEach((item, index) => {
      if (typeof item === 'string') {
        add(item, { quality: `Media ${index + 1}` }, hint);
        return;
      }

      if (!item || typeof item !== 'object') return;

      const url =
        item.url || item.download_url || item.downloadUrl ||
        item.download_link || item.link || item.src ||
        item.video_url || item.image_url || item.audio_url ||
        item.hd || item.sd || item.nowm || item.no_watermark;

      add(url, item, `${hint} ${item.type || item.format || ''}`);
    });
  };

  // Some providers return the media list directly as data: [...].
  if (Array.isArray(root)) addArray(root, 'media');

  // Common arrays from TikWM, Cobalt pickers, and community downloader APIs.
  addArray(root?.downloads, 'downloads');
  addArray(root?.medias, 'media');
  addArray(root?.media, 'media');
  addArray(root?.items, 'media');
  addArray(root?.urls, 'media');
  addArray(root?.images, 'image');
  addArray(root?.videos, 'video');
  addArray(root?.picker, 'media');
  addArray(root?.data, 'media');

  // Common single-file keys.
  const singleKeys = [
    'hdplay', 'play', 'wmplay', 'nowm', 'no_watermark',
    'video_hd', 'video_sd', 'video', 'download_url',
    'downloadUrl', 'download_link', 'download', 'dl', 'url',
    'audio', 'music', 'music_url', 'audio_url',
    'image_url', 'display_url'
  ];

  for (const key of singleKeys) {
    const value = root?.[key];

    if (typeof value === 'string') {
      add(value, { quality: key === 'hdplay' || key === 'video_hd' ? 'HD' : key }, key);
    } else if (value && typeof value === 'object') {
      add(
        value.url || value.link || value.download_url,
        value,
        `${key} ${value.type || value.format || ''}`
      );
    }
  }

  if (mediaType === 'audio') {
    const audioOnly = candidates.filter((item) => item.type === 'audio');

    if (audioOnly.length) {
      return {
        platform,
        media_type: 'audio',
        title,
        author: authorValue ? { name: String(authorValue) } : null,
        thumbnail,
        duration,
        downloads: audioOnly
      };
    }
  }

  if (!candidates.length) return null;

  const hasImages = candidates.some((item) => item.type === 'image');
  const hasVideos = candidates.some((item) => item.type === 'video');
  const hasAudio = candidates.some((item) => item.type === 'audio');

  return {
    platform,
    media_type: hasImages && hasVideos
      ? 'carousel'
      : hasImages
        ? (candidates.length > 1 ? 'carousel' : 'image')
        : hasAudio && !hasVideos
          ? 'audio'
          : 'video',
    title,
    author: authorValue
      ? (String(authorValue).startsWith('@')
        ? { username: String(authorValue) }
        : { name: String(authorValue) })
      : null,
    thumbnail,
    duration,
    downloads: candidates
  };
}

// === TIKTOK: TikWM primary + community/Cobalt fallbacks ===
async function fetchTikWM(targetUrl, mediaType) {
  const body = new URLSearchParams({
    url: targetUrl,
    count: '12',
    cursor: '0',
    web: '1',
    hd: '1'
  }).toString();

  const { ok, data } = await smartFetchJson(
    'https://www.tikwm.com/api/',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        Referer: 'https://www.tikwm.com/',
        Origin: 'https://www.tikwm.com'
      },
      body
    },
    9000
  );

  if (!ok || !data || data.code !== 0 || !data.data) return null;

  const d = data.data;
  const normalized = normalizeProviderPayload(
    {
      ...d,
      images: Array.isArray(d.images) ? d.images : undefined,
      hdplay: d.hdplay,
      play: d.play,
      wmplay: d.wmplay,
      music: d.music || d.music_info?.play,
      author: d.author,
      cover: d.cover || d.origin_cover
    },
    'tiktok',
    mediaType,
    'TikWM',
    'https://www.tikwm.com'
  );

  if (!normalized) return null;

  normalized.author = {
    name: d.author?.nickname || 'Unknown',
    username: d.author?.unique_id ? `@${d.author.unique_id}` : null,
    avatar: normalizeUrl(d.author?.avatar, 'https://www.tikwm.com')
  };
  normalized.thumbnail =
    normalizeUrl(d.cover || d.origin_cover, 'https://www.tikwm.com') ||
    normalized.thumbnail;
  normalized.duration = d.duration || normalized.duration;
  normalized.stats = {
    plays: d.play_count ?? null,
    likes: d.digg_count ?? null,
    comments: d.comment_count ?? null,
    shares: d.share_count ?? null
  };

  if (mediaType === 'audio') {
    normalized.downloads = normalized.downloads.filter((item) => item.type === 'audio');
    if (!normalized.downloads.length) return null;
    normalized.media_type = 'audio';
  }

  return normalized;
}

// === INSTAGRAM PUBLIC EMBED FALLBACK ===
async function fetchInstagramDirect(canonicalUrl) {
  try {
    const match = canonicalUrl.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (!match?.[1]) return null;

    const embedUrl = `https://www.instagram.com/p/${match[1]}/embed/captioned/`;
    const res = await smartFetch(
      embedUrl,
      {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Referer: 'https://www.instagram.com/'
        }
      },
      8500
    );

    if (!res.ok) return null;

    const html = await res.text();
    const decode = (value) => value
      .replace(/\\u0026/g, '&')
      .replace(/\\\//g, '/')
      .replace(/&amp;/g, '&')
      .replace(/\\u003D/gi, '=');

    const videos = [...html.matchAll(/"video_url"\s*:\s*"([^"]+)"/g)]
      .map((match) => decode(match[1]));
    const images = [...html.matchAll(/"display_url"\s*:\s*"([^"]+)"/g)]
      .map((match) => decode(match[1]));

    const uniqueVideos = [...new Set(videos)].filter(isValidHttpUrl);
    const uniqueImages = [...new Set(images)].filter(isValidHttpUrl);
    const downloads = [];

    uniqueVideos.forEach((url, index) => downloads.push({
      quality: uniqueVideos.length > 1 ? `Video ${index + 1}` : 'HD Video',
      format: 'mp4',
      type: 'video',
      url
    }));

    if (!downloads.length) {
      uniqueImages.forEach((url, index) => downloads.push({
        quality: uniqueImages.length > 1 ? `Photo ${index + 1}` : 'HD Photo',
        format: 'jpg',
        type: 'image',
        url
      }));
    }

    if (!downloads.length) return null;

    const owner = html.match(/"username"\s*:\s*"([^"]+)"/);

    return {
      platform: 'instagram',
      media_type: uniqueVideos.length
        ? 'video'
        : uniqueImages.length > 1 ? 'carousel' : 'image',
      title: 'Instagram Media',
      author: owner ? { username: `@${owner[1]}` } : null,
      thumbnail: uniqueImages[0] || null,
      duration: null,
      downloads
    };
  } catch {
    return null;
  }
}

// Provider definitions are ordered by platform-specific relevance.
// The generic 9xbuddy route is kept as a cross-platform fallback.
function getCommunityProviders(targetUrl, platform, mediaType) {
  const encoded = encodeURIComponent(targetUrl);
  const providers = [];

  const add = (name, url, method = 'GET', body = null) => {
    providers.push({ name, url, method, body });
  };

  if (platform === 'instagram') {
    add('Siputzx FastDL', `${SIPUTZX}/api/d/fastdl?url=${encoded}`);
    add('Siputzx IGram', `${SIPUTZX}/api/d/igram?url=${encoded}`);
    add('Siputzx SSSInstagram', `${SIPUTZX}/api/d/sssinstagram?url=${encoded}`);
    add('Vreden Instagram', `${VREDEN}/api/igdownload?url=${encoded}`);
  } else if (platform === 'facebook') {
    add('Siputzx Facebook', `${SIPUTZX}/api/d/facebook?url=${encoded}`);
    add('Vreden Facebook', `${VREDEN}/api/fbdl?url=${encoded}`);
  } else if (platform === 'twitter') {
    add('Siputzx Twitter', `${SIPUTZX}/api/d/twitter?url=${encoded}`);
    add('Siputzx SSSTwiter', `${SIPUTZX}/api/d/ssstwiter?url=${encoded}`);
    add('Vreden Twitter', `${VREDEN}/api/twitter?url=${encoded}`);
  } else if (platform === 'youtube') {
    add('Siputzx SaveFrom', `${SIPUTZX}/api/d/savefrom?url=${encoded}`);
    add('Vreden YouTube', `${VREDEN}/api/${mediaType === 'audio' ? 'ytmp3' : 'ytmp4'}?url=${encoded}`);
  } else if (platform === 'tiktok') {
    add('Siputzx TikTok v2', `${SIPUTZX}/api/d/tiktok/v2?url=${encoded}`);
    add('Siputzx TikTok', `${SIPUTZX}/api/d/tiktok?url=${encoded}`);
    add('Siputzx Douyin', `${SIPUTZX}/api/d/douyin?url=${encoded}`);
  } else if (platform === 'soundcloud') {
    add('Siputzx SoundCloud', `${SIPUTZX}/api/d/soundcloud?url=${encoded}`);
  }

  // One all-in-one endpoint can cover platforms without a dedicated route.
  if (platform !== 'soundcloud') {
    add('Siputzx 9xbuddy', `${SIPUTZX}/api/d/9xbuddy?url=${encoded}`);
  }

  return providers;
}

async function fetchViaCommunityApis(targetUrl, platform, mediaType) {
  const providers = getCommunityProviders(targetUrl, platform, mediaType);

  for (const provider of providers) {
    const { ok, data } = await smartFetchJson(
      provider.url,
      {
        method: provider.method,
        ...(provider.body ? { body: provider.body } : {})
      },
      8500
    );

    if (!ok || !data) continue;

    const result = normalizeProviderPayload(
      data,
      platform,
      mediaType,
      provider.name,
      provider.url
    );

    if (result?.downloads?.length) return result;
  }

  return null;
}

// === COBALT LAST-RESORT FALLBACK ===
// Public hosted Cobalt instances may rate-limit or reject third-party API use.
// Keep this last in the chain and treat a rejection as a normal provider miss.
async function fetchViaCobalt(targetUrl, platform, mediaType) {
  const instances = [
    'https://api.cobalt.tools/',
    'https://cobalt-api.kwiatekmiki.com/'
  ];

  const payload = {
    url: targetUrl,
    videoQuality: '1080',
    audioFormat: 'mp3',
    downloadMode: mediaType === 'audio' ? 'audio' : 'auto',
    filenameStyle: 'basic'
  };

  for (const endpoint of instances) {
    const { ok, data } = await smartFetchJson(
      endpoint,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      },
      8500
    );

    if (!ok || !data || typeof data !== 'object') continue;

    if ((data.status === 'tunnel' || data.status === 'redirect') && data.url) {
      const url = normalizeUrl(data.url, endpoint);
      if (!url) continue;

      const isAudio = mediaType === 'audio';

      return {
        platform,
        media_type: isAudio ? 'audio' : 'video',
        title: data.filename || `${platform.toUpperCase()} Media`,
        author: null,
        thumbnail: null,
        duration: null,
        downloads: [{
          quality: isAudio ? 'Audio MP3' : 'Best Available',
          format: isAudio ? 'mp3' : 'mp4',
          type: isAudio ? 'audio' : 'video',
          url
        }]
      };
    }

    if (data.status === 'picker' && Array.isArray(data.picker)) {
      const downloads = data.picker
        .filter((item) => item?.url)
        .map((item, index) => {
          const url = normalizeUrl(item.url, endpoint);
          if (!url) return null;

          const type = item.type === 'photo' || item.type === 'image'
            ? 'image'
            : item.type === 'audio' ? 'audio' : 'video';

          return {
            quality: `${type === 'image' ? 'Photo' : type === 'audio' ? 'Audio' : 'Media'} ${index + 1}`,
            format: type === 'image' ? 'jpg' : type === 'audio' ? 'mp3' : 'mp4',
            type,
            ...(normalizeUrl(item.thumb, endpoint) ? { thumbnail: normalizeUrl(item.thumb, endpoint) } : {}),
            url
          };
        })
        .filter(Boolean);

      if (data.audio) {
        const audioUrl = normalizeUrl(data.audio, endpoint);

        if (audioUrl && !downloads.some((item) => item.url === audioUrl)) {
          downloads.push({
            quality: 'Audio Track',
            format: 'mp3',
            type: 'audio',
            url: audioUrl
          });
        }
      }

      if (downloads.length) {
        return {
          platform,
          media_type: downloads.some((item) => item.type === 'image')
            ? 'carousel'
            : downloads.every((item) => item.type === 'audio') ? 'audio' : 'video',
          title: data.filename || `${platform.toUpperCase()} Media`,
          author: null,
          thumbnail: downloads.find((item) => item.thumbnail)?.thumbnail || null,
          duration: null,
          downloads
        };
      }
    }
  }

  return null;
}

export const onRequestGet = async ({ request }) => {
  const params = await getParams(request);
  const rawUrl = (params.url || '').trim();
  const requestedType = String(params.type || 'auto').toLowerCase();

  const mediaType = ['auto', 'video', 'audio'].includes(requestedType)
    ? requestedType
    : 'auto';

  if (!rawUrl) {
    return errorResponse(
      'Parameter "url" wajib diisi dengan tautan media publik yang valid.',
      400
    );
  }

  if (!isValidHttpUrl(rawUrl)) {
    return errorResponse(
      'Format URL tidak valid. Pastikan diawali http:// atau https://',
      400
    );
  }

  const resolvedUrl = await resolveShortUrl(rawUrl);
  const platform = detectPlatform(resolvedUrl);
  const urlsToTry = [...new Set([resolvedUrl, rawUrl])];
  let result = null;

  // TikTok: TikWM first, then platform-specific Siputzx endpoints.
  if (platform === 'tiktok') {
    for (const target of urlsToTry) {
      result = await fetchTikWM(target, mediaType);
      if (result) break;
    }
  }

  // Instagram's embed parser is a best-effort path, not the only provider.
  if (!result && platform === 'instagram') {
    result = await fetchInstagramDirect(resolvedUrl);
  }

  // Platform-specific community providers, followed by Cobalt as last resort.
  if (!result) {
    for (const target of urlsToTry) {
      result = await fetchViaCommunityApis(target, platform, mediaType);
      if (result) break;
    }
  }

  if (!result) {
    for (const target of urlsToTry) {
      result = await fetchViaCobalt(target, platform, mediaType);
      if (result) break;
    }
  }

  if (!result?.downloads?.length) {
    return errorResponse(
      'Media tidak dapat diambil saat ini. Pastikan tautan bersifat publik dan coba beberapa saat lagi.',
      502,
      {
        platform,
        source_url: rawUrl,
        resolved_url: resolvedUrl
      }
    );
  }

  return jsonResponse({
    status: true,
    service: 'All In One Downloader',
    source_url: rawUrl,
    resolved_url: resolvedUrl,
    ...result
  });
};

export const onRequestPost = onRequestGet;
