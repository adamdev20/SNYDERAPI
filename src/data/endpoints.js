export const CATEGORIES = [
  { id: 'All', name: 'Semua', color: '#ef4444', soft: 'rgba(239,68,68,0.15)', icon: 'grid' },
  { id: 'Tools', name: 'Tools', color: '#f97316', soft: 'rgba(249,115,22,0.15)', icon: 'wrench' },
  { id: 'AI', name: 'AI', color: '#ef4444', soft: 'rgba(239,68,68,0.15)', icon: 'bot' },
  { id: 'Downloader', name: 'Downloader', color: '#a855f7', soft: 'rgba(168,85,247,0.15)', icon: 'download' },
  { id: 'Anime', name: 'Anime', color: '#ec4899', soft: 'rgba(236,72,153,0.15)', icon: 'sparkles' },
  { id: 'Canvas', name: 'Canvas', color: '#10b981', soft: 'rgba(16,185,129,0.15)', icon: 'palette' },
  { id: 'Random', name: 'Random', color: '#eab308', soft: 'rgba(234,179,8,0.15)', icon: 'shuffle' }
];

export const ENDPOINTS = [
  {
    id: 'status-health',
    category: 'Tools',
    method: 'GET',
    name: 'System Health & Uptime',
    path: '/api/status',
    description: 'Menampilkan status operasional layanan, versi API, waktu aktif, dan timestamp server secara real-time.',
    params: []
  },
  {
    id: 'api-docs',
    category: 'Tools',
    method: 'GET',
    name: 'OpenAPI Specification',
    path: '/api/docs',
    description: 'Spesifikasi OpenAPI 3.0 (JSON) yang dibangun otomatis dari semua endpoint, termasuk parameter dan rate limit.',
    params: []
  },
  {
    id: 'tools-utility',
    category: 'Tools',
    method: 'GET',
    name: 'Developer Utilities (Hash, Base64, IP, UUID)',
    path: '/api/tools',
    description: 'Kumpulan utilitas pemrosesan data untuk hashing SHA-256 dan MD5, encoding Base64, deteksi alamat IP, serta pembuatan UUID v4.',
    params: [
      {
        name: 'action',
        type: 'string',
        required: true,
        defaultValue: 'sha256',
        options: ['sha256', 'md5', 'base64', 'ip', 'uuid'],
        helper: 'Pilih jenis utilitas yang dijalankan: sha256, md5, base64, ip, atau uuid.'
      },
      {
        name: 'text',
        type: 'string',
        required: false,
        defaultValue: 'SnyderAPI',
        helper: 'Teks masukan untuk diproses pada mode sha256, md5, dan base64.'
      }
    ]
  },
  {
    id: 'ai-chat',
    category: 'AI',
    method: 'GET',
    name: 'SnyderAI Chat',
    path: '/api/chat',
    description: 'Chat AI berbasis Cloudflare Workers AI. Field mode bernilai "ai" bila model aktif, atau "demo" bila fallback. Batas 20 request/menit.',
    params: [
      {
        name: 'text',
        type: 'string',
        required: true,
        defaultValue: 'Halo SnyderAI!',
        helper: 'Teks pertanyaan atau prompt yang dikirimkan ke sistem.'
      }
    ]
  },
  {
    id: 'ai-music',
    category: 'AI',
    method: 'GET',
    name: 'AI Music Generator',
    path: '/api/music',
    description: 'Metadata komposisi musik (mode demo: belum menghasilkan audio, audio_url bernilai null).',
    params: [
      {
        name: 'title',
        type: 'string',
        required: true,
        defaultValue: 'Neon Horizon',
        helper: 'Judul atau tema utama komposisi musik.'
      },
      {
        name: 'style',
        type: 'string',
        required: false,
        defaultValue: 'Synthwave',
        helper: 'Gaya atau genre musik (misalnya: Synthwave, Lo-fi, Cinematic).'
      }
    ]
  },
  {
    id: 'all-in-one-downloader',
    category: 'Downloader',
    method: 'GET',
    name: 'All In One Downloader',
    path: '/api/downloader',
    description:
      'Mengekstrak tautan unduhan video, gambar, dan audio dari berbagai platform publik seperti TikTok, Instagram Reels/Post, YouTube, Facebook, X/Twitter, Threads, Pinterest, dan SoundCloud.',
    params: [
      {
        name: 'url',
        type: 'url',
        required: true,
        defaultValue: 'https://vt.tiktok.com/ZS2x9a9d',
        helper: 'Masukkan URL media publik yang ingin diambil tautan unduhannya.'
      },
      {
        name: 'type',
        type: 'string',
        required: false,
        defaultValue: 'auto',
        options: ['auto', 'video', 'audio'],
        helper: 'Filter jenis berkas keluaran: auto (semua tersedia), video, atau audio.'
      }
    ]
  },
  {
    id: 'anime-quote',
    category: 'Anime',
    method: 'GET',
    name: 'Random Anime Quote',
    path: '/api/anime',
    description: 'Mengambil kutipan acak anime. Bisa difilter berdasarkan judul.',
    params: [
      {
        name: 'anime',
        type: 'string',
        required: false,
        defaultValue: '',
        helper: 'Filter judul (opsional), contoh: naruto, one piece.'
      }
    ]
  },
  {
    id: 'canvas-banner',
    category: 'Canvas',
    method: 'GET',
    name: 'Banner Card Generator',
    path: '/api/canvas',
    description: 'Banner 1200x630 dengan 4 tema. Kembalikan konfigurasi JSON atau gambar SVG siap pakai.',
    params: [
      {
        name: 'text',
        type: 'string',
        required: true,
        defaultValue: 'SnyderAPI',
        helper: 'Teks utama yang ditampilkan pada kartu banner.'
      },
      {
        name: 'theme',
        type: 'string',
        required: false,
        defaultValue: 'crimson',
        options: ['crimson', 'obsidian', 'neon', 'minimal'],
        helper: 'Pilihan skema warna banner.'
      },
      {
        name: 'format',
        type: 'string',
        required: false,
        defaultValue: 'json',
        options: ['json', 'svg'],
        helper: 'svg mengembalikan gambar banner langsung — lihat lewat tombol "Buka ↗".'
      }
    ]
  },
  {
    id: 'random-hex',
    category: 'Random',
    method: 'GET',
    name: 'Secure Random Hex Token',
    path: '/api/random',
    description: 'Menghasilkan string heksadesimal acak secara kriptografis dengan panjang karakter antara 4 hingga 128.',
    params: [
      {
        name: 'length',
        type: 'number',
        required: false,
        defaultValue: '24',
        helper: 'Jumlah karakter hex yang dihasilkan (minimal 4, maksimal 128).'
      }
    ]
  }
];
