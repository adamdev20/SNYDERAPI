import { jsonResponse, ApiError } from './_utils.js';
import { defineRoute } from './_route.js';
import { cacheGet, cachePut } from './_cache.js';


const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function smartFetch(targetUrl, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(targetUrl, {
      redirect: 'follow',
      ...options,
      signal: controller.signal,
      headers: {
        'User-Agent': CHROME_UA,
        'Accept-Language': 'en-US,en;q=0.9,id;q=0.8',
        ...(options.headers || {})
      }
    });
    return res;
  } finally {
    clearTimeout(timer);
  }
}

async function smartFetchJson(targetUrl, options = {}, timeoutMs = 9500) {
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
    const text = await res.text();
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data, rawText: text };
  } catch {
    return { ok: false, status: 0, data: null, rawText: '' };
  }
}

function isValidHttpUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function detectPlatform(rawUrl) {
  const lower = rawUrl.toLowerCase();
  if (lower.includes('tiktok.com')) return 'tiktok';
  if (lower.includes('instagram.com') || lower.includes('instagr.am')) return 'instagram';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('facebook.com') || lower.includes('fb.watch') || lower.includes('fb.com')) return 'facebook';
  if (lower.includes('twitter.com') || lower.includes('x.com') || lower.includes('t.co')) return 'twitter';
  if (lower.includes('threads.net')) return 'threads';
  if (lower.includes('pinterest.') || lower.includes('pin.it')) return 'pinterest';
  if (lower.includes('soundcloud.com')) return 'soundcloud';
  if (lower.includes('reddit.com') || lower.includes('redd.it')) return 'reddit';
  if (lower.includes('bilibili.com') || lower.includes('b23.tv')) return 'bilibili';
  return 'universal';
}

function cleanCanonicalUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    // Strip tracking query parameters on TikTok & Instagram while keeping essential query params elsewhere
    if (host.includes('tiktok.com') && (u.pathname.includes('/video/') || u.pathname.includes('/photo/'))) {
      return `${u.origin}${u.pathname}`;
    }
    if (host.includes('instagram.com') && (u.pathname.includes('/reel/') || u.pathname.includes('/p/') || u.pathname.includes('/tv/'))) {
      return `${u.origin}${u.pathname}`;
    }
    return u.toString();
  } catch {
    return rawUrl;
  }
}

async function resolveShortUrl(rawUrl) {
  const lower = rawUrl.toLowerCase();
  const isShort =
    lower.includes('vt.tiktok.com') ||
    lower.includes('vm.tiktok.com') ||
    lower.includes('tiktok.com/t/') ||
    lower.includes('t.co/') ||
    lower.includes('pin.it/') ||
    lower.includes('instagr.am/') ||
    lower.includes('fb.watch/') ||
    lower.includes('b23.tv/');

  if (!isShort) {
    return cleanCanonicalUrl(rawUrl);
  }

  try {
    const res = await smartFetch(rawUrl, { method: 'GET' }, 7000);
    if (res && res.url && res.url !== rawUrl) {
      return cleanCanonicalUrl(res.url);
    }
    const html = await res.text();
    const canonicalMatch =
      html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);
    if (canonicalMatch && canonicalMatch[1]) {
      return cleanCanonicalUrl(canonicalMatch[1]);
    }
  } catch {
    // Fallback to original URL if redirect resolution times out
  }

  return cleanCanonicalUrl(rawUrl);
}

