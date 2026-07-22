import { useState } from "react";
import { createPortal } from "react-dom";
import { COLORS, S } from "../styles/tokens";
import { getToday } from "../utils/helpers";

export default function ReturnModal({ sale, onClose, onReturn }) {
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState("");
  const [action, setAction] = useState("restock"); // "restock" or "damage"
  const [date, setDate] = useState(getToday());

  const handleSave = (e) => {
    e.preventDefault();
    if (qty > sale.qty || qty < 1) {
      alert("Invalid quantity to return.");
      return;
    }
    onReturn({
      date,
      qty,
      reason,
      action
    });
  };

  return createPortal(
    <div style={S.modalBg} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "var(--text-main)" }}>Process Return / Refund</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "var(--text-sub)", padding: "2px 6px" }}>✕</button>
        </div>

        <div style={{ padding: "12px 14px", background: "var(--bg-muted)", borderRadius: 12, marginBottom: 20 }}>
          <div style={{ fontSize: 12, color: "var(--text-sub)", marginBottom: 4 }}>Original Sale</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-main)" }}>{sale.item}</div>
          <div style={{ fontSize: 12, color: "var(--text-main)", marginTop: 2 }}>Customer: {sale.customer} • Sold Qty: {sale.qty}</div>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={S.formRow}>
            <label style={S.formLbl}>Date of Return</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} style={S.formInp} />
          </div>
          
          <div style={S.formRow}>
            <label style={S.formLbl}>Qty to Return</label>
            <input type="number" required min="1" max={sale.qty} value={qty} onChange={(e) => setQty(Number(e.target.value))} style={S.formInp} />
          </div>

          <div style={S.formRow}>
            <label style={S.formLbl}>Reason for Return</label>
            <input type="text" required placeholder="e.g. Wrong item, Damaged..." value={reason} onChange={(e) => setReason(e.target.value)} style={S.formInp} />
          </div>

          <div style={S.formRow}>
            <label style={S.formLbl}>Inventory Action</label>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer", color: "var(--text-main)", background: "var(--bg-muted)", padding: "10px 14px", borderRadius: 12 }}>
                <input type="radio" name="action" value="restock" checked={action === "restock"} onChange={(e) => setAction(e.target.value)} style={{ margin: 0 }} />
                Return to Good Stock
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer", color: "var(--text-main)", background: "var(--bg-muted)", padding: "10px 14px", borderRadius: 12 }}>
                <input type="radio" name="action" value="damage" checked={action === "damage"} onChange={(e) => setAction(e.target.value)} style={{ margin: 0 }} />
                Mark as Damaged/Spoiled
              </label>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
            <div />
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={onClose} style={S.btnSecondary}>Cancel</button>
              <button type="submit" style={{ ...S.btnPrimary, background: COLORS.coral, boxShadow: "0 4px 14px var(--shadow-coral)" }}>Process Return</button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
