export const CATEGORIES = [
  { id: 'All', name: 'Semua', icon: 'grid', color: '#ef4444', soft: 'rgba(239,68,68,0.15)' },
  { id: 'AI', name: 'AI', icon: 'bot', color: '#ef4444', soft: 'rgba(239,68,68,0.15)' },
  { id: 'Tools', name: 'Tools', icon: 'wrench', color: '#f97316', soft: 'rgba(249,115,22,0.15)' },
  { id: 'Downloader', name: 'Downloader', icon: 'download', color: '#a855f7', soft: 'rgba(168,85,247,0.15)' },
  { id: 'Anime', name: 'Anime', icon: 'sparkles', color: '#ec4899', soft: 'rgba(236,72,153,0.15)' },
  { id: 'Canvas', name: 'Canvas', icon: 'palette', color: '#10b981', soft: 'rgba(16,185,129,0.15)' },
  { id: 'Random', name: 'Random', icon: 'shuffle', color: '#eab308', soft: 'rgba(234,179,8,0.15)' }
];

export const ENDPOINTS = [
  { id: 'chat-ai', category: 'AI', method: 'GET', name: 'Snyder Chat AI', path: '/api/chat', description: 'Model AI cepat untuk menjawab pertanyaan.', params: [{ name: 'text', type: 'string', defaultValue: 'Halo SnyderAI', helper: 'Teks prompt.' }] },
  { id: 'music-gen', category: 'AI', method: 'GET', name: 'Suno AI Music', path: '/api/music', description: 'Generate info lagu dan audio URL.', params: [{ name: 'title', type: 'string', defaultValue: 'Neon Horizon', helper: 'Judul lagu.' }, { name: 'style', type: 'string', defaultValue: 'Synthwave', helper: 'Genre musik.' }] },
  { id: 'tool-sha256', category: 'Tools', method: 'GET', name: 'SHA-256 Hash', path: '/api/tools', description: 'Hash SHA-256 instan.', params: [{ name: 'action', type: 'string', defaultValue: 'sha256', helper: 'Aksi tool.' }, { name: 'text', type: 'string', defaultValue: 'SnyderAPI', helper: 'Input teks.' }] },
  { id: 'tool-base64', category: 'Tools', method: 'GET', name: 'Base64 Encoder', path: '/api/tools', description: 'Encode teks ke Base64.', params: [{ name: 'action', type: 'string', defaultValue: 'base64', helper: 'Aksi encode.' }, { name: 'text', type: 'string', defaultValue: 'Hello SnyderAPI', helper: 'Teks input.' }] },
  { id: 'dl-universal', category: 'Downloader', method: 'GET', name: 'Universal Downloader', path: '/api/downloader', description: 'Ambil metadata media dari URL.', params: [{ name: 'url', type: 'string', defaultValue: 'https://vt.tiktok.com/ZS2x9a9d', helper: 'URL media.' }] },
  { id: 'anime-quote', category: 'Anime', method: 'GET', name: 'Random Anime Quote', path: '/api/anime', description: 'Quote anime acak.', params: [] },
  { id: 'canvas-gen', category: 'Canvas', method: 'GET', name: 'Canvas Card Generator', path: '/api/canvas', description: 'Konfigurasi kartu canvas dinamis.', params: [{ name: 'text', type: 'string', defaultValue: 'SnyderAPI', helper: 'Teks utama.' }, { name: 'theme', type: 'string', defaultValue: 'crimson', helper: 'Tema warna.' }] },
  { id: 'random-string', category: 'Random', method: 'GET', name: 'Random Token', path: '/api/random', description: 'Generate string acak aman.', params: [{ name: 'length', type: 'string', defaultValue: '24', helper: 'Panjang string.' }] },
  { id: 'status-health', category: 'Tools', method: 'GET', name: 'System Health', path: '/api/status', description: 'Cek status server dan uptime.', params: [] }
];