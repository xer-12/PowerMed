import { useState, useRef, useEffect } from "react";
import { S } from "../styles/tokens";
import { IconChevron } from "./Icons";

export default function SearchableSelect({ value, onChange, options, placeholder = "Select..." }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const wrapRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(search.toLowerCase()));

  return (
    <div ref={wrapRef} style={{ position: "relative", width: "100%" }}>
      <button 
        type="button" 
        style={{ ...S.formInp, display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer", background: "var(--bg-input)" }} 
        onClick={() => { setOpen(!open); setSearch(""); }}
      >
        <span style={{ color: value ? "var(--text-main)" : "var(--text-sub)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
        <IconChevron size={14} style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
      </button>

      {open && (
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, zIndex: 100,
          background: "var(--bg-card)", border: "1px solid var(--border-light)", borderRadius: 12,
          boxShadow: "0 12px 40px rgba(0,0,0,0.15)", overflow: "hidden", display: "flex", flexDirection: "column"
        }}>
          <div style={{ padding: "8px 10px", borderBottom: "1px solid var(--border-light)" }}>
            <input 
              autoFocus
              placeholder="Search..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...S.formInp, padding: "6px 12px", borderRadius: 8, fontSize: 12, height: 32 }}
            />
          </div>
          <div style={{ maxHeight: 200, overflowY: "auto", padding: 6 }}>
            {filtered.length > 0 ? filtered.map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => { onChange(opt); setOpen(false); }}
                style={{
                  width: "100%", textAlign: "left", padding: "8px 12px", border: "none", background: value === opt ? "var(--bg-muted)" : "transparent",
                  color: "var(--text-main)", fontSize: 13, cursor: "pointer", borderRadius: 8,
                  fontFamily: "inherit", fontWeight: value === opt ? 600 : 400
                }}
                onMouseEnter={(e) => { if (value !== opt) e.currentTarget.style.background = "var(--bg-muted)"; }}
                onMouseLeave={(e) => { if (value !== opt) e.currentTarget.style.background = "transparent"; }}
              >
                {opt}
              </button>
            )) : (
              <div style={{ padding: "12px", textAlign: "center", fontSize: 12, color: "var(--text-sub)" }}>No matches found.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
