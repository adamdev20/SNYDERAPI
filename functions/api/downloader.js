import { jsonResponse, errorResponse, optionsResponse, getParams } from './_utils.js';

export const onRequestOptions = () => optionsResponse();

const CHROME_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function smartFetch(targetUrl, options = {}, timeoutMs = 10000) {
  // Keep the timeout signal alive while the caller consumes the response body.
  // A manually-cleared timer immediately after fetch() only protects headers,
  // not res.text()/res.json(), which was causing stalled provider responses.
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  return fetch(targetUrl, {
    redirect: 'follow',
    ...options,
    signal: timeoutSignal,
    headers: {
      'User-Agent': CHROME_UA,
      'Accept-Language': 'en-US,en;q=0.9,id;q=0.8',
      ...(options.headers || {})
    }
  });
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
  } catch (error) {
    return {
      ok: false,
      status: 0,
      data: null,
      rawText: '',
      error: error?.name === 'TimeoutError' || error?.name === 'AbortError' ? 'timeout' : 'network'
    };
  }
}

function parseHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol)) return null;
    if (!url.hostname || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}

function isValidHttpUrl(value) {
  return Boolean(parseHttpUrl(value));
}

function hostIs(hostname, domain) {
  const host = hostname.toLowerCase().replace(/\.$/, '');
  return host === domain || host.endsWith(`.${domain}`);
}

function detectPlatform(rawUrl) {
  const parsed = parseHttpUrl(rawUrl);
  if (!parsed) return 'universal';
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');

  if (hostIs(host, 'tiktok.com')) return 'tiktok';
  if (hostIs(host, 'instagram.com') || hostIs(host, 'instagr.am')) return 'instagram';
  if (hostIs(host, 'youtube.com') || hostIs(host, 'youtu.be')) return 'youtube';
  if (hostIs(host, 'facebook.com') || hostIs(host, 'fb.watch') || hostIs(host, 'fb.com')) return 'facebook';
  if (hostIs(host, 'twitter.com') || hostIs(host, 'x.com') || hostIs(host, 't.co')) return 'twitter';
  if (hostIs(host, 'threads.net')) return 'threads';
  if (hostIs(host, 'pinterest.com') || hostIs(host, 'pinterest.co.uk') || hostIs(host, 'pin.it')) return 'pinterest';
  if (hostIs(host, 'soundcloud.com')) return 'soundcloud';
  if (hostIs(host, 'reddit.com') || hostIs(host, 'redd.it')) return 'reddit';
  if (hostIs(host, 'bilibili.com') || hostIs(host, 'b23.tv')) return 'bilibili';
  return 'universal';
}

function cleanCanonicalUrl(rawUrl) {
  const url = parseHttpUrl(rawUrl);
  if (!url) return rawUrl;
  const host = url.hostname.toLowerCase();

  // Remove tracking parameters only for known content permalink formats.
  if (hostIs(host, 'tiktok.com') && /\/(video|photo)\//.test(url.pathname)) {
    url.search = '';
    url.hash = '';
  }
  if (hostIs(host, 'instagram.com') && /\/(reel|reels|p|tv)\//.test(url.pathname)) {
    url.search = '';
    url.hash = '';
  }
  return url.toString();
}

async function resolveShortUrl(rawUrl) {
  const parsed = parseHttpUrl(rawUrl);
  if (!parsed) return rawUrl;

  const host = parsed.hostname.toLowerCase();
  const shortHosts = [
    'vt.tiktok.com', 'vm.tiktok.com', 't.co', 'pin.it',
    'instagr.am', 'fb.watch', 'b23.tv'
  ];
  const isShort = shortHosts.some((domain) => hostIs(host, domain)) ||
    (hostIs(host, 'tiktok.com') && parsed.pathname.startsWith('/t/'));

  if (!isShort) return cleanCanonicalUrl(rawUrl);

  try {
    const res = await smartFetch(rawUrl, { method: 'GET' }, 6500);
    if (res.url && res.url !== rawUrl) {
      return cleanCanonicalUrl(res.url);
    }
    const html = await res.text();
    const canonicalMatch =
      html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i) ||
      html.match(/<meta[^>]+property=["']og:url["'][^>]+content=["']([^"']+)["']/i);
    if (canonicalMatch?.[1] && isValidHttpUrl(canonicalMatch[1])) {
      return cleanCanonicalUrl(canonicalMatch[1]);
    }
  } catch {
    // Keep the original short URL; the provider may still resolve it.
  }

  return cleanCanonicalUrl(rawUrl);
}

function inferDownloadType(item = {}) {
  const declared = String(item.type || item.media_type || item.kind || '').toLowerCase();
  if (['image', 'photo', 'picture', 'gif'].includes(declared)) return 'image';
  if (['audio', 'music', 'sound'].includes(declared)) return 'audio';
  if (['video', 'movie'].includes(declared)) return 'video';

  const format = String(item.format || item.mime_type || item.mimeType || '').toLowerCase();
  const url = String(item.url || item.download_url || item.downloadUrl || '');
  if (format.includes('image') || /\.(jpe?g|png|webp|gif)(?:[?#]|$)/i.test(url)) return 'image';
  if (format.includes('audio') || /\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(url)) return 'audio';
  return 'video';
}

function normalizeDownloads(result, requestedType = 'auto') {
  if (!result || !Array.isArray(result.downloads)) return null;

  const unique = new Map();
  for (const item of result.downloads) {
    const url = typeof item?.url === 'string' ? item.url.trim() : '';
    if (!isValidHttpUrl(url)) continue;

    const type = inferDownloadType(item);
    if (requestedType !== 'auto' && type !== requestedType) continue;

    const key = `${type}:${url}`;
    if (unique.has(key)) continue;
    const fallbackFormat = type === 'image' ? 'jpg' : type === 'audio' ? 'mp3' : 'mp4';
    unique.set(key, {
      quality: String(item.quality || item.resolution || (type === 'audio' ? 'Audio' : type === 'image' ? 'Image' : 'Video')),
      format: String(item.format || fallbackFormat).replace(/^\./, '').toLowerCase(),
      type,
      url,
      ...(isValidHttpUrl(item.thumbnail) ? { thumbnail: item.thumbnail } : {})
    });
  }

  const downloads = [...unique.values()];
  if (!downloads.length) return null;

  const types = new Set(downloads.map((item) => item.type));
  const mediaType = types.size > 1
    ? 'mixed'
    : types.has('image')
      ? (downloads.length > 1 ? 'carousel' : 'image')
      : [...types][0];

  return {
    ...result,
    media_type: mediaType,
    downloads
  };
}

function getCommunityPayload(response) {
  let payload = response;
  for (let depth = 0; depth < 4; depth += 1) {
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) break;
    if (payload.data !== undefined) payload = payload.data;
    else if (payload.result !== undefined) payload = payload.result;
    else break;
  }
  return payload;
}

function appendCommunityDownload(downloads, item, index, requestedType) {
  const candidateUrl = typeof item === 'string'
    ? item
    : item?.url || item?.download_url || item?.downloadUrl || item?.download_link ||
      item?.link || item?.src || item?.video_url || item?.image_url || item?.audio_url;
  if (!isValidHttpUrl(candidateUrl)) return;

  let type = inferDownloadType({ ...(typeof item === 'object' ? item : {}), url: candidateUrl });
  const declaredType = String(item?.type || item?.media_type || item?.kind || '').toLowerCase();
  const hasExplicitType = ['image', 'photo', 'picture', 'gif', 'audio', 'music', 'sound', 'video', 'movie'].includes(declaredType);
  const hasKnownVideoExtension = /\.(mp4|m4v|mov|mkv|webm|avi|3gp|m3u8)(?:[?#]|$)/i.test(candidateUrl);
  const hasKnownAudioExtension = /\.(mp3|m4a|aac|ogg|wav|flac)(?:[?#]|$)/i.test(candidateUrl);
  if (!hasExplicitType && requestedType === 'audio' && !hasKnownVideoExtension && !hasKnownAudioExtension) {
    type = 'audio';
  }

  const extension = candidateUrl.match(/\.([a-z0-9]{2,5})(?:[?#]|$)/i)?.[1]?.toLowerCase();
  const format = String(item?.format || extension || (type === 'image' ? 'jpg' : type === 'audio' ? 'mp3' : 'mp4'));
  downloads.push({
    quality: item?.quality || item?.resolution || item?.label || `Media ${index + 1}`,
    format,
    type,
    url: candidateUrl,
    ...(isValidHttpUrl(item?.thumbnail || item?.thumb) ? { thumbnail: item.thumbnail || item.thumb } : {})
  });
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
      7000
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
    if (musicUrl && mediaType !== 'video') {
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
    7000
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
  if (audioUrl && mediaType !== 'video') {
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
      7000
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
    } else if (mediaType !== 'audio' && uniqueImgs.length > 0) {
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
    const { ok, data } = await smartFetchJson(endpoint, { method: 'GET' }, 6500);
    if (!ok || !data) continue;

    const payload = getCommunityPayload(data);
    if (!payload || (typeof payload !== 'object' && !Array.isArray(payload))) continue;

    const downloads = [];

    if (Array.isArray(payload)) {
      payload.forEach((item, idx) => appendCommunityDownload(downloads, item, idx, mediaType));
    } else if (typeof payload === 'object') {
      const collections = [payload.urls, payload.images, payload.medias, payload.media, payload.downloads]
        .filter(Array.isArray);
      for (const collection of collections) {
        collection.forEach((item, idx) => appendCommunityDownload(downloads, item, idx, mediaType));
      }

      const singleCandidates = [
        { value: payload.hd || payload.video_hd || payload.nowm, quality: 'HD', type: 'video' },
        { value: payload.sd || payload.video_sd, quality: 'SD', type: 'video' },
        { value: payload.download?.url || payload.dl || payload.url, quality: mediaType === 'audio' ? 'Audio' : 'Standard' },
        { value: payload.video || payload.video_url, quality: 'Standard', type: 'video' },
        { value: payload.audio || payload.audio_url, quality: 'Audio', type: 'audio' },
        { value: payload.image || payload.image_url, quality: 'Image', type: 'image' }
      ];
      for (const candidate of singleCandidates) {
        if (isValidHttpUrl(candidate.value)) {
          appendCommunityDownload(downloads, candidate, downloads.length, mediaType);
        }
      }
    }

    if (downloads.length > 0) {
      return {
        platform,
        media_type: mediaType === 'audio' ? 'audio' : 'video',
        title: payload.title || payload.metadata?.title || `${platform.toUpperCase()} Media`,
        author: (() => {
          const author = payload.author || payload.metadata?.author;
          if (!author) return null;
          if (typeof author === 'string') return { name: author };
          if (typeof author === 'object') return author;
          return null;
        })(),
        thumbnail: payload.thumbnail || payload.cover || payload.metadata?.thumbnail || null,
        duration: payload.duration || payload.metadata?.duration || null,
        downloads
      };
    }
  }

  return null;
}

// === OPTIONAL OPERATOR-MANAGED COBALT FALLBACK ===
async function fetchViaCobalt(targetUrl, platform, mediaType, env = {}) {
  // Cobalt hosted public instances are not a dependable public dependency.
  // Use only an instance configured and authorized by the SnyderAPI operator.
  const configuredEndpoint = String(env?.COBALT_API_URL || '').trim();
  if (!configuredEndpoint) return null;

  let endpoint;
  try {
    endpoint = new URL(configuredEndpoint);
    if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password) return null;
    endpoint.search = '';
    endpoint.hash = '';
  } catch {
    return null;
  }

  const payload = {
    url: targetUrl,
    videoQuality: '1080',
    audioFormat: 'mp3',
    downloadMode: mediaType === 'audio' ? 'audio' : 'auto',
    filenameStyle: 'basic',
    localProcessing: 'disabled'
  };

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  };
  if (env?.COBALT_API_TOKEN) {
    const authScheme = String(env.COBALT_AUTH_SCHEME || 'Bearer').trim();
    const safeScheme = ['Bearer', 'Api-Key'].includes(authScheme) ? authScheme : 'Bearer';
    headers.Authorization = `${safeScheme} ${env.COBALT_API_TOKEN}`;
  }
  const { ok, data } = await smartFetchJson(
    endpoint.toString(),
    {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    },
    6500
  );

  if (!ok || !data || typeof data !== 'object') return null;

  if ((data.status === 'tunnel' || data.status === 'redirect') && isValidHttpUrl(data.url)) {
    const filename = String(data.filename || '');
    const audioByName = /\.(mp3|m4a|aac|ogg|wav|flac)(?:$|[?#])/i.test(filename);
    const isAudio = mediaType === 'audio' || (mediaType === 'auto' && audioByName);
    const extension = filename.match(/\.([a-z0-9]{2,5})(?:$|[?#])/i)?.[1]?.toLowerCase();
    return {
      platform,
      media_type: isAudio ? 'audio' : 'video',
      title: filename || `${platform.toUpperCase()} Media`,
      author: null,
      thumbnail: null,
      duration: null,
      downloads: [
        {
          quality: isAudio ? 'Audio' : 'Original quality',
          format: extension || (isAudio ? 'mp3' : 'mp4'),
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
        format: inferDownloadType({ ...item, url: item.url }) === 'image' ? 'jpg' : inferDownloadType({ ...item, url: item.url }) === 'audio' ? 'mp3' : 'mp4',
        type: inferDownloadType({ ...item, url: item.url }),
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
  return null;
}

export const onRequestGet = async ({ request, env }) => {
  const params = await getParams(request);
  const rawUrl = String(params.url || '').trim();
  const requestedType = String(params.type || 'auto').trim().toLowerCase();

  if (!rawUrl) {
    return errorResponse(
      'Parameter "url" wajib diisi dengan tautan media publik yang valid.',
      400
    );
  }
  if (rawUrl.length > 2048) {
    return errorResponse('URL terlalu panjang. Maksimal 2048 karakter.', 400);
  }
  if (!isValidHttpUrl(rawUrl)) {
    return errorResponse('Format URL tidak valid. Gunakan URL http:// atau https:// tanpa userinfo.', 400);
  }
  if (!['auto', 'video', 'audio'].includes(requestedType)) {
    return errorResponse('Parameter "type" harus salah satu dari: auto, video, audio.', 400);
  }

  const resolvedUrl = await resolveShortUrl(rawUrl);
  const platform = detectPlatform(resolvedUrl);
  let result = null;
  const accept = (candidate) => normalizeDownloads(candidate, requestedType);

  if (platform === 'tiktok') {
    result =
      accept(await fetchTikWM(resolvedUrl, requestedType)) ||
      (resolvedUrl !== rawUrl ? accept(await fetchTikWM(rawUrl, requestedType)) : null) ||
      accept(await fetchTikTokDirect(resolvedUrl, requestedType));
  } else if (platform === 'instagram') {
    result = accept(await fetchInstagramDirect(resolvedUrl, requestedType));
  }

  if (!result) {
    result = accept(await fetchViaCommunityApis(resolvedUrl, platform, requestedType));
  }
  if (!result) {
    result = accept(await fetchViaCobalt(resolvedUrl, platform, requestedType, env));
  }

  if (!result) {
    return errorResponse(
      'Media tidak dapat diambil dalam format yang diminta. Pastikan tautan bersifat publik, format media tersedia, dan coba kembali.',
      502,
      {
        platform,
        requested_type: requestedType,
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
