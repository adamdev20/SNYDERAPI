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
    description: 'Layanan pemrosesan teks berbasis AI untuk menjawab pertanyaan atau merespons instruksi secara langsung.',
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
    description: 'Menghasilkan metadata dan informasi komposisi musik AI berdasarkan judul serta genre yang ditentukan.',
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
    id: 'downloader-tiktok',
    category: 'Downloader',
    method: 'GET',
    name: 'TikTok Downloader',
    path: '/api/downloader/tiktok',
    description: 'Mengambil video, slideshow, dan audio dari tautan TikTok publik lewat beberapa provider dengan retry dan fallback otomatis (TikWM, Cobalt).',
    params: [
      {
        name: 'url',
        type: 'url',
        required: true,
        defaultValue: 'https://www.tiktok.com/@username/video/1234567890123456789',
        helper: 'Hanya menerima URL video atau konten TikTok publik, termasuk tautan pendek TikTok.'
      },
      {
        name: 'type',
        type: 'string',
        required: false,
        defaultValue: 'auto',
        options: ['auto', 'video', 'audio'],
        helper: 'Filter jenis berkas: auto, video, atau audio.'
      }
    ]
  },
  {
    id: 'downloader-instagram',
    category: 'Downloader',
    method: 'GET',
    name: 'Instagram Reels Downloader',
    path: '/api/downloader/instagram',
    description: 'Mengambil media Reel, Post, dan carousel Instagram publik lewat beberapa provider dengan fallback otomatis (Cobalt, EasyDown, embed publik).',
    params: [
      {
        name: 'url',
        type: 'url',
        required: true,
        defaultValue: 'https://www.instagram.com/reel/SHORTCODE/',
        helper: 'Hanya menerima URL Instagram publik dengan format /reel/, /reels/, /p/, atau /tv/.'
      },
      {
        name: 'type',
        type: 'string',
        required: false,
        defaultValue: 'auto',
        options: ['auto', 'video', 'image'],
        helper: 'Filter media yang dikembalikan: auto, video, atau image.'
      }
    ]
  },
  {
    id: 'anime-quote',
    category: 'Anime',
    method: 'GET',
    name: 'Random Anime Quote',
    path: '/api/anime',
    description: 'Mengambil kutipan acak beserta informasi karakter dan judul serial anime.',
    params: []
  },
  {
    id: 'canvas-banner',
    category: 'Canvas',
    method: 'GET',
    name: 'Banner Card Generator',
    path: '/api/canvas',
    description: 'Menghasilkan konfigurasi kartu banner berukuran 1200x630 dengan berbagai pilihan tema warna.',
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
