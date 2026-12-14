import { useState } from "react";
import {
  ChevronDown,
  Play,
  Copy,
  Check,
  Download,
  ExternalLink,
  ClipboardPaste,
  Loader2,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  TerminalSquare,
} from "lucide-react";
import { AioResponse, EndpointConfig } from "../types/api";
import { resolveEndpointUrl } from "../data/apiRegistry";

interface EndpointItemProps {
  config: EndpointConfig;
  isOpen: boolean;
  onToggle: () => void;
}

function formatCompactNumber(num: number): string {
  return new Intl.NumberFormat("en", { notation: "compact" }).format(num);
}

export function EndpointItem({ config, isOpen, onToggle }: EndpointItemProps) {
  const [paramValues, setParamValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    config.params.forEach((p) => {
      if (p.defaultValue) initial[p.name] = p.defaultValue;
    });
    return initial;
  });

  const [loading, setLoading] = useState(false);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [viewMode, setViewMode] = useState<"preview" | "json">("preview");
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedCurl, setCopiedCurl] = useState(false);

  const handleParamChange = (name: string, val: string) => {
    setParamValues((prev) => ({ ...prev, [name]: val }));
  };

  const handlePasteClipboard = async (paramName: string) => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) handleParamChange(paramName, text.trim());
    } catch {
      // Abaikan jika izin clipboard diblokir browser
    }
  };

  const handleExecute = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    setLatencyMs(null);

    const reqUrl = resolveEndpointUrl(config, paramValues, "");
    const start = performance.now();

    try {
      const res = await fetch(reqUrl);
      const elapsed = Math.round(performance.now() - start);
      setLatencyMs(elapsed);

      const data = (await res.json()) as Record<string, unknown>;
      if (!res.ok || data.status === false) {
        throw new Error(
          typeof data.message === "string"
            ? data.message
            : `Request gagal (${res.status})`
        );
      }

      setResult(data);
      const hasVisualPreview =
        Array.isArray(data.downloads) || typeof data.image_url === "string";
      setViewMode(hasVisualPreview ? "preview" : "json");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 1800);
  };

  const handleCopyCurl = async () => {
    const fullUrl = resolveEndpointUrl(
      config,
      paramValues,
      window.location.origin
    );
    await navigator.clipboard.writeText(`curl -s "${fullUrl}"`);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 1800);
  };

  const aioData =
    result && Array.isArray(result.downloads)
      ? (result as unknown as AioResponse)
      : null;

  const imageResultUrl =
    result && typeof result.image_url === "string" ? result.image_url : null;

  const hasVisualPreview = Boolean(aioData || imageResultUrl);

  return (
    <div
      className={`overflow-hidden rounded-lg border transition-colors ${
        isOpen
          ? "border-zinc-700 bg-zinc-950"
          : "border-zinc-800/80 bg-zinc-950/70 hover:border-zinc-700/80"
      }`}
    >
      {/* Header Bar (Selalu Tertutup Default Sampai Diklik) */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="shrink-0 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-400">
            {config.method}
          </span>
          <code className="truncate font-mono text-xs text-zinc-200 sm:text-sm">
            {config.path}
          </code>
          <span className="hidden truncate text-xs text-zinc-500 md:inline">
            — {config.title}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <span className="hidden rounded border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-block">
            {config.category}
          </span>
          <ChevronDown
            className={`h-4 w-4 text-zinc-400 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-zinc-200" : ""
            }`}
          />
        </div>
      </button>

      {/* Panel Tester (Hanya Dirender Saat Accordion Dibuka) */}
      {isOpen && (
        <div className="space-y-4 border-t border-zinc-800/80 bg-zinc-900/30 p-4">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p className="text-xs leading-relaxed text-zinc-400">
              {config.description}
            </p>
            <button
              type="button"
              onClick={handleCopyCurl}
              className="inline-flex shrink-0 items-center gap-1.5 self-start rounded border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              {copiedCurl ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span>Copied cURL</span>
                </>
              ) : (
                <>
                  <TerminalSquare className="h-3 w-3 text-zinc-400" />
                  <span>Copy cURL</span>
                </>
              )}
            </button>
          </div>

          {/* Parameter Documentation Table */}
          {config.params.length > 0 && (
            <div className="overflow-x-auto rounded-md border border-zinc-800/80 bg-zinc-950">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-800/80 bg-zinc-900/60 font-mono text-[11px] text-zinc-400">
                    <th className="px-3 py-2 font-medium">Param</th>
                    <th className="px-3 py-2 font-medium">Type</th>
                    <th className="px-3 py-2 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {config.params.map((param) => (
                    <tr key={param.name} className="font-mono text-[11px]">
                      <td className="px-3 py-2 text-zinc-200">
                        {param.name}
                        {param.required && (
                          <span className="ml-1 text-red-400">*</span>
                        )}
                      </td>
                      <td className="px-3 py-2 text-zinc-400">{param.type}</td>
                      <td className="px-3 py-2 font-sans text-zinc-400">
                        {param.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Live Execution Form */}
          <form onSubmit={handleExecute} className="space-y-2.5">
            {config.params.map((param) => (
              <div key={param.name} className="space-y-1">
                <label className="block font-mono text-[11px] text-zinc-400">
                  {param.name}
                  {param.required && <span className="ml-1 text-red-400">*</span>}
                </label>

                {param.type === "select" && param.options ? (
                  <select
                    value={paramValues[param.name] ?? param.defaultValue ?? ""}
                    onChange={(e) => handleParamChange(param.name, e.target.value)}
                    className="w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 font-mono text-xs text-zinc-100 focus:border-zinc-600 focus:outline-none"
                  >
                    {param.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="relative flex items-center">
                    <input
                      type={param.type === "number" ? "number" : "text"}
                      required={param.required}
                      value={paramValues[param.name] ?? ""}
                      onChange={(e) =>
                        handleParamChange(param.name, e.target.value)
                      }
                      placeholder={param.placeholder}
                      className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-2 pl-3 pr-9 font-mono text-xs text-zinc-100 placeholder-zinc-600 focus:border-zinc-600 focus:outline-none"
                    />
                    {param.type === "string" && (
                      <button
                        type="button"
                        onClick={() => handlePasteClipboard(param.name)}
                        title="Paste dari clipboard"
                        className="absolute right-2 rounded p-1 text-zinc-500 transition hover:bg-zinc-900 hover:text-zinc-300"
                      >
                        <ClipboardPaste className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}

            <div className="pt-0.5">
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-zinc-100 px-4 py-2 font-mono text-xs font-semibold text-zinc-950 transition hover:bg-white disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Execute Request</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Error Banner */}
          {error && (
            <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2.5 font-mono text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Response Viewer */}
          {result && (
            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-400">
                    200 OK
                  </span>
                  {latencyMs !== null && (
                    <span className="text-zinc-500">{latencyMs} ms</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  {hasVisualPreview && (
                    <div className="flex rounded-md border border-zinc-800 bg-zinc-950 p-0.5">
                      <button
                        type="button"
                        onClick={() => setViewMode("preview")}
                        className={`rounded px-2.5 py-1 font-mono text-[11px] transition ${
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
                        className={`rounded px-2.5 py-1 font-mono text-[11px] transition ${
                          viewMode === "json"
                            ? "bg-zinc-800 text-zinc-100"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        Raw JSON
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-zinc-950 px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition hover:border-zinc-700 hover:text-white"
                  >
                    {copiedJson ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3 text-zinc-400" />
                        <span>JSON</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {viewMode === "preview" && aioData ? (
                <div className="space-y-3 rounded-md border border-zinc-800 bg-zinc-950 p-3.5">
                  <div className="flex gap-3.5">
                    {aioData.thumbnail && (
                      <img
                        src={aioData.thumbnail}
                        alt={aioData.title || "Thumbnail"}
                        className="h-24 w-20 shrink-0 rounded border border-zinc-800 bg-zinc-900 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] uppercase text-emerald-400">
                          {aioData.platform}
                        </span>
                        {typeof aioData.duration === "number" &&
                          aioData.duration > 0 && (
                            <span className="font-mono text-[11px] text-zinc-500">
                              {aioData.duration}s
                            </span>
                          )}
                      </div>

                      <p className="line-clamp-2 text-xs font-medium leading-relaxed text-zinc-200">
                        {aioData.title || "Tanpa deskripsi"}
                      </p>

                      {aioData.author && (
                        <div className="flex items-center gap-2">
                          {aioData.author.avatar && (
                            <img
                              src={aioData.author.avatar}
                              alt={aioData.author.name}
                              className="h-4 w-4 rounded-full object-cover"
                            />
                          )}
                          <span className="truncate font-mono text-[11px] text-zinc-400">
                            {aioData.author.name} ({aioData.author.username})
                          </span>
                        </div>
                      )}

                      {aioData.stats && (
                        <div className="flex flex-wrap items-center gap-3 pt-0.5 font-mono text-[11px] text-zinc-500">
                          <span className="inline-flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {formatCompactNumber(aioData.stats.plays)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Heart className="h-3 w-3" />
                            {formatCompactNumber(aioData.stats.likes)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            {formatCompactNumber(aioData.stats.comments)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Share2 className="h-3 w-3" />
                            {formatCompactNumber(aioData.stats.shares)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
                    {aioData.downloads?.map((item, idx) => {
                      const filename = `${aioData.platform}-${Date.now()}.${item.format}`;
                      const proxyHref = `/v1/downloader/proxy?url=${encodeURIComponent(
                        item.url
                      )}&filename=${encodeURIComponent(filename)}`;

                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 rounded-md border border-zinc-800 bg-zinc-900/80 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-medium text-zinc-200">
                              {item.quality}
                            </p>
                            <p className="font-mono text-[10px] uppercase text-zinc-500">
                              {item.type} • .{item.format}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <a
                              href={proxyHref}
                              className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-zinc-950 transition hover:bg-white"
                              title="Download langsung via Edge Proxy"
                            >
                              <Download className="h-3 w-3" />
                              <span>Save</span>
                            </a>
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded border border-zinc-700 bg-zinc-950 p-1.5 text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
                              title="Buka link langsung di tab baru"
                            >
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : viewMode === "preview" && imageResultUrl ? (
                <div className="space-y-3 rounded-md border border-zinc-800 bg-zinc-950 p-3.5">
                  <img
                    src={imageResultUrl}
                    alt="Generated Output"
                    className="max-h-96 w-auto rounded border border-zinc-800 object-contain"
                  />
                  <div>
                    <a
                      href={imageResultUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded bg-zinc-100 px-3 py-1.5 font-mono text-xs font-semibold text-zinc-950 transition hover:bg-white"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Buka Gambar Resolusi Penuh</span>
                    </a>
                  </div>
                </div>
              ) : (
                <pre className="max-h-80 overflow-auto rounded-md border border-zinc-800 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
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