// === TIKTOK ENGINE 1: Direct TikTok Web Page Hydration Parser ===
async function fetchTikTokDirect(canonicalUrl, mediaType) {
  try {
    const res = await smartFetch(
      canonicalUrl,
      {
        method: 'GET',
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          Referer: 'https://www.tiktok.com/'
        }
      },
      9000
    );

    if (!res.ok) return null;
    const html = await res.text();

    const scriptMatch = html.match(
      /<script[^>]+id=["']__UNIVERSAL_DATA_FOR_REHYDRATION__["'][^>]*>([\s\S]*?)<\/script>/i
    );
    if (!scriptMatch || !scriptMatch[1]) return null;

    const json = JSON.parse(scriptMatch[1]);
    const defaultScope = json?.__DEFAULT_SCOPE__ || {};
    const detail =
      defaultScope['webapp.video-detail']?.itemInfo?.itemStruct ||
      defaultScope['webapp.reflow.video.detail']?.itemInfo?.itemStruct;

    if (!detail) return null;

    const downloads = [];
    const images = detail.imagePost?.images;

    if (Array.isArray(images) && images.length > 0) {
      images.forEach((img, idx) => {
        const imgUrl = img?.imageURL?.urlList?.[0];
        if (imgUrl) {
          downloads.push({
            quality: `Slide ${idx + 1}`,
            format: 'jpg',
            type: 'image',
            url: imgUrl
          });
        }
      });
    } else if (mediaType !== 'audio') {
      const bitrates = Array.isArray(detail.video?.bitrateInfo) ? detail.video.bitrateInfo : [];
      const sorted = [...bitrates].sort((a, b) => (b.Bitrate || 0) - (a.Bitrate || 0));
      const hdPlay = sorted[0]?.PlayAddr?.UrlList?.[0] || detail.video?.playAddr;
      const dlAddr = detail.video?.downloadAddr;

      if (hdPlay) {
        downloads.push({
          quality: 'HD No Watermark',
          format: 'mp4',
          type: 'video',
          url: hdPlay
        });
      }
      if (dlAddr && dlAddr !== hdPlay) {
        downloads.push({
          quality: 'Standard MP4',
          format: 'mp4',
          type: 'video',
          url: dlAddr
        });
      }
    }

    const musicUrl = detail.music?.playUrl;
    if (musicUrl) {
      downloads.push({
        quality: 'Original Audio',
        format: 'mp3',
        type: 'audio',
        url: musicUrl
      });
    }

    if (downloads.length === 0) return null;

    return {
      platform: 'tiktok',
      media_type: Array.isArray(images) && images.length > 0 ? 'slideshow' : 'video',
      title: detail.desc || 'TikTok Media',
      author: {
        name: detail.author?.nickname || 'Unknown',
        username: detail.author?.uniqueId ? `@${detail.author.uniqueId}` : null,
        avatar: detail.author?.avatarLarger || detail.author?.avatarMedium || null
      },
      thumbnail: detail.video?.cover || detail.video?.originCover || null,
      duration: detail.video?.duration || null,
      stats: {
        plays: detail.stats?.playCount ?? null,
        likes: detail.stats?.diggCount ?? null,
        comments: detail.stats?.commentCount ?? null,
        shares: detail.stats?.shareCount ?? null
      },
      downloads
    };
  } catch {
    return null;
  }
}

// === TIKTOK ENGINE 2: TikWM POST API ===
function normalizeTikwmUrl(u) {
  if (!u || typeof u !== 'string') return null;
  if (u.startsWith('//')) return `https:${u}`;
  if (u.startsWith('/')) return `https://www.tikwm.com${u}`;
  return u;
}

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

  if (!ok || !data || data.code !== 0 || !data.data) {
    return null;
  }

  const d = data.data;
  const downloads = [];

  if (Array.isArray(d.images) && d.images.length > 0) {
    d.images.forEach((imgUrl, idx) => {
      const cleanImg = normalizeTikwmUrl(imgUrl);
      if (cleanImg) {
        downloads.push({
          quality: `Slide ${idx + 1}`,
          format: 'jpg',
          type: 'image',
          url: cleanImg
        });
      }
    });
  } else if (mediaType !== 'audio') {
    const hdPlay = normalizeTikwmUrl(d.hdplay);
    const sdPlay = normalizeTikwmUrl(d.play);
    const wmPlay = normalizeTikwmUrl(d.wmplay);

    if (hdPlay) {
      downloads.push({
        quality: 'HD No Watermark',
        format: 'mp4',
        type: 'video',
        url: hdPlay
      });
    }
    if (sdPlay && sdPlay !== hdPlay) {
      downloads.push({
        quality: 'SD No Watermark',
        format: 'mp4',
        type: 'video',
        url: sdPlay
      });
    }
    if (wmPlay) {
      downloads.push({
        quality: 'With Watermark',
        format: 'mp4',
        type: 'video',
        url: wmPlay
      });
    }
  }

  const audioUrl = normalizeTikwmUrl(d.music || d.music_info?.play);
  if (audioUrl) {
    downloads.push({
      quality: 'Original Audio',
      format: 'mp3',
      type: 'audio',
      url: audioUrl
    });
  }

  if (downloads.length === 0) return null;

  return {
    platform: 'tiktok',
    media_type: Array.isArray(d.images) && d.images.length > 0 ? 'slideshow' : 'video',
    title: d.title || 'TikTok Media',
    author: {
      name: d.author?.nickname || 'Unknown',
      username: d.author?.unique_id ? `@${d.author.unique_id}` : null,
      avatar: normalizeTikwmUrl(d.author?.avatar)
    },
    thumbnail: normalizeTikwmUrl(d.cover || d.origin_cover),
    duration: d.duration || null,
    stats: {
      plays: d.play_count ?? null,
      likes: d.digg_count ?? null,
      comments: d.comment_count ?? null,
      shares: d.share_count ?? null
    },
    downloads
  };
}

