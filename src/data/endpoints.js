export const CATEGORIES = [
  { id: 'All', name: 'Semua', color: '#ef4444', soft: 'rgba(239,68,68,0.15)', icon: 'grid' },
  { id: 'Downloader', name: 'Downloader', color: '#a855f7', soft: 'rgba(168,85,247,0.15)', icon: 'download' },
  { id: 'AI', name: 'AI', color: '#ef4444', soft: 'rgba(239,68,68,0.15)', icon: 'bot' },
  { id: 'Tools', name: 'Tools', color: '#f97316', soft: 'rgba(249,115,22,0.15)', icon: 'wrench' },
  { id: 'Anime', name: 'Anime', color: '#ec4899', soft: 'rgba(236,72,153,0.15)', icon: 'sparkles' },
  { id: 'Canvas', name: 'Canvas', color: '#10b981', soft: 'rgba(16,185,129,0.15)', icon: 'palette' },
  { id: 'Random', name: 'Random', color: '#eab308', soft: 'rgba(234,179,8,0.15)', icon: 'shuffle' }
];

export const ENDPOINTS = [
  {
    id: 'all-in-one-downloader',
    category: 'Downloader',
    method: 'GET',
    name: 'All In One Downloader',
    path: '/api/downloader',
    description:
      'Unduh video HD tanpa watermark, foto carousel, dan audio MP3 dari TikTok, Instagram Reels/Post, YouTube, Facebook, X/Twitter, Threads, Pinterest, dan SoundCloud.',
    params: [
      {
        name: 'url',
        type: 'url',
        required: true,
        defaultValue: 'https://vt.tiktok.com/ZS2x9a9d',
        helper: 'Tempel tautan publik TikTok, Instagram Reels/Post, YouTube, Facebook, X, atau Pinterest.'
      },
      {
        name: 'type',
        type: 'string',
        required: false,
        defaultValue: 'auto',
        options: ['auto', 'video', 'audio'],
        helper: 'Mode output media: auto (semua format), video, atau audio (MP3).'
      }
    ]
  },
  {
    id: 'ai-chat',
    category: 'AI',
    method: 'GET',
    name: 'SnyderAI Chat',
    path: '/api/chat',
    description: 'Endpoint percakapan AI cepat untuk menjawab prompt teks secara langsung.',
    params: [
      {
        name: 'text',
        type: 'string',
        required: true,
        defaultValue: 'Halo SnyderAI!',
        helper: 'Teks pertanyaan atau prompt yang ingin dikirim ke AI.'
      }
    ]
  },
  {
    id: 'ai-music',
    category: 'AI',
    method: 'GET',
    name: 'AI Music Generator',
    path: '/api/music',
    description: 'Generate metadata dan preview audio musik AI berdasarkan judul dan gaya musik.',
    params: [
      {
        name: 'title',
        type: 'string',
        required: true,
        defaultValue: 'Neon Horizon',
        helper: 'Judul lagu atau tema musik yang ingin dibuat.'
      },
      {
        name: 'style',
        type: 'string',
        required: false,
        defaultValue: 'Synthwave',
        helper: 'Genre atau nuansa musik (contoh: Synthwave, Lo-fi, Cinematic).'
      }
    ]
  },
  {
    id: 'status-health',
    category: 'Tools',
    method: 'GET',
    name: 'System Health & Uptime',
    path: '/api/status',
    description: 'Cek status operasional server, versi API, uptime, dan timestamp real-time.',
    params: []
  },
  {
    id: 'tools-utility',
    category: 'Tools',
    method: 'GET',
    name: 'Developer Utilities (Hash, Base64, IP, UUID)',
    path: '/api/tools',
    description: 'Utilitas cepat untuk hashing SHA-256/MD5, encoding Base64, cek IP client, atau generate UUID v4.',
    params: [
      {
        name: 'action',
        type: 'string',
        required: true,
        defaultValue: 'sha256',
        options: ['sha256', 'md5', 'base64', 'ip', 'uuid'],
        helper: 'Pilih mode utilitas: sha256, md5, base64, ip, atau uuid.'
      },
      {
        name: 'text',
        type: 'string',
        required: false,
        defaultValue: 'SnyderAPI',
        helper: 'Teks input yang akan diproses (dipakai untuk sha256, md5, dan base64).'
      }
    ]
  },
  {
    id: 'anime-quote',
    category: 'Anime',
    method: 'GET',
    name: 'Random Anime Quote',
    path: '/api/anime',
    description: 'Ambil kutipan ikonik acak dari berbagai serial anime populer.',
    params: []
  },
  {
    id: 'canvas-banner',
    category: 'Canvas',
    method: 'GET',
    name: 'Banner Card Generator',
    path: '/api/canvas',
    description: 'Konfigurasi kartu banner dinamis (1200x630) dengan pilihan tema visual.',
    params: [
      {
        name: 'text',
        type: 'string',
        required: true,
        defaultValue: 'SnyderAPI',
        helper: 'Teks utama yang ditampilkan pada banner.'
      },
      {
        name: 'theme',
        type: 'string',
        required: false,
        defaultValue: 'crimson',
        options: ['crimson', 'obsidian', 'neon', 'minimal'],
        helper: 'Tema warna kartu banner.'
      }
    ]
  },
  {
    id: 'random-hex',
    category: 'Random',
    method: 'GET',
    name: 'Secure Random Hex Token',
    path: '/api/random',
    description: 'Generate string hex kriptografis acak dengan panjang karakter kustom (4–128).',
    params: [
      {
        name: 'length',
        type: 'number',
        required: false,
        defaultValue: '24',
        helper: 'Panjang karakter output (minimal 4, maksimal 128).'
      }
    ]
  }
];
