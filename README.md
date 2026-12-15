# SnyderAPI

Portal REST API serverless gratis di **https://api.adamsnyder.my.id** — dibangun dengan **React + Vite + Cloudflare Workers & Static Assets**, modular dan siap ditambah fitur baru kapan saja.

---

## Struktur Folder

```text
snyder-api/
├── worker/
│   └── index.js             # Entrypoint Cloudflare Worker (router /api/* & SPA fallback)
├── functions/
│   └── api/
│       ├── index.js         # Pusat registrasi semua route API (1 baris per fitur)
│       ├── _utils.js        # Helper JSON, CORS, getParams, fetchJson, SHA-256, MD5
│       ├── _router.js       # Aturan routing bersama untuk Worker & Vite dev
│       ├── _template.js     # Template boilerplate untuk fitur baru
│       ├── status.js        # GET /api/status
│       ├── tools.js         # GET /api/tools?action=sha256|md5|base64|ip|uuid&text=...
│       ├── chat.js          # GET /api/chat?text=...
│       ├── music.js         # GET /api/music?title=...&style=...
│       ├── downloader.js    # GET/POST /api/downloader?url=...
│       ├── anime.js         # GET /api/anime
│       ├── canvas.js        # GET /api/canvas?text=...&theme=...
│       └── random.js        # GET /api/random?length=...
├── src/
│   ├── components/          # Navbar, Footer, EndpointCard, Toast, Icons
│   ├── data/
│   │   └── endpoints.js     # Katalog CATEGORIES & ENDPOINTS untuk UI Playground
│   ├── pages/               # HomePage & EndpointsPage
│   ├── styles/
│   │   └── global.css       # Tema Obsidian & Crimson
│   ├── App.jsx
│   └── main.jsx
├── wrangler.jsonc           # Konfigurasi Cloudflare Workers + Static Assets (./dist)
├── index.html
├── tests/                   # Unit & routing regression tests
├── vite.config.js
└── package.json
```

---

## Cara Menambah Fitur / Endpoint Baru (3 Langkah)

1. **Buat file handler** di `functions/api/nama-fitur.js` (bisa copy dari `functions/api/_template.js`):
   ```js
   import { jsonResponse, errorResponse, optionsResponse, getParams, fetchJson } from './_utils.js';

   export const onRequestOptions = () => optionsResponse();

   export const onRequestGet = async ({ request, env }) => {
     const { q } = await getParams(request);
     if (!q) return errorResponse('Parameter q wajib diisi', 400);

     return jsonResponse({ status: true, result: q });
   };
   ```
2. **Daftarkan 1 baris** di `functions/api/index.js`:
   ```js
   import * as namafitur from './nama-fitur.js';
   // tambahkan namafitur ke dalam API_ROUTES
   ```
3. **Tambahkan ke katalog UI** di `src/data/endpoints.js` pada array `ENDPOINTS` agar langsung muncul di halaman `/endpoints` dan bisa dites di playground.

---

## Development & Test

```bash
npm install
npm run dev
npm test
npm run build
```

Router development dan production memakai aturan method/path yang sama. Endpoint Downloader menerima parameter melalui query string (GET) atau JSON/form body (POST).

### Optional Cobalt Provider

Downloader tidak lagi mengandalkan instance Cobalt publik pihak ketiga secara default. Bila operator SnyderAPI memiliki instance Cobalt sendiri dan izin untuk menggunakannya, atur `COBALT_API_URL` pada environment Worker. Bila instance memerlukan autentikasi, simpan token sebagai secret `COBALT_API_TOKEN` dan atur `COBALT_AUTH_SCHEME` menjadi `Bearer` (default) atau `Api-Key` sesuai konfigurasi instance. Tanpa konfigurasi tersebut, fallback Cobalt dilewati.

Contoh konfigurasi secret di Cloudflare Wrangler:

```bash
npx wrangler secret put COBALT_API_TOKEN
```

Atur `COBALT_API_URL` sebagai Worker variable pada konfigurasi environment/deployment yang digunakan. Jangan memasukkan token ke frontend atau repository.

---

## Pengaturan Build Cloudflare Workers

| Pengaturan | Nilai |
|---|---|
| **Build command** | `npm run build` |
| **Deploy command** | `npx wrangler deploy` |
