import { httpJson, makeResult, download } from '../core.js';

const abs = (u) => (!u ? null : u.startsWith('//') ? `https:${u}` : u.startsWith('/') ? `https://www.tikwm.com${u}` : u);

export default {
  id: 'tikwm',
  platforms: ['tiktok'],
  async run({ url, timeout }) {
    const { ok, data } = await httpJson('https://www.tikwm.com/api/', {
      method: 'POST',
      timeout,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', Referer: 'https://www.tikwm.com/' },
      body: new URLSearchParams({ url, hd: '1' }).toString()
    });
    const d = data?.data;
    if (!ok || data?.code !== 0 || !d) return null;

    const isSlides = Array.isArray(d.images) && d.images.length > 0;
    const downloads = isSlides
      ? d.images.map((img, i) => download('image', `Slide ${i + 1}`, abs(img)))
      : [
          download('video', 'HD (tanpa watermark)', abs(d.hdplay)),
          download('video', 'SD (tanpa watermark)', abs(d.play)),
          download('video', 'Dengan watermark', abs(d.wmplay))
        ];
    downloads.push(download('audio', 'Audio asli', abs(d.music || d.music_info?.play)));

    return makeResult({
      platform: 'tiktok',
      mediaType: isSlides ? 'slideshow' : 'video',
      title: d.title,
      author: { name: d.author?.nickname || null, username: d.author?.unique_id ? `@${d.author.unique_id}` : null, avatar: abs(d.author?.avatar) },
      thumbnail: abs(d.cover || d.origin_cover),
      duration: d.duration,
      stats: { plays: d.play_count ?? null, likes: d.digg_count ?? null, comments: d.comment_count ?? null, shares: d.share_count ?? null },
      downloads
    });
  }
};
