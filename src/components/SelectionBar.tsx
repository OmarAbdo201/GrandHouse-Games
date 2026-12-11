import { HDD_OPTIONS } from "../hooks/useSelection";

interface Props {
  count: number;
  totalGb: number;
  hddGb: number;
  onHddChange: (gb: number) => void;
}

export function SelectionBar({ count, totalGb, hddGb, onHddChange }: Props) {
  if (count === 0) return null;
  const over = totalGb > hddGb;
  const percent = Math.min((totalGb / hddGb) * 100, 100);

  return (
    <div className="selection-bar">
      <span>{count} لعبة • {totalGb.toFixed(1)} GB</span>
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
    </div>
  );
}