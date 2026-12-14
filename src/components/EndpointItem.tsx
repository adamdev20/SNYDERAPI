import { useState } from "react";

export interface EndpointConfig {
  id: string;
  method: "GET" | "POST";
  path: string;
  title: string;
  description: string;
  placeholder: string;
}

interface DownloadOption {
  quality: string;
  format: string;
  type: string;
  url: string;
}

interface AioResponse {
  status: boolean;
  service: string;
  source_url: string;
  resolved_url?: string;
  platform: string;
  media_type: string;
  title: string;
  author?: {
    name: string;
    username: string;
    avatar: string;
  };
  thumbnail?: string;
  duration?: number;
  downloads: DownloadOption[];
}

interface Props {
  config: EndpointConfig;
  isOpen: boolean;
  onToggle: () => void;
}

export function EndpointItem({ config, isOpen, onToggle }: Props) {
  const [urlInput, setUrlInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AioResponse | null>(null);
  const [viewMode, setViewMode] = useState<"preview" | "json">("preview");
  const [downloadingIdx, setDownloadingIdx] = useState<number | null>(null);

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(
        `${config.path}?url=${encodeURIComponent(urlInput.trim())}`
      );
      const data = await res.json();

      if (!res.ok || !data.status) {
        throw new Error(data.message || "Gagal mengambil data media.");
      }
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFile = async (
    mediaUrl: string,
    filename: string,
    index: number
  ) => {
    setDownloadingIdx(index);
    try {
      // Coba fetch sebagai blob agar langsung ter-download tanpa buka tab baru
      const res = await fetch(mediaUrl);
      if (!res.ok) throw new Error("CORS/Network fallback");

      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback ke tab baru jika domain CDN memblokir fetch lintas origin
      window.open(mediaUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadingIdx(null);
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 transition-colors hover:border-zinc-700">
      {/* Header Bar (Selalu Tampil & Ringkas) */}
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-400">
            {config.method}
          </span>
          <code className="truncate font-mono text-sm text-zinc-200">
            {config.path}
          </code>
          <span className="hidden truncate text-xs text-zinc-500 sm:inline">
            — {config.title}
          </span>
        </div>

        <span
          className={`shrink-0 font-mono text-xs text-zinc-400 transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          ▼
        </span>
      </button>

      {/* Body Panel (Hanya Dirender Saat Diklik) */}
      {isOpen && (
        <div className="space-y-4 border-t border-zinc-800/80 bg-zinc-900/40 p-4">
          <p className="text-xs text-zinc-400">{config.description}</p>

          {/* Form Input URL */}
          <form onSubmit={handleExecute} className="flex flex-col gap-2 sm:flex-row">
            <input
              type="url"
              required
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={config.placeholder}
              className="flex-1 rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 placeholder-zinc-600 focus:border-zinc-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-md bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
            >
              {loading ? "Memproses..." : "Execute"}
            </button>
          </form>

          {error && (
            <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Output Response */}
          {result && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                <span className="font-mono text-xs text-emerald-400">
                  200 OK • {result.platform.toUpperCase()}
                </span>
                <div className="flex gap-1 rounded-md border border-zinc-800 bg-zinc-950 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode("preview")}
                    className={`rounded px-2.5 py-1 text-xs ${
                      viewMode === "preview"
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    UI Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("json")}
                    className={`rounded px-2.5 py-1 text-xs ${
                      viewMode === "json"
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Raw JSON
                  </button>
                </div>
              </div>

              {viewMode === "preview" ? (
                <div className="space-y-3 rounded-md border border-zinc-800 bg-zinc-950 p-3">
                  {/* Metadata Media */}
                  <div className="flex gap-3">
                    {result.thumbnail && (
                      <img
                        src={result.thumbnail}
                        alt={result.title}
                        className="h-20 w-16 shrink-0 rounded border border-zinc-800 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="line-clamp-2 text-xs font-medium text-zinc-200">
                        {result.title || "Tanpa judul"}
                      </p>
                      {result.author && (
                        <p className="font-mono text-[11px] text-zinc-400">
                          {result.author.name} ({result.author.username})
                        </p>
                      )}
                      {result.duration && (
                        <span className="inline-block rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          {result.duration}s
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mapping Tombol Kualitas Download */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {result.downloads.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={downloadingIdx === idx}
                        onClick={() =>
                          handleDownloadFile(
                            item.url,
                            `${result.platform}-${Date.now()}.${item.format}`,
                            idx
                          )
                        }
                        className="flex items-center justify-between rounded border border-zinc-800 bg-zinc-900 px-3 py-2 text-left text-xs text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800 disabled:opacity-50"
                      >
                        <span className="truncate font-medium">
                          {downloadingIdx === idx ? "Menyimpan..." : item.quality}
                        </span>
                        <span className="ml-2 shrink-0 font-mono text-[10px] uppercase text-zinc-400">
                          .{item.format}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <pre className="max-h-72 overflow-auto rounded-md border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] text-zinc-300">
                  {JSON.stringify(result, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
