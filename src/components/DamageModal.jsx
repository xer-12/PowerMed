import { useState } from "react";
import { COLORS, S } from "../styles/tokens";
import { getToday, getStockBalance, getLatestCost } from "../utils/helpers";
import SearchableSelect from "./SearchableSelect";
import { createPortal } from "react-dom";

export default function DamageModal({ products, inventory, onClose, onSave }) {
  const [product, setProduct] = useState("");
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState("");
  const [date, setDate] = useState(getToday());

  const available = product ? getStockBalance(inventory, product) : 0;

  const handleSave = (e) => {
    e.preventDefault();
    if (!product) {
      alert("Please select a product.");
      return;
    }
    if (qty > available || qty < 1) {
      alert(`Invalid quantity. Only ${available} available in stock.`);
      return;
    }
    
    const cost = getLatestCost(inventory, product);
    onSave({
      date,
      variant: product,
      qty,
      cost,
      reason
    });
  };

  const productOptions = products.map((p) => ({ value: p, label: p }));

  return createPortal(
    <div style={S.modalBg} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, margin: 0, color: "var(--text-main)" }}>Report Damage / Spoilage</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "var(--text-sub)", padding: "2px 6px" }}>✕</button>
        </div>

        <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={S.formRow}>
            <label style={S.formLbl}>Product</label>
            <SearchableSelect value={product} onChange={setProduct} options={products} placeholder="Select product..." />
            {product && (
              <div style={{ fontSize: 12, color: "var(--text-sub)", marginTop: 4 }}>
                Available in stock: <strong style={{ color: "var(--text-main)" }}>{available}</strong>
              </div>
            )}
          </div>

          <div style={S.formRow}>
            <label style={S.formLbl}>Date</label>
            <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} style={S.formInp} />
          </div>
          
          <div style={S.formRow}>
            <label style={S.formLbl}>Quantity</label>
            <input type="number" required min="1" max={available || 1} value={qty} onChange={(e) => setQty(Number(e.target.value))} style={S.formInp} />
          </div>

          <div style={S.formRow}>
            <label style={S.formLbl}>Reason / Remarks</label>
            <input type="text" required placeholder="e.g. Expired, broken vial..." value={reason} onChange={(e) => setReason(e.target.value)} style={S.formInp} />
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
            <div />
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" onClick={onClose} style={S.btnSecondary}>Cancel</button>
              <button type="submit" style={{ ...S.btnPrimary, background: COLORS.coral, boxShadow: "0 4px 14px var(--shadow-coral)" }}>Report Damage</button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
