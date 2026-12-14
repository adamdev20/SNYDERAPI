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
│       ├── _template.js     # Template boilerplate untuk fitur baru
│       ├── status.js        # GET /api/status
│       ├── tools.js         # GET /api/tools?action=sha256|md5|base64|ip|uuid&text=...
│       ├── chat.js          # GET /api/chat?text=...
│       ├── music.js         # GET /api/music?title=...&style=...
│       ├── downloader.js    # GET /api/downloader?url=...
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

## Pengaturan Build Cloudflare Workers

| Pengaturan | Nilai |
|---|---|
| **Build command** | `npm run build` |
| **Deploy command** | `npx wrangler deploy` |
