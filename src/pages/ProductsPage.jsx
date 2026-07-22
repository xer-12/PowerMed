import { useState } from "react";
import { COLORS, S } from "../styles/tokens";
import { Settings, Users, Trash } from "../components/Icons";
import ConfirmModal from "../components/ConfirmModal";
import AlertModal from "../components/AlertModal";

function ListManager({ title, icon: Icon, items, onAdd, requestDelete, color, placeholder, onAddToast, onShowAlert }) {
  const [input, setInput] = useState("");

  const handleAdd = () => {
    const v = input.trim();
    if (!v) return;
    if (items.some((i) => i.toLowerCase() === v.toLowerCase())) {
      const typeStr = title.includes("Products") ? "product" : "customer";
      onShowAlert(`The ${typeStr} "${v}" already exists.`);
      return;
    }
    onAdd(v);
    onAddToast && onAddToast(`Added "${v}" to ${title}`);
    setInput("");
  };

  return (
    <div style={S.card}>
      <div style={S.cardHdr}>
        <span style={{ ...S.cardTitle, display: "flex", alignItems: "center", gap: 8 }}>
          <Icon size={16} color={color} /> {title}
        </span>
        <span style={{ fontSize: 12, color: "var(--text-sub)" }}>{items.length} items</span>
      </div>
      <div style={{ padding: "16px 20px" }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          <input
            style={{ ...S.inputSm, flex: 1, height: 38 }}
            placeholder={placeholder}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
          />
          <button onClick={handleAdd} style={{ ...S.addBtn, flexShrink: 0 }}>＋ Add</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, maxHeight: 380, overflowY: "auto", scrollbarWidth: "none" }}>
          {items
            .filter((item) => item.toLowerCase().includes(input.toLowerCase().trim()))
            .map((item) => (
            <div key={item} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "10px 12px", borderRadius: 12, background: "var(--bg-th)", color: "var(--text-main)",
              fontSize: 13,
            }}>
              <span style={{ fontWeight: 500 }}>{item}</span>
              <button
                onClick={() => requestDelete(item)}
                style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "#d4d4d0", padding: 4, borderRadius: 8,
                  display: "flex", alignItems: "center",
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = COLORS.coral}
                onMouseLeave={(e) => e.currentTarget.style.color = "#d4d4d0"}
              >
                <Trash size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage({ products, setProducts, customers, setCustomers, onAddToast }) {
  const [toDelete, setToDelete] = useState(null);
  const [alertMessage, setAlertMessage] = useState(null);

  const handleAddProduct  = (v) => {
    fetch('http://localhost:3000/api/products', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v }) });
    setProducts((p) => [...p, v]);
  };
  const handleAddCustomer = (v) => {
    fetch('http://localhost:3000/api/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: v }) });
    setCustomers((p) => [...p, v]);
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    if (toDelete.type === "product") {
      fetch(`http://localhost:3000/api/products/${toDelete.item}`, { method: 'DELETE' });
      setProducts((p) => p.filter((x) => x !== toDelete.item));
      onAddToast && onAddToast(`Deleted "${toDelete.item}" from Products / Variants`);
    } else {
      fetch(`http://localhost:3000/api/customers/${toDelete.item}`, { method: 'DELETE' });
      setCustomers((p) => p.filter((x) => x !== toDelete.item));
      onAddToast && onAddToast(`Deleted "${toDelete.item}" from Customers`);
    }
    setToDelete(null);
  };

  return (
    <div style={S.main}>
      <div style={S.pageHdr}>
        <h2 style={S.pageTitle}>Products &amp; Customers</h2>
        <span style={{ fontSize: 12, color: "var(--text-sub)" }}>Manage dropdown lists used throughout the app</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        <ListManager
          title="Products / Variants"
          icon={Settings}
          items={products}
          onAdd={handleAddProduct}
          requestDelete={(item) => setToDelete({ type: "product", item })}
          color={COLORS.orange}
          placeholder="e.g. Semaglutide-5mg"
          onAddToast={onAddToast}
          onShowAlert={setAlertMessage}
        />
        <ListManager
          title="Customers"
          icon={Users}
          items={customers}
          onAdd={handleAddCustomer}
          requestDelete={(item) => setToDelete({ type: "customer", item })}
          color={COLORS.blue}
          placeholder="e.g. Juan dela Cruz"
          onAddToast={onAddToast}
          onShowAlert={setAlertMessage}
        />
      </div>

      {toDelete && (
        <ConfirmModal
          title="Confirm Deletion"
          message={`Remove ${toDelete.type} "${toDelete.item}"? This won't affect existing records.`}
          onConfirm={confirmDelete}
          onClose={() => setToDelete(null)}
        />
      )}

      {alertMessage && (
        <AlertModal
          title="Duplicate Entry"
          message={alertMessage}
          onClose={() => setAlertMessage(null)}
        />
      )}
    </div>
  );
}