// === INSTAGRAM DIRECT EMBED PARSER ===
async function fetchInstagramDirect(canonicalUrl, mediaType) {
  try {
    const match = canonicalUrl.match(/instagram\.com\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (!match || !match[1]) return null;

    const shortcode = match[1];
    const embedUrl = `https://www.instagram.com/p/${shortcode}/embed/captioned/`;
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

    const decodeEscaped = (str) =>
      str
        .replace(/\\u0026/g, '&')
        .replace(/\\\//g, '/')
        .replace(/&amp;/g, '&');

    const videoMatches = [...html.matchAll(/"video_url"\s*:\s*"([^"]+)"/g)].map((m) =>
      decodeEscaped(m[1])
    );
    const imgMatches = [...html.matchAll(/"display_url"\s*:\s*"([^"]+)"/g)].map((m) =>
      decodeEscaped(m[1])
    );

    const uniqueVideos = [...new Set(videoMatches)];
    const uniqueImgs = [...new Set(imgMatches)];
    const downloads = [];

    if (mediaType !== 'audio' && uniqueVideos.length > 0) {
      uniqueVideos.forEach((vUrl, idx) => {
        downloads.push({
          quality: uniqueVideos.length > 1 ? `Video ${idx + 1} (HD)` : 'HD Video',
          format: 'mp4',
          type: 'video',
          url: vUrl
        });
      });
    } else if (uniqueImgs.length > 0) {
      uniqueImgs.forEach((iUrl, idx) => {
        downloads.push({
          quality: uniqueImgs.length > 1 ? `Photo ${idx + 1}` : 'HD Photo',
          format: 'jpg',
          type: 'image',
          url: iUrl
        });
      });
    }

    if (downloads.length === 0) return null;

    const ownerMatch = html.match(/"username"\s*:\s*"([^"]+)"/);

    return {
      platform: 'instagram',
      media_type: uniqueVideos.length > 0 ? 'video' : uniqueImgs.length > 1 ? 'carousel' : 'image',
      title: 'Instagram Media',
      author: ownerMatch ? { username: `@${ownerMatch[1]}` } : null,
      thumbnail: uniqueImgs[0] || null,
      duration: null,
      downloads
    };
  } catch {
    return null;
  }
}

