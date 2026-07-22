import { IconSearch } from "./Icons";
import { S } from "../styles/tokens";

export default function SearchInput({ value, onChange, placeholder = "Search...", width = 220 }) {
  return (
    <div style={{ position: "relative", width }}>
      <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--text-sub)", pointerEvents: "none", display: "flex" }}>
        <IconSearch size={14} strokeWidth={2.5} />
      </div>
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          ...S.inputSm,
          width: "100%",
          paddingLeft: 34,
        }}
      />
    </div>
  );
}
