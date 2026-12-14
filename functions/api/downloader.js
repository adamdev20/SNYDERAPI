import { jsonResponse, errorResponse, optionsResponse, getParams, fetchJson } from './_utils.js';

export const onRequestOptions = () => optionsResponse();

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

function isValidHttpUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

async function fetchTikTok(targetUrl, mediaType) {
  const apiUrl = `https://www.tikwm.com/api/?url=${encodeURIComponent(targetUrl)}&hd=1`;
  const { ok, data } = await fetchJson(apiUrl, { method: 'GET' }, 9000);

  if (!ok || !data || data.code !== 0 || !data.data) {
    return null;
  }

  const d = data.data;
  const downloads = [];

  if (Array.isArray(d.images) && d.images.length > 0) {
    d.images.forEach((imgUrl, idx) => {
      downloads.push({
        quality: `Slide ${idx + 1}`,
        format: 'jpg',
        type: 'image',
        url: imgUrl
      });
    });
  } else {
    if (mediaType !== 'audio') {
      if (d.hdplay) {
        downloads.push({
          quality: 'HD No Watermark',
          format: 'mp4',
          type: 'video',
          url: d.hdplay
        });
      }
      if (d.play) {
        downloads.push({
          quality: 'SD No Watermark',
          format: 'mp4',
          type: 'video',
          url: d.play
        });
      }
      if (d.wmplay) {
        downloads.push({
          quality: 'With Watermark',
          format: 'mp4',
          type: 'video',
          url: d.wmplay
        });
      }
    }
  }

  const audioUrl = d.music || d.music_info?.play;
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
      avatar: d.author?.avatar || null
    },
    thumbnail: d.cover || d.origin_cover || null,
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
    try {
      const { ok, data } = await fetchJson(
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
    } catch {
      // Lanjut ke instance cadangan berikutnya
    }
  }

  return null;
}

async function fetchViaSaveVreden(targetUrl, platform, mediaType) {
  let apiEndpoint = null;
  if (platform === 'instagram') {
    apiEndpoint = `https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(targetUrl)}`;
  } else if (platform === 'facebook') {
    apiEndpoint = `https://api.vreden.my.id/api/fbdl?url=${encodeURIComponent(targetUrl)}`;
  } else if (platform === 'twitter') {
    apiEndpoint = `https://api.vreden.my.id/api/twitter?url=${encodeURIComponent(targetUrl)}`;
  } else if (platform === 'youtube') {
    const route = mediaType === 'audio' ? 'ytmp3' : 'ytmp4';
    apiEndpoint = `https://api.vreden.my.id/api/${route}?url=${encodeURIComponent(targetUrl)}`;
  }

  if (!apiEndpoint) return null;

  try {
    const { ok, data } = await fetchJson(apiEndpoint, { method: 'GET' }, 8500);
    if (!ok || !data || !data.result) return null;

    const r = data.result;
    const downloads = [];

    if (Array.isArray(r.data)) {
      r.data.forEach((item, idx) => {
        if (item?.url) {
          downloads.push({
            quality: item.quality || `Media ${idx + 1}`,
            format: item.type === 'image' ? 'jpg' : 'mp4',
            type: item.type || 'video',
            url: item.url
          });
        }
      });
    } else if (r.download?.url || r.url || r.hd || r.sd) {
      if (r.hd) downloads.push({ quality: 'HD', format: 'mp4', type: 'video', url: r.hd });
      if (r.sd) downloads.push({ quality: 'SD', format: 'mp4', type: 'video', url: r.sd });
      const single = r.download?.url || r.url;
      if (single && downloads.length === 0) {
        downloads.push({
          quality: r.download?.quality || (mediaType === 'audio' ? 'Audio MP3' : 'HD'),
          format: mediaType === 'audio' ? 'mp3' : 'mp4',
          type: mediaType === 'audio' ? 'audio' : 'video',
          url: single
        });
      }
    }

    if (downloads.length === 0) return null;

    return {
      platform,
      media_type: mediaType === 'audio' ? 'audio' : 'video',
      title: r.metadata?.title || r.title || `${platform.toUpperCase()} Media`,
      author: r.metadata?.author ? { name: r.metadata.author } : null,
      thumbnail: r.metadata?.thumbnail || r.thumbnail || null,
      duration: r.metadata?.duration || null,
      downloads
    };
  } catch {
    return null;
  }
}

export const onRequestGet = async ({ request }) => {
  const params = await getParams(request);
  const targetUrl = (params.url || '').trim();
  const mediaType = ['auto', 'video', 'audio'].includes((params.type || '').toLowerCase())
    ? params.type.toLowerCase()
    : 'auto';

  if (!targetUrl) {
    return errorResponse(
      'Parameter "url" wajib diisi (contoh: link TikTok, Instagram Reels/Post, YouTube, Facebook, X/Twitter).',
      400
    );
  }

  if (!isValidHttpUrl(targetUrl)) {
    return errorResponse('Format URL tidak valid. Pastikan diawali http:// atau https://', 400);
  }

  const platform = detectPlatform(targetUrl);
  let result = null;

  if (platform === 'tiktok') {
    result = await fetchTikTok(targetUrl, mediaType);
  }

  if (!result) {
    result = await fetchViaCobalt(targetUrl, platform, mediaType);
  }

  if (!result) {
    result = await fetchViaSaveVreden(targetUrl, platform, mediaType);
  }

  if (!result) {
    return errorResponse(
      'Media tidak dapat diambil saat ini. Pastikan tautan bersifat publik dan coba lagi.',
      502,
      {
        platform,
        source_url: targetUrl,
        supported_platforms: [
          'TikTok (Video No Watermark, HD, Slideshow, Audio)',
          'Instagram (Reels, Post, Carousel, Audio)',
          'YouTube (Shorts & Video)',
          'Facebook (Reels & Video)',
          'X / Twitter',
          'Threads',
          'Pinterest',
          'SoundCloud'
        ]
      }
    );
  }

  return jsonResponse({
    status: true,
    service: 'All In One Downloader',
    source_url: targetUrl,
    ...result
  });
};

export const onRequestPost = onRequestGet;
