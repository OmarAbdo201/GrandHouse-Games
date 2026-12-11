import type { Game } from "../types/game";
import { GameCard } from "./GameCard";
import "./GameSection.css";

interface Props {
  title: string;
  games: Game[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
}

export function GameSection({ title, games, selectedIds, onToggle }: Props) {
  if (games.length === 0) return null;
  return (
    <section>
      <div className="section-head">
        <h2>{title}</h2>
        <span className="badge">{games.length} لعبة متاحة</span>
      </div>
      <div className="grid">
        {games.map((game) => (
          <GameCard
            key={game.id}
            game={game}
            selected={selectedIds.has(game.id)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </section>
  );
}