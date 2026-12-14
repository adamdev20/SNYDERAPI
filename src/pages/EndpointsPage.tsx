import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { API_CATEGORIES, API_REGISTRY } from "../data/apiRegistry";
import { ApiCategory } from "../types/api";
import { EndpointItem } from "../components/EndpointItem";

interface EndpointsPageProps {
  initialCategory?: ApiCategory | "All";
}

export function EndpointsPage({ initialCategory = "All" }: EndpointsPageProps) {
  // Selalu bernilai null saat halaman pertama kali dibuka agar semua tool tertutup rapi
  const [openId, setOpenId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ApiCategory | "All">(
    initialCategory
  );

  const categories: Array<ApiCategory | "All"> = ["All", ...API_CATEGORIES];

  const filteredEndpoints = useMemo(() => {
    return API_REGISTRY.filter((ep) => {
      const matchCategory =
        selectedCategory === "All" || ep.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        ep.path.toLowerCase().includes(q) ||
        ep.title.toLowerCase().includes(q) ||
        ep.description.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [searchQuery, selectedCategory]);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-8">
      <div className="flex flex-col justify-between gap-4 border-b border-zinc-800/80 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-lg font-semibold text-zinc-100">API Endpoints</h1>
          <p className="mt-1 text-xs text-zinc-400">
            Klik salah satu baris endpoint untuk membuka parameter dan live tester.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari path atau fitur..."
            className="w-full rounded-md border border-zinc-800 bg-zinc-950 py-1.5 pl-8 pr-3 font-mono text-xs text-zinc-100 placeholder-zinc-600 focus:border-zinc-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        {categories.map((cat) => {
          const count =
            cat === "All"
              ? API_REGISTRY.length
              : API_REGISTRY.filter((e) => e.category === cat).length;

          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                setOpenId(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs transition ${
                selectedCategory === cat
                  ? "border-zinc-700 bg-zinc-800 text-zinc-100"
                  : "border-zinc-800/80 bg-zinc-950 text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <span>{cat}</span>
              <span className="text-[10px] text-zinc-500">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Accordion List (Tertutup Default) */}
      <div className="space-y-2.5">
        {filteredEndpoints.length > 0 ? (
          filteredEndpoints.map((endpoint) => (
            <EndpointItem
              key={endpoint.id}
              config={endpoint}
              isOpen={openId === endpoint.id}
              onToggle={() => handleToggle(endpoint.id)}
            />
          ))
        ) : (
          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-6 text-center font-mono text-xs text-zinc-500">
            Tidak ada endpoint yang cocok dengan pencarian.
          </div>
        )}
      </div>
    </div>
  );
}
