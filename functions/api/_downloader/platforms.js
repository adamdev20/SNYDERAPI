// Platform yang didukung. Tambah platform baru = tambah 1 entri di sini + provider yang mendukungnya.
export const PLATFORMS = {
  tiktok: { domains: ['tiktok.com'], shortHosts: ['vt.tiktok.com', 'vm.tiktok.com'], shortPaths: ['/t/'] },
  instagram: { domains: ['instagram.com', 'instagr.am'], shortHosts: ['instagr.am'], shortPaths: ['/share/'] },
  youtube: { domains: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'], shortHosts: [], shortPaths: [] },
  facebook: { domains: ['facebook.com', 'fb.watch', 'fb.com', 'fb.me'], shortHosts: ['fb.watch', 'fb.me'], shortPaths: ['/share/'] }
};

export const SUPPORTED = Object.keys(PLATFORMS);

const hostMatches = (host, domain) => host === domain || host.endsWith(`.${domain}`);

/** Deteksi berdasarkan hostname (bukan substring) agar "nottiktok.com" tidak lolos. */
export function detectPlatform(rawUrl) {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    return SUPPORTED.find((name) => PLATFORMS[name].domains.some((d) => hostMatches(host, d))) || null;
  } catch {
    return null;
  }
}

function needsResolve(url, platform) {
  const cfg = PLATFORMS[platform];
  return cfg.shortHosts.includes(url.hostname.toLowerCase()) || cfg.shortPaths.some((p) => url.pathname.startsWith(p));
}

/** Buang parameter tracking pada link canonical. */
export function cleanUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    const host = u.hostname.toLowerCase();
    const keep =
      (hostMatches(host, 'tiktok.com') && /\/(video|photo)\//.test(u.pathname)) ||
      (hostMatches(host, 'instagram.com') && /\/(reel|reels|p|tv)\//.test(u.pathname));
    return keep ? `${u.origin}${u.pathname}` : u.toString();
  } catch {
    return rawUrl;
  }
}

/** Ikuti redirect HANYA untuk host short-link yang di-whitelist. Gagal → pakai URL asli. */
export async function resolveUrl(rawUrl, platform, timeout = 6000) {
  const url = new URL(rawUrl);
  if (!needsResolve(url, platform)) return cleanUrl(rawUrl);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(rawUrl, { redirect: 'follow', signal: ctrl.signal });
    if (res?.url && detectPlatform(res.url)) return cleanUrl(res.url);
  } catch {
    /* pakai URL asli */
  } finally {
    clearTimeout(timer);
  }
  return cleanUrl(rawUrl);
}
