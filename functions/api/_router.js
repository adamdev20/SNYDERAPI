/** Shared route rules for the Cloudflare Worker and the Vite development adapter. */
export function getApiSlug(pathname) {
  if (pathname === '/api' || pathname === '/api/') return '';
  if (!pathname.startsWith('/api/')) return null;
  return pathname.slice('/api/'.length).replace(/\/+$/, '');
}

export function resolveApiHandler(mod, method) {
  const normalizedMethod = String(method || 'GET').toUpperCase();

  if (normalizedMethod === 'OPTIONS') {
    return mod?.onRequestOptions || mod?.onRequest || null;
  }
  if (normalizedMethod === 'GET') {
    return mod?.onRequestGet || mod?.onRequest || null;
  }
  if (normalizedMethod === 'POST') {
    return mod?.onRequestPost || mod?.onRequest || null;
  }
  return null;
}
