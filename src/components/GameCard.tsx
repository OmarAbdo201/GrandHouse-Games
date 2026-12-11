import type { Game } from "../types/game";
import "./GameCard.css";

interface Props {
  game: Game;
  selected: boolean;
  onToggle: (id: string) => void;
}

export function GameCard({ game, selected, onToggle }: Props) {
  return (
    <article className={`card ${selected ? "selected" : ""} ${!game.isAvailable ? "unavailable" : ""}`}>
      <div className="cover-wrap">
        {game.coverUrl ? (
          <img src={game.coverUrl} alt={game.name} loading="lazy" />
        ) : (
          <div className="cover-fallback">
            <span className="cover-icon">🎮</span>
            <span>{game.name}</span>
          </div>
        )}
        <span className={`platform-tag ${game.platform.toLowerCase()}`}>{game.platform}</span>
        {selected && <span className="check-tag">✓</span>}
      </div>
      <div className="card-body">
        <h3>{game.name}</h3>
        <div className="meta">
          <span>💾 {game.sizeGb} GB</span>
          {game.price !== null && <span className="price">{game.price} جنيه</span>}
        </div>
        {game.selectCount > 0 && (
          <p className="select-count">🔥 اختارها {game.selectCount} عميل</p>
        )}
        <button onClick={() => onToggle(game.id)} disabled={!game.isAvailable}>
          {!game.isAvailable ? "غير متاحة حاليًا" : selected ? "✓ مختارة — اضغط للإلغاء" : "اختار اللعبة"}
        </button>
      </div>
    </article>
  );
}