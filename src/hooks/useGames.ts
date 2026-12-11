import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Game } from "../types/game";

export function useGames() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("games")
      .select("*")
      .order("select_count", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        else
          setGames(
            (data ?? []).map((row) => ({
              id: row.id,
              name: row.name,
              platform: row.platform,
              sizeGb: Number(row.size_gb),
              price: row.price === null ? null : Number(row.price),
              coverUrl: row.cover_url,
              isAvailable: row.is_available,
              selectCount: row.select_count ?? 0,
            }))
          );
        setLoading(false);
      });
  }, []);

  return { games, loading, error };
}