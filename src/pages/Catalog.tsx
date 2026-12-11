import { useMemo, useState } from "react";
import { useGames } from "../hooks/useGames";
import { useSelection } from "../hooks/useSelection";
import { GameSection } from "../components/GameSection";
import { SelectionBar } from "../components/SelectionBar";
import { SearchBar } from "../components/SearchBar";
import { supabase } from "../lib/supabase";
import type { Platform } from "../types/game";
import "./Catalog.css";

export function Catalog() {
  const { games, loading, error } = useGames();
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<Platform>("PS5");
  const selection = useSelection(games);

  const filtered = useMemo(
    () =>
      games.filter(
        (g) =>
          g.platform === platform &&
          g.name.toLowerCase().includes(query.trim().toLowerCase())
      ),
    [games, platform, query]
  );

  function handleToggle(id: string) {
    const wasSelected = selection.selectedIds.has(id);
    selection.toggle(id);
    if (!wasSelected) {
      // زوّد عداد الاختيار مرة واحدة عند الاختيار بس
      supabase.rpc("increment_select_count", { game_id: id }).then(() => {});
    }
  }

  if (loading)
    return (
      <main className="catalog">
        <p className="state-msg">جاري تحميل الألعاب...</p>
      </main>
    );

  if (error)
    return (
      <main className="catalog">
        <p className="state-msg">حصل خطأ: {error}</p>
      </main>
    );

  return (
    <main className="catalog">
      <header className="hero">
        <h1>🎮 كتالوج ألعاب البلايستيشن</h1>
        <p>اختار ألعابك وشوف حجمها الإجمالي قبل ما تيجي المحل</p>

        <div className="platform-switch">
          <button
            className={platform === "PS5" ? "active ps5" : ""}
            onClick={() => setPlatform("PS5")}
          >
            PlayStation 5
          </button>
          <button
            className={platform === "PS4" ? "active ps4" : ""}
            onClick={() => setPlatform("PS4")}
          >
            PlayStation 4
          </button>
        </div>

        <SearchBar value={query} onChange={setQuery} />
      </header>

      {filtered.length === 0 ? (
        <p className="state-msg">مفيش ألعاب {platform} مطابقة لبحثك</p>
      ) : (
        <GameSection
          title={`ألعاب ${platform}`}
          games={filtered}
          selectedIds={selection.selectedIds}
          onToggle={handleToggle}
        />
      )}

      <footer className="site-footer">
        <p>Grand House Games — اختار لعبتك وابعتها واتساب وهنجهزها لك</p>
      </footer>

      <SelectionBar
        selected={selection.selected}
        totalGb={selection.totalGb}
        hddGb={selection.hddGb}
        onHddChange={selection.setHddGb}
      />
    </main>
  );
}