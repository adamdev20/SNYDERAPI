import { Terminal } from "lucide-react";

export type ActiveTab = "overview" | "endpoints";

interface NavbarProps {
  activeTab: ActiveTab;
  onNavigate: (tab: ActiveTab) => void;
  endpointCount: number;
}

export function Navbar({ activeTab, onNavigate, endpointCount }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4">
        <button
          type="button"
          onClick={() => onNavigate("overview")}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded border border-zinc-800 bg-zinc-900 text-emerald-400">
            <Terminal className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-sm font-semibold tracking-tight text-zinc-100">
            SNYDERAPI<span className="text-emerald-400">.</span>
          </span>
          <span className="hidden rounded border border-zinc-800 bg-zinc-900/80 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-block">
            v1
          </span>
        </button>

        <nav className="flex items-center gap-1 rounded-lg border border-zinc-800/80 bg-zinc-950 p-1">
          <button
            type="button"
            onClick={() => onNavigate("overview")}
            className={`rounded-md px-3 py-1 font-mono text-xs transition ${
              activeTab === "overview"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => onNavigate("endpoints")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-xs transition ${
              activeTab === "endpoints"
                ? "bg-zinc-800 text-zinc-100"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span>Endpoints</span>
            <span className="rounded bg-zinc-900 px-1.5 py-0.2 text-[10px] text-zinc-400">
              {endpointCount}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