// === MULTI-PLATFORM UPSTREAM FALLBACKS (Siputzx & Vreden) ===
async function fetchViaCommunityApis(targetUrl, platform, mediaType) {
  const candidates = [];

  if (platform === 'tiktok') {
    candidates.push(`https://api.siputzx.my.id/api/d/tiktok?url=${encodeURIComponent(targetUrl)}`);
    candidates.push(`https://api.vreden.my.id/api/tiktok?url=${encodeURIComponent(targetUrl)}`);
  } else if (platform === 'instagram') {
    candidates.push(`https://api.siputzx.my.id/api/d/igdl?url=${encodeURIComponent(targetUrl)}`);
    candidates.push(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(targetUrl)}`);
  } else if (platform === 'facebook') {
    candidates.push(`https://api.siputzx.my.id/api/d/facebook?url=${encodeURIComponent(targetUrl)}`);
    candidates.push(`https://api.vreden.my.id/api/fbdl?url=${encodeURIComponent(targetUrl)}`);
  } else if (platform === 'twitter') {
    candidates.push(`https://api.siputzx.my.id/api/d/twitter?url=${encodeURIComponent(targetUrl)}`);
    candidates.push(`https://api.vreden.my.id/api/twitter?url=${encodeURIComponent(targetUrl)}`);
  } else if (platform === 'youtube') {
    const mode = mediaType === 'audio' ? 'ytmp3' : 'ytmp4';
    candidates.push(`https://api.siputzx.my.id/api/d/${mode}?url=${encodeURIComponent(targetUrl)}`);
    candidates.push(`https://api.vreden.my.id/api/${mode}?url=${encodeURIComponent(targetUrl)}`);
  } else if (platform === 'pinterest') {
    candidates.push(`https://api.siputzx.my.id/api/d/pinterest?url=${encodeURIComponent(targetUrl)}`);
  } else if (platform === 'soundcloud') {
    candidates.push(`https://api.siputzx.my.id/api/d/soundcloud?url=${encodeURIComponent(targetUrl)}`);
  }

  for (const endpoint of candidates) {
    const { ok, data } = await smartFetchJson(endpoint, { method: 'GET' }, 8000);
    if (!ok || !data) continue;

    const payload = data.data || data.result;
    if (!payload) continue;

    const downloads = [];

    if (Array.isArray(payload)) {
      payload.forEach((item, idx) => {
        const u = item?.url || item?.download_link || item?.hd || item?.sd;
        if (u && typeof u === 'string' && u.startsWith('http')) {
          const isImg = /\.(jpg|jpeg|png|webp)(\?|$)/i.test(u) || item?.type === 'image';
          downloads.push({
            quality: item?.quality || item?.resolution || `Media ${idx + 1}`,
            format: isImg ? 'jpg' : mediaType === 'audio' ? 'mp3' : 'mp4',
            type: isImg ? 'image' : mediaType === 'audio' ? 'audio' : 'video',
            url: u
          });
        }
      });
    } else if (typeof payload === 'object') {
      if (Array.isArray(payload.urls)) {
        payload.urls.forEach((u, idx) => {
          if (typeof u === 'string' && u.startsWith('http')) {
            downloads.push({
              quality: `Media ${idx + 1}`,
              format: 'mp4',
              type: 'video',
              url: u
            });
          }
        });
      }
      if (Array.isArray(payload.data)) {
        payload.data.forEach((item, idx) => {
          if (item?.url && item.url.startsWith('http')) {
            downloads.push({
              quality: item.quality || `Media ${idx + 1}`,
              format: item.type === 'image' ? 'jpg' : 'mp4',
              type: item.type || 'video',
              url: item.url
            });
          }
        });
      }
      const singleCandidates = [
        { key: payload.hd || payload.video_hd || payload.nowm, quality: 'HD' },
        { key: payload.sd || payload.video_sd, quality: 'SD' },
        { key: payload.download?.url || payload.dl || payload.url || payload.video, quality: mediaType === 'audio' ? 'Audio MP3' : 'Standard' }
      ];
      for (const sc of singleCandidates) {
        if (typeof sc.key === 'string' && sc.key.startsWith('http')) {
          downloads.push({
            quality: sc.quality,
            format: mediaType === 'audio' ? 'mp3' : 'mp4',
            type: mediaType === 'audio' ? 'audio' : 'video',
            url: sc.key
          });
        }
      }
      if (typeof payload.audio === 'string' && payload.audio.startsWith('http')) {
        downloads.push({
          quality: 'Audio MP3',
          format: 'mp3',
          type: 'audio',
          url: payload.audio
        });
      }
    }

    if (downloads.length > 0) {
      return {
        platform,
        media_type: mediaType === 'audio' ? 'audio' : 'video',
        title: payload.title || payload.metadata?.title || `${platform.toUpperCase()} Media`,
        author: payload.author || payload.metadata?.author ? { name: payload.author || payload.metadata?.author } : null,
        thumbnail: payload.thumbnail || payload.cover || payload.metadata?.thumbnail || null,
        duration: payload.duration || payload.metadata?.duration || null,
        downloads
      };
    }
  }

  return null;
}

