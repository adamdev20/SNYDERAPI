# SnyderAPI

Portal REST API serverless gratis di **https://api.adamsnyder.my.id** — dibangun dengan **React + Vite + Cloudflare Pages Functions**, tanpa API key, tanpa biaya, dan siap deploy tanpa drama.

---

## Tujuan & Prinsip Arsitektur

- **Modular & Easy Development:** UI terpisah menjadi komponen kecil di `src/components/`, halaman di `src/pages/`, katalog di `src/data/endpoints.js`, dan handler API di `functions/api/`.
- **Obsidian & Crimson UI:** Tema gelap-merah dengan ikon inline SVG (tanpa emoji) dan playground langsung di browser.
- **Zero-Drama Cloudflare Pages:** Menggunakan Web Standard APIs (`fetch`, `Request`, `Response`, `crypto.subtle`) sehingga tidak butuh flag kompatibilitas Node atau konfigurasi rumit.

---

## Struktur Folder

```text
snyder-api/
├── functions/
│   └── api/
│       ├── _utils.js        # Helper JSON, CORS, SHA-256, MD5 (Web Standard)
│       ├── status.js        # GET /api/status
│       ├── tools.js         # GET /api/tools?action=sha256|md5|base64|ip|uuid&text=...
│       ├── chat.js          # GET /api/chat?text=...
│       ├── music.js         # GET /api/music?title=...&style=...
│       ├── downloader.js    # GET /api/downloader?url=...
│       ├── anime.js         # GET /api/anime
│       ├── canvas.js        # GET /api/canvas?text=...&theme=...
│       └── random.js        # GET /api/random?length=...
├── public/
│   └── _redirects           # SPA routing fallback (/* /index.html 200)
├── src/
│   ├── components/          # Navbar, Footer, EndpointCard, Toast, Icons
│   ├── data/
│   │   └── endpoints.js     # Katalog CATEGORIES & ENDPOINTS
│   ├── pages/               # HomePage & EndpointsPage
│   ├── styles/
│   │   └── global.css       # Tema Obsidian & Crimson
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

---

## Cara Menambah Endpoint Baru

1. **Buat handler API** di `functions/api/nama-endpoint.js`:
   ```js
   import { jsonResponse, optionsResponse } from './_utils.js';

   export const onRequestOptions = () => optionsResponse();

   export const onRequestGet = ({ request }) => {
     const url = new URL(request.url);
     const q = url.searchParams.get('q') || 'default';
     return jsonResponse({ status: true, result: q });
   };
   ```
2. **Daftarkan ke katalog** di `src/data/endpoints.js` dengan menambahkan object baru pada array `ENDPOINTS`.

---

## Konfigurasi Deploy di Cloudflare Pages

Pada **Cloudflare Dashboard → Workers & Pages → Settings → Builds & deployments**:

| Pengaturan | Nilai |
|---|---|
| **Framework preset** | `Vite` |
| **Build command** | `npm run build` |
| **Build output directory** | `dist` |

Folder `functions/` otomatis terdeteksi oleh Cloudflare Pages dan langsung aktif pada route `/api/*`.
