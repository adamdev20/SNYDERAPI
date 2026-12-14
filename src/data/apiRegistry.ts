import { ApiCategory, EndpointConfig } from "../types/api";

export const API_BASE_URL = "https://api.adamsnyder.my.id";

export const API_CATEGORIES: ApiCategory[] = [
  "Downloader",
  "AI",
  "Developer Tools",
  "System",
];

export const API_REGISTRY: EndpointConfig[] = [
  // ==================== DOWNLOADER ====================
  {
    id: "aio-downloader",
    category: "Downloader",
    method: "GET",
    path: "/v1/downloader/aio",
    title: "All In One Media Downloader",
    description:
      "Deteksi otomatis platform (TikTok, Instagram, YouTube, X/Twitter, Facebook, SoundCloud) dan ekstrak direct link video/audio tanpa watermark.",
    exampleQuery: "url=https://vt.tiktok.com/ZSGDXbkGS/",
    params: [
      {
        name: "url",
        type: "string",
        required: true,
        placeholder: "https://vt.tiktok.com/ZSGDXbkGS/",
        description: "URL lengkap atau shortlink postingan media yang ingin diunduh.",
      },
    ],
  },
  {
    id: "tiktok-downloader",
    category: "Downloader",
    method: "GET",
    path: "/v1/downloader/tiktok",
    title: "TikTok Video, Slideshow & MP3",
    description:
      "Ekstrak video TikTok HD/SD tanpa watermark, foto slide carousel, metadata kreator, statistik, serta audio MP3 original.",
    exampleQuery: "url=https://vt.tiktok.com/ZSGDXbkGS/",
    params: [
      {
        name: "url",
        type: "string",
        required: true,
        placeholder: "https://vt.tiktok.com/ZSGDXbkGS/",
        description: "Tautan video atau slideshow TikTok (vt.tiktok.com / tiktok.com).",
      },
    ],
  },
  {
    id: "youtube-downloader",
    category: "Downloader",
    method: "GET",
    path: "/v1/downloader/youtube",
    title: "YouTube Video & Audio Extractor",
    description:
      "Ambil stream video MP4 atau audio MP3 dari tautan YouTube / YouTube Shorts.",
    exampleQuery: "url=https://youtu.be/dQw4w9WgXcQ&mode=video",
    params: [
      {
        name: "url",
        type: "string",
        required: true,
        placeholder: "https://youtu.be/dQw4w9WgXcQ",
        description: "URL video YouTube atau Shorts.",
      },
      {
        name: "mode",
        type: "select",
        required: false,
        defaultValue: "video",
        options: ["video", "audio"],
        description: "Pilih mode output 'video' (MP4) atau 'audio' (MP3).",
      },
    ],
  },

  // ==================== AI ====================
  {
    id: "ai-chat",
    category: "AI",
    method: "GET",
    path: "/v1/ai/chat",
    title: "SnyderAI Public LLM Chat",
    description:
      "Endpoint generasi teks AI gratis tanpa API key dengan dukungan custom system prompt.",
    exampleQuery: "prompt=Jelaskan cara kerja Cloudflare Workers dalam 2 kalimat",
    params: [
      {
        name: "prompt",
        type: "string",
        required: true,
        placeholder: "Jelaskan cara kerja Cloudflare Workers dalam 2 kalimat",
        description: "Pertanyaan atau instruksi untuk model AI.",
      },
      {
        name: "system",
        type: "string",
        required: false,
        defaultValue: "You are SnyderAI, a concise and helpful technical assistant.",
        placeholder: "You are a helpful coding assistant.",
        description: "Instruksi peran sistem (opsional).",
      },
    ],
  },
  {
    id: "ai-image",
    category: "AI",
    method: "GET",
    path: "/v1/ai/image",
    title: "AI Image Generator (Flux)",
    description:
      "Generate gambar resolusi tinggi dari deskripsi teks (text-to-image) dan kembalikan URL gambar siap pakai.",
    exampleQuery: "prompt=cyberpunk dark rainy neon alley in Tokyo, 35mm film&width=1024&height=1024",
    params: [
      {
        name: "prompt",
        type: "string",
        required: true,
        placeholder: "cyberpunk dark rainy neon alley in Tokyo, 35mm film",
        description: "Deskripsi visual gambar yang ingin dibuat.",
      },
      {
        name: "width",
        type: "number",
        required: false,
        defaultValue: "1024",
        placeholder: "1024",
        description: "Lebar gambar dalam piksel (256 - 1440).",
      },
      {
        name: "height",
        type: "number",
        required: false,
        defaultValue: "1024",
        placeholder: "1024",
        description: "Tinggi gambar dalam piksel (256 - 1440).",
      },
    ],
  },

  // ==================== DEVELOPER TOOLS ====================
  {
    id: "tools-hash",
    category: "Developer Tools",
    method: "GET",
    path: "/v1/tools/hash",
    title: "Cryptographic Hash Generator",
    description:
      "Hitung digest hash MD5, SHA-1, SHA-256, SHA-384, dan SHA-512 secara instan di edge runtime.",
    exampleQuery: "text=snyderapi-edge",
    params: [
      {
        name: "text",
        type: "string",
        required: true,
        placeholder: "snyderapi-edge",
        description: "Teks input yang akan di-hash.",
      },
    ],
  },
  {
    id: "tools-base64",
    category: "Developer Tools",
    method: "GET",
    path: "/v1/tools/base64",
    title: "Base64 UTF-8 Encoder / Decoder",
    description:
      "Encode teks biasa ke Base64 atau decode string Base64 kembali ke UTF-8 dengan aman.",
    exampleQuery: "text=Hello SnyderAPI&mode=encode",
    params: [
      {
        name: "text",
        type: "string",
        required: true,
        placeholder: "Hello SnyderAPI",
        description: "Teks atau string Base64 yang akan diproses.",
      },
      {
        name: "mode",
        type: "select",
        required: false,
        defaultValue: "encode",
        options: ["encode", "decode"],
        description: "Pilih 'encode' atau 'decode'.",
      },
    ],
  },
  {
    id: "tools-uuid",
    category: "Developer Tools",
    method: "GET",
    path: "/v1/tools/uuid",
    title: "UUID v4 & API Key Generator",
    description:
      "Generate UUID v4 kriptografis dan random hex/base62 token secara massal.",
    exampleQuery: "count=3",
    params: [
      {
        name: "count",
        type: "number",
        required: false,
        defaultValue: "1",
        placeholder: "1",
        description: "Jumlah UUID yang dihasilkan (1 - 25).",
      },
    ],
  },
  {
    id: "tools-qr",
    category: "Developer Tools",
    method: "GET",
    path: "/v1/tools/qr",
    title: "QR Code Generator",
    description:
      "Hasilkan URL gambar QR Code (PNG/SVG) siap render untuk tautan, pembayaran, atau teks.",
    exampleQuery: "data=https://adamsnyder.my.id&size=300",
    params: [
      {
        name: "data",
        type: "string",
        required: true,
        placeholder: "https://adamsnyder.my.id",
        description: "Konten teks atau URL di dalam QR code.",
      },
      {
        name: "size",
        type: "number",
        required: false,
        defaultValue: "300",
        placeholder: "300",
        description: "Ukuran sisi QR code dalam piksel (100 - 1000).",
      },
    ],
  },

  // ==================== SYSTEM ====================
  {
    id: "system-health",
    category: "System",
    method: "GET",
    path: "/v1/health",
    title: "Edge Gateway Health Check",
    description:
      "Verifikasi status aktif Cloudflare Worker, lokasi edge colo, dan daftar versi rute.",
    params: [],
  },
  {
    id: "system-ip",
    category: "System",
    method: "GET",
    path: "/v1/ip",
    title: "Client IP & Geo Inspector",
    description:
      "Tampilkan alamat IP publik pemanggil, negara, kota, ASN, dan User-Agent yang terdeteksi di edge.",
    params: [],
  },
];

export function resolveEndpointUrl(
  endpoint: EndpointConfig,
  values: Record<string, string>,
  baseUrl = ""
): string {
  const searchParams = new URLSearchParams();
  for (const param of endpoint.params) {
    const val = (values[param.name] ?? param.defaultValue ?? "").trim();
    if (val) {
      searchParams.set(param.name, val);
    }
  }
  const qs = searchParams.toString();
  return `${baseUrl}${endpoint.path}${qs ? `?${qs}` : ""}`;
}