// === COBALT MULTI-INSTANCE FALLBACK ===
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
      8000
    );

    if (!ok || !data || typeof data !== 'object') continue;

    if ((data.status === 'tunnel' || data.status === 'redirect') && data.url) {
      const isAudio = mediaType === 'audio';
      return {
        platform,
        media_type: isAudio ? 'audio' : 'video',
        title: data.filename || `${platform.toUpperCase()} Media`,
        author: null,
        thumbnail: null,
        duration: null,
        downloads: [
          {
            quality: isAudio ? 'Audio MP3' : '1080p HD',
            format: isAudio ? 'mp3' : 'mp4',
            type: isAudio ? 'audio' : 'video',
            url: data.url
          }
        ]
      };
    }

    if (data.status === 'picker' && Array.isArray(data.picker) && data.picker.length > 0) {
      const downloads = data.picker
        .filter((item) => item && item.url)
        .map((item, idx) => ({
          quality: item.type === 'photo' ? `Photo ${idx + 1}` : `Media ${idx + 1}`,
          format: item.type === 'photo' ? 'jpg' : 'mp4',
          type: item.type || 'video',
          thumbnail: item.thumb || null,
          url: item.url
        }));

      if (data.audio) {
        downloads.push({
          quality: 'Audio Track',
          format: 'mp3',
          type: 'audio',
          url: data.audio
        });
      }

      if (downloads.length > 0) {
        return {
          platform,
          media_type: downloads.length > 1 ? 'carousel' : 'video',
          title: `${platform.toUpperCase()} Media`,
          author: null,
          thumbnail: downloads[0]?.thumbnail || null,
          duration: null,
          downloads
        };
      }
    }
  }

  return null;
}

const route = defineRoute({
  name: 'downloader',
  description: 'Ekstrak tautan unduhan video/gambar/audio dari platform publik (hasil di-cache 5 menit).',
  category: 'Downloader',
  methods: ['GET', 'POST'],
  rateLimit: { limit: 15, windowSec: 60 },
  params: {
    url: { type: 'url', required: true },
    type: { type: 'enum', options: ['auto', 'video', 'audio'], default: 'auto' }
  },
  handler: async ({ params }) => {
    const rawUrl = params.url;
    const mediaType = params.type;

    const cacheKey = `dl:${mediaType}:${rawUrl}`;
    const cached = await cacheGet(cacheKey);
    if (cached) return cached;

    const resolvedUrl = await resolveShortUrl(rawUrl);
    const platform = detectPlatform(resolvedUrl);
    let result = null;

    if (platform === 'tiktok') {
      result =
        (await fetchTikWM(resolvedUrl, mediaType)) ||
        (await fetchTikWM(rawUrl, mediaType)) ||
        (await fetchTikTokDirect(resolvedUrl, mediaType));
    } else if (platform === 'instagram') {
      result = await fetchInstagramDirect(resolvedUrl, mediaType);
    }

    if (!result) result = await fetchViaCommunityApis(resolvedUrl, platform, mediaType);
    if (!result) result = await fetchViaCobalt(resolvedUrl, platform, mediaType);

    if (!result) {
      throw new ApiError(
        'Media tidak dapat diambil saat ini. Pastikan tautan bersifat publik dan coba beberapa saat lagi.',
        502,
        { platform, source_url: rawUrl, resolved_url: resolvedUrl }
      );
    }

    const res = jsonResponse({
      status: true,
      service: 'All In One Downloader',
      source_url: rawUrl,
      resolved_url: resolvedUrl,
      ...result
    });
    await cachePut(cacheKey, res, 300);
    return res;
  }
});

export const { meta, onRequestOptions, onRequestGet, onRequestPost } = route;
