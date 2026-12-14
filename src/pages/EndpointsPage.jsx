import { useState } from "react";
import { EndpointItem, EndpointConfig } from "./EndpointItem";

const ENDPOINTS: EndpointConfig[] = [
  {
    id: "aio-downloader",
    method: "GET",
    path: "/api/downloader/aio",
    title: "All In One Downloader",
    description: "Download video & audio tanpa watermark (TikTok, IG, X, FB).",
    placeholder: "https://vt.tiktok.com/ZSGDXbkGS/",
  },
  // Tambahkan endpoint lain di sini...
];

export default function EndpointsPage() {
  // null = semua panel tertutup saat halaman pertama kali dibuka
  const [openId, setOpenId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-3 p-4">
      <div className="mb-6 border-b border-zinc-800 pb-4">
        <h1 className="text-lg font-semibold text-zinc-100">API Endpoints</h1>
        <p className="text-sm text-zinc-400">
          Pilih salah satu endpoint untuk membuka parameter dan live tester.
        </p>
      </div>

      {ENDPOINTS.map((endpoint) => (
        <EndpointItem
          key={endpoint.id}
          config={endpoint}
          isOpen={openId === endpoint.id}
          onToggle={() => handleToggle(endpoint.id)}
        />
      ))}
    </div>
  );
}
