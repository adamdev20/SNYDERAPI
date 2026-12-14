export const CATEGORIES = [
  { id: 'All', name: 'Semua', color: '#ef4444', soft: 'rgba(239,68,68,0.15)', icon: 'grid' },
  { id: 'AI', name: 'AI', color: '#ef4444', soft: 'rgba(239,68,68,0.15)', icon: 'bot' },
  { id: 'Tools', name: 'Tools', color: '#f97316', soft: 'rgba(249,115,22,0.15)', icon: 'wrench' },
  { id: 'Downloader', name: 'Downloader', color: '#a855f7', soft: 'rgba(168,85,247,0.15)', icon: 'download' },
  { id: 'Anime', name: 'Anime', color: '#ec4899', soft: 'rgba(236,72,153,0.15)', icon: 'sparkles' },
  { id: 'Canvas', name: 'Canvas', color: '#10b981', soft: 'rgba(16,185,129,0.15)', icon: 'palette' },
  { id: 'Random', name: 'Random', color: '#eab308', soft: 'rgba(234,179,8,0.15)', icon: 'shuffle' }
];

export const ENDPOINTS = [
  {
    id: 'chat-ai',
    category: 'AI',
    method: 'GET',
    name: 'Snyder Chat AI',
    path: '/api/chat',
    requiresKey: false,
    description: 'Model AI cepat untuk menjawab pertanyaan, saran kode, atau obrolan umum.',
    params: [
      {
        name: 'text',
        type: 'string',
        required: true,
        defaultValue: 'Halo SnyderAI',
        helper: 'Teks prompt atau pertanyaan yang ingin dikirim ke model.'
      }
    ]
  },
  {
    id: 'music-gen',
    category: 'AI',
    method: 'GET',
    name: 'Suno AI Music Generator',
    path: '/api/music',
    requiresKey: true,
    description: 'Generate judul, style, lirik, dan URL audio otomatis berdasarkan prompt.',
    params: [
      { name: 'title', type: 'string', required: true, defaultValue: 'Neon Horizon', helper: 'Judul lagu yang akan dibuat.' },
      { name: 'style', type: 'string', required: false, defaultValue: 'Synthwave Cyberpunk', helper: 'Genre atau gaya musik.' }
    ]
  },
  {
    id: 'tool-sha256',
    category: 'Tools',
    method: 'GET',
    name: 'SHA-256 Hash Generator',
    path: '/api/tools',
    requiresKey: false,
    description: 'Enkripsi teks menjadi hash SHA-256 secara instan di edge server.',
    params: [
      { name: 'action', type: 'string', required: true, defaultValue: 'sha256', helper: 'Aksi tool: sha256, md5, base64, ip, uuid.' },
      { name: 'text', type: 'string', required: true, defaultValue: 'SnyderAPI', helper: 'Input teks yang akan diproses.' }
    ]
  },
  {
    id: 'tool-md5',
    category: 'Tools',
    method: 'GET',
    name: 'MD5 Hash Generator',
    path: '/api/tools',
    requiresKey: false,
    description: 'Konversi teks ke checksum MD5 32 karakter.',
    params: [
      { name: 'action', type: 'string', required: true, defaultValue: 'md5', helper: 'Aksi hash MD5.' },
      { name: 'text', type: 'string', required: true, defaultValue: 'SnyderAPI', helper: 'Teks input.' }
    ]
  },
  {
    id: 'tool-base64',
    category: 'Tools',
    method: 'GET',
    name: 'Base64 Encoder',
    path: '/api/tools',
    requiresKey: false,
    description: 'Encode teks menjadi format Base64 standar.',
    params: [
      { name: 'action', type: 'string', required: true, defaultValue: 'base64', helper: 'Aksi encode base64.' },
      { name: 'text', type: 'string', required: true, defaultValue: 'Hello SnyderAPI', helper: 'Teks yang di-encode.' }
    ]
  },
  {
    id: 'tool-ip',
    category: 'Tools',
    method: 'GET',
    name: 'IP & Header Inspector',
    path: '/api/tools',
    requiresKey: false,
    description: 'Cek IP publik pemanggil, User-Agent, dan region edge.',
    params: [
      { name: 'action', type: 'string', required: true, defaultValue: 'ip', helper: 'Inspeksi header request.' }
    ]
  },
  {
    id: 'tool-uuid',
    category: 'Tools',
    method: 'GET',
    name: 'UUID v4 Generator',
    path: '/api/tools',
    requiresKey: false,
    description: 'Buat UUID v4 unik untuk ID transaksi, user, atau sesi.',
    params: [
      { name: 'action', type: 'string', required: true, defaultValue: 'uuid', helper: 'Generate UUID v4.' }
    ]
  },
  {
    id: 'dl-universal',
    category: 'Downloader',
    method: 'GET',
    name: 'Universal Media Downloader',
    path: '/api/downloader',
    requiresKey: false,
    description: 'Unduh metadata video, audio, atau reels dari TikTok, Instagram, YouTube, Facebook.',
    params: [
      { name: 'url', type: 'string', required: true, defaultValue: 'https://vt.tiktok.com/ZS2x9a9d', helper: 'URL media video/reels dari platform social media.' }
    ]
  },
  {
    id: 'anime-quote',
    category: 'Anime',
    method: 'GET',
    name: 'Random Anime Quote',
    path: '/api/anime',
    requiresKey: false,
    description: 'Dapatkan quote anime legendaris secara acak dalam format JSON.',
    params: []
  },
  {
    id: 'canvas-gen',
    category: 'Canvas',
    method: 'GET',
    name: 'Canvas Card Generator',
    path: '/api/canvas',
    requiresKey: false,
    description: 'Buat konfigurasi kartu/gradient canvas dinamis berdasarkan teks dan tema.',
    params: [
      { name: 'text', type: 'string', required: true, defaultValue: 'SnyderAPI', helper: 'Teks utama pada canvas.' },
      { name: 'theme', type: 'string', required: false, defaultValue: 'crimson', helper: 'Tema warna: crimson, obsidian, ember.' }
    ]
  },
  {
    id: 'random-string',
    category: 'Random',
    method: 'GET',
    name: 'Random Token & String',
    path: '/api/random',
    requiresKey: false,
    description: 'Generate string acak aman untuk token, nonce, atau password.',
    params: [
      { name: 'length', type: 'number', required: false, defaultValue: '24', helper: 'Panjang string (4 - 128).' }
    ]
  },
  {
    id: 'status-health',
    category: 'Tools',
    method: 'GET',
    name: 'System Health & Uptime',
    path: '/api/status',
    requiresKey: false,
    description: 'Cek status server, versi API, uptime, dan timestamp real-time.',
    params: []
  }
];
