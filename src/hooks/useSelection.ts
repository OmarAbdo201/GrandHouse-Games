import { useMemo, useState } from "react";
import type { Game } from "../types/game";

// المساحة الفعلية للهارد بالجيجا، مش الرقم الاسمي
export const HDD_OPTIONS = [
  { label: "هارد 500GB", gb: 465 },
  { label: "هارد 1TB", gb: 931 },
  { label: "هارد 2TB", gb: 1863 },
];

export function useSelection(games: Game[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [hddGb, setHddGb] = useState(931);

  const toggle = (id: string) =>
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const selected = useMemo(
    () => games.filter((g) => selectedIds.has(g.id)),
    [games, selectedIds]
  );

  const totalGb = useMemo(
    () => selected.reduce((sum, g) => sum + g.sizeGb, 0),
    [selected]
  );

  return {
    selectedIds,
    toggle,
    selected,
    totalGb,
    hddGb,
    setHddGb,
    remainingGb: hddGb - totalGb,
    isOverLimit: totalGb > hddGb,
  };
}