import { HDD_OPTIONS } from "../hooks/useSelection";
import type { Game } from "../types/game";
import "./SelectionBar.css";

interface Props {
  selected: Game[];
  totalGb: number;
  hddGb: number;
  onHddChange: (gb: number) => void;
}

export function SelectionBar({ selected, totalGb, hddGb, onHddChange }: Props) {
  if (selected.length === 0) return null;
  const over = totalGb > hddGb;
  const percent = Math.min((totalGb / hddGb) * 100, 100);
  const hddLabel = HDD_OPTIONS.find((o) => o.gb === hddGb)?.label ?? "";

  function sendWhatsApp() {
    const lines = selected.map(
      (g, i) => `${i + 1}. ${g.name} (${g.platform}) — ${g.sizeGb} GB`
    );
    const totalPrice = selected.reduce((sum, g) => sum + (g.price ?? 0), 0);
    const message = [
      "أهلًا، أنا اخترت الألعاب دي من الكتالوج وعاوز أنزلها:",
      "",
      ...lines,
      "",
      `العدد: ${selected.length} لعبة`,
      `الحجم الإجمالي: ${totalGb.toFixed(1)} GB على ${hddLabel}`,
      totalPrice > 0 ? `الإجمالي التقريبي: ${totalPrice} جنيه` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const phone = import.meta.env.VITE_SHOP_WHATSAPP;
    window.open(
      `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
      "_blank"
    );
  }

  return (
    <div className="selection-bar">
      <span>{selected.length} لعبة • {totalGb.toFixed(1)} GB</span>
      <div className="track">
        <div className={over ? "fill over" : "fill"} style={{ width: `${percent}%` }} />
      </div>
      <span>
        {over
          ? `عديت المساحة بـ${(totalGb - hddGb).toFixed(1)} GB`
          : `فاضل ${(hddGb - totalGb).toFixed(1)} GB`}
      </span>
      <select value={hddGb} onChange={(e) => onHddChange(Number(e.target.value))}>
        {HDD_OPTIONS.map((o) => (
          <option key={o.gb} value={o.gb}>{o.label}</option>
        ))}
      </select>
      <button className="whatsapp-btn" onClick={sendWhatsApp} disabled={over}>
        💬 ابعت الليست واتساب
      </button>
    </div>
  );
}