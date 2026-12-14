import { useState } from "react";
import { Navbar, ActiveTab } from "./components/Navbar";
import { OverviewPage } from "./pages/OverviewPage";
import { EndpointsPage } from "./pages/EndpointsPage";
import { API_REGISTRY } from "./data/apiRegistry";
import { ApiCategory } from "./types/api";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [selectedCategory, setSelectedCategory] = useState<ApiCategory | "All">(
    "All"
  );

  const handleNavigate = (tab: ActiveTab, category: ApiCategory | "All" = "All") => {
    setSelectedCategory(category);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100">
      <Navbar
        activeTab={activeTab}
        onNavigate={(tab) => handleNavigate(tab, "All")}
        endpointCount={API_REGISTRY.length}
      />

      <main className="flex-1">
        {activeTab === "overview" ? (
          <OverviewPage
            onOpenEndpoints={(cat) => handleNavigate("endpoints", cat ?? "All")}
          />
        ) : (
          <EndpointsPage
            key={selectedCategory}
            initialCategory={selectedCategory}
          />
        )}
      </main>

      <footer className="border-t border-zinc-900 py-5">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 font-mono text-[11px] text-zinc-500">
          <span>SNYDERAPI • adamsnyder.my.id</span>
          <span>Hono + Cloudflare Workers</span>
        </div>
      </footer>
    </div>
  );
}
