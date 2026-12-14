import { useState } from "react";
import { ArrowRight, Check, Copy, Globe, ShieldOff, Zap } from "lucide-react";
import { API_BASE_URL, API_CATEGORIES, API_REGISTRY } from "../data/apiRegistry";
import { ApiCategory } from "../types/api";

interface OverviewPageProps {
  onOpenEndpoints: (category?: ApiCategory) => void;
}

export function OverviewPage({ onOpenEndpoints }: OverviewPageProps) {
  const [copiedBase, setCopiedBase] = useState(false);

  const handleCopyBase = async () => {
    await navigator.clipboard.writeText(API_BASE_URL);
    setCopiedBase(true);
    setTimeout(() => setCopiedBase(false), 1800);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <section className="space-y-4 border-b border-zinc-800/80 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>HONO + CLOUDFLARE WORKERS EDGE</span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 sm:text-3xl">
          Modular Public REST API tanpa API Key.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          Portal dokumentasi dan gateway REST API publik untuk All-In-One Media Downloader,
          AI inference, serta developer utilities yang dieksekusi langsung di jaringan edge.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenEndpoints()}
            className="inline-flex items-center gap-2 rounded-md bg-zinc-100 px-4 py-2.5 font-mono text-xs font-semibold text-zinc-950 transition hover:bg-white"
          >
            <span>Eksplor {API_REGISTRY.length} Endpoints</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleCopyBase}
            className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-3.5 py-2.5 font-mono text-xs text-zinc-300 transition hover:border-zinc-700 hover:text-white"
          >
            <span>{API_BASE_URL}</span>
            {copiedBase ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-zinc-500" />
            )}
          </button>
        </div>
      </section>

      {/* Kategori Modul */}
      <section className="space-y-3">
        <h2 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
          Service Modules
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {API_CATEGORIES.map((cat) => {
            const count = API_REGISTRY.filter((e) => e.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onOpenEndpoints(cat)}
                className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950 p-4 text-left transition hover:border-zinc-700"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-zinc-100">
                    {cat}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-zinc-500">
                    {count} endpoint tersedia
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-500" />
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-4">
          <Zap className="mb-2.5 h-4 w-4 text-emerald-400" />
          <h2 className="font-mono text-xs font-semibold text-zinc-200">
            Edge Execution
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Routing Hono ringan di atas Cloudflare Workers tanpa cold-start panjang.
          </p>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-4">
          <ShieldOff className="mb-2.5 h-4 w-4 text-emerald-400" />
          <h2 className="font-mono text-xs font-semibold text-zinc-200">
            Zero Auth Friction
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Akses langsung via HTTP GET/POST tanpa token maupun registrasi akun.
          </p>
        </div>

        <div className="rounded-lg border border-zinc-800/80 bg-zinc-950 p-4">
          <Globe className="mb-2.5 h-4 w-4 text-emerald-400" />
          <h2 className="font-mono text-xs font-semibold text-zinc-200">
            CORS & Stream Proxy
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">
            Header CORS aktif penuh plus proxy unduhan langsung untuk bypass 403.
          </p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h2 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
          Quick Integration Example
        </h2>
        <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-300">
{`const res = await fetch(
  "${API_BASE_URL}/v1/downloader/aio?url=" +
    encodeURIComponent("https://vt.tiktok.com/ZSGDXbkGS/")
);
const data = await res.json();
console.log(data.downloads);`}
        </pre>
      </section>
    </div>
  );
}
