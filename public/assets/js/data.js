export const CATEGORIES = [
  { id: 'All', name: 'All', icon: '⚡' },
  { id: 'AI', name: 'AI', icon: '🤖' },
  { id: 'Tools', name: 'Tools', icon: '🛠️' },
  { id: 'Downloader', name: 'Downloader', icon: '⬇️' },
  { id: 'Anime', name: 'Anime', icon: '🌸' },
  { id: 'Canvas', name: 'Canvas', icon: '🎨' },
  { id: 'Random', name: 'Random', icon: '🎲' }
];

export const ENDPOINTS = [
  {
    id: 'chat-ai', category: 'AI', method: 'GET', name: 'Snyder Chat AI',
    path: '/api/chat', requiresKey: false,
    description: 'Model AI cepat untuk menjawab pertanyaan, saran kode, atau obrolan umum.',
    params: [{ name: 'text', placeholder: 'Halo SnyderAI, apa kabar?' }],
    sample: { status: true, model: "snyder-fast-v2", result: "Halo! Saya SnyderAI..." }
  },
  {
    id: 'music-gen', category: 'AI', method: 'GET', name: 'Suno AI Music Generator',
    path: '/api/music', requiresKey: false,
    description: 'Generate judul, style, lirik, dan URL audio otomatis berdasarkan prompt.',
    params: [
      { name: 'title', placeholder: 'Neon Horizon' },
      { name: 'style', placeholder: 'Synthwave Cyberpunk' }
    ],
    sample: { status: true, task_id: "suno_ab12cd34ef", status_task: "completed" }
  },
  {
    id: 'tool-sha256', category: 'Tools', method: 'GET', name: 'SHA-256 Hash Generator',
    path: '/api/tools', requiresKey: false,
    description: 'Enkripsi teks menjadi hash SHA-256 secara instan di edge server.',
    params: [
      { name: 'action', placeholder: 'sha256', defaultValue: 'sha256' },
      { name: 'text', placeholder: 'SnyderAPI' }
    ],
    sample: { status: true, tool: "sha256", result: { hash: "a1b2c3..." } }
  },
  {
    id: 'tool-md5', category: 'Tools', method: 'GET', name: 'MD5 Hash Generator',
    path: '/api/tools', requiresKey: false,
    description: 'Konversi teks ke checksum MD5 32 karakter.',
    params: [
      { name: 'action', placeholder: 'md5', defaultValue: 'md5' },
      { name: 'text', placeholder: 'SnyderAPI' }
    ],
    sample: { status: true, tool: "md5" }
  },
  {
    id: 'tool-base64', category: 'Tools', method: 'GET', name: 'Base64 Encoder',
    path: '/api/tools', requiresKey: false,
    description: 'Encode teks menjadi format Base64 standar.',
    params: [
      { name: 'action', placeholder: 'base64', defaultValue: 'base64' },
      { name: 'text', placeholder: 'Hello SnyderAPI' }
    ],
    sample: { status: true, tool: "base64" }
  },
  {
    id: 'tool-ip', category: 'Tools', method: 'GET', name: 'IP & Header Inspector',
    path: '/api/tools', requiresKey: false,
    description: 'Cek IP publik pemanggil, User-Agent, dan region edge.',
    params: [{ name: 'action', placeholder: 'ip', defaultValue: 'ip' }],
    sample: { status: true, tool: "ip", result: { ip: "103.x.x.x", region: "ID" } }
  },
  {
    id: 'tool-uuid', category: 'Tools', method: 'GET', name: 'UUID v4 Generator',
    path: '/api/tools', requiresKey: false,
    description: 'Buat UUID v4 unik untuk ID transaksi, user, atau sesi.',
    params: [{ name: 'action', placeholder: 'uuid', defaultValue: 'uuid' }],
    sample: { status: true, tool: "uuid", result: { uuid: "550e8400-e29b-41d4-a716-446655440000" } }
  },
  {
    id: 'dl-universal', category: 'Downloader', method: 'GET', name: 'Universal Media Info',
    path: '/api/downloader', requiresKey: false,
    description: 'Ambil metadata video/gambar dari URL publik.',
    params: [{ name: 'url', placeholder: 'https://tiktok.com/@user/video/123' }],
    sample: { status: true, platform: "tiktok", resolution: "1080p HD" }
  },
  {
    id: 'anime-quote', category: 'Anime', method: 'GET', name: 'Random Anime Quote',
    path: '/api/anime', requiresKey: false,
    description: 'Dapatkan quote anime legendaris secara acak.',
    params: [],
    sample: { status: true, result: { anime: "One Piece", quote: "Kebebasan..." } }
  },
  {
    id: 'status-health', category: 'Tools', method: 'GET', name: 'System Health & Uptime',
    path: '/api/status', requiresKey: false,
    description: 'Cek status server, versi API, uptime, dan timestamp real-time.',
    params: [],
    sample: { status: true, service: "SnyderAPI", operational: true }
  }
];