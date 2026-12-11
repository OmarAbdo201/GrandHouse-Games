import "./SearchBar.css";

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <input
      type="search"
      className="search"
      placeholder="دوّر على لعبة..."
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}