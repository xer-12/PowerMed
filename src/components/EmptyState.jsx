import { PackageMinus } from "./Icons";

export default function EmptyState({ message = "No data available." }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", color: "var(--text-sub)", gap: 12 }}>
      <div style={{ padding: 20, background: "var(--bg-muted)", borderRadius: "50%" }}>
        <PackageMinus size={40} color="#a8a29e" strokeWidth={1.5} />
      </div>
      <div style={{ fontSize: 14, fontWeight: 500, color: "#78716c" }}>{message}</div>
    </div>
  );
}
