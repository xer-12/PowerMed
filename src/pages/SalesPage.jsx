import { useState, useMemo, useEffect } from "react";
import { PRODUCTS, CUSTOMERS, REMARKS_LIST, CO_LIST } from "../data/seeds";
import { peso, fmtDate, nextId, getStockBalance, getLatestCost } from "../utils/helpers";
import { COLORS, S } from "../styles/tokens";
import { Badge, Pill } from "../components/Badge";
import Modal from "../components/Modal";
import ReceiptModal from "../components/ReceiptModal";
import ReturnModal from "../components/ReturnModal";
import Pagination, { PER_PAGE } from "../components/Pagination";
import SelectDropdown from "../components/SelectDropdown";
import SearchInput from "../components/SearchInput";
import EmptyState from "../components/EmptyState";
import { Download, Eye, RotateCcw } from "../components/Icons";
import { exportCsv } from "../utils/exportCsv";

const REMARK_OPTIONS = REMARKS_LIST.map((r) => ({ value: r, label: r }));
const CO_OPTIONS     = CO_LIST.map((c) => ({ value: c, label: c }));

function CustomerHistoryModal({ customer, sales, onClose }) {
  const rows = sales.filter((r) => r.customer === customer);
  const total = rows.reduce((s, r) => s + r.price * r.qty, 0);
  const billed = rows.filter((r) => r.remarks === "Billed").reduce((s, r) => s + r.price * r.qty, 0);
  const outstanding = rows.filter((r) => r.remarks === "Billed" && !r.paid).reduce((s, r) => s + r.price * r.qty, 0);
  return (
    <div style={S.modalBg} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={{ ...S.modal, width: 580 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>{customer}</h3>
            <div style={{ fontSize: 12, color: "#78716c", marginTop: 2 }}>Customer history</div>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#78716c", padding: "2px 6px" }}>✕</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 16 }}>
          {[
            { label: "Total spend",   value: peso(total),       color: COLORS.orange },
            { label: "Total billed",  value: peso(billed),      color: COLORS.amber  },
            { label: "Outstanding",   value: peso(outstanding),  color: COLORS.coral  },
          ].map((c) => (
            <div key={c.label} style={{ background: "var(--bg-th)", borderRadius: 12, padding: "12px 14px" }}>
              <div style={{ fontSize: 11, color: "var(--text-sub)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: c.color }}>{c.value}</div>
            </div>
          ))}
        </div>
        <div style={{ maxHeight: 320, overflowY: "auto", scrollbarWidth: "none" }}>
          <table style={S.tbl}>
            <thead>
              <tr>
                {["Date","Item","Qty","Amount","Payment"].map((h, i) => (
                  <th key={h} style={{ ...S.th, textAlign: [2, 3].includes(i) ? "right" : "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td style={S.td}>{fmtDate(r.date)}</td>
                  <td style={S.td}><Pill label={r.item} /></td>
                  <td style={S.tdR}>{r.qty}</td>
                  <td style={S.tdR}>{peso(r.price * r.qty)}</td>
                  <td style={S.td}><Badge label={r.remarks} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function SalesPage({ sales, setSales, inventory, setInventory, products: propProducts, customers: propCustomers, onAddToast }) {
  const products  = propProducts  || PRODUCTS;
  const customers = propCustomers || CUSTOMERS;

  const [search, setSearch]       = useState("");
  const [remarkF, setRemarkF]     = useState("");
  const [coF, setCoF]             = useState("");
  const [modal, setModal]         = useState(false);
  const [editRow, setEditRow]     = useState(null);
  const [receipt, setReceipt]     = useState(null);
  const [returnRow, setReturnRow] = useState(null);
  const [custModal, setCustModal] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => sales.filter((r) => {
    const incStr = (r.inclusives || []).join(" ").toLowerCase();
    const sq = search.toLowerCase();
    const q  = !search  || r.customer.toLowerCase().includes(sq) || r.item.toLowerCase().includes(sq) || incStr.includes(sq);
    const rm = !remarkF || r.remarks === remarkF;
    const c  = !coF     || r.co === coF;
    return q && rm && c;
  }), [sales, search, remarkF, coF]);

  useEffect(() => { setCurrentPage(1); }, [search, remarkF, coF]);

  const total      = filtered.reduce((s, r) => s + r.price * r.qty, 0);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged      = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const handleSave = (row) => {
    if (new Date(row.date) > new Date(Date.now() + 86400000)) {
      const proceed = confirm("⚠ The date is in the future. Save anyway?");
      if (!proceed) return;
    }
    if (editRow) {
      // Editing: check stock if qty increases, then sync the linked inventory Out row.
      const delta = row.qty - editRow.qty;
      if (delta > 0) {
        const available = getStockBalance(inventory, row.item);
        if (delta > available) {
          const proceed = confirm(
            `⚠ Low stock: only ${available} extra unit(s) of "${row.item}" available.\n\nSave anyway?`
          );
          if (!proceed) return;
        }
      }
      fetch(`http://localhost:3000/api/sales/${editRow.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row) });
      setSales((prev) => prev.map((r) => r.id === editRow.id ? row : r));
      
      const newInventory = inventory.map((r) =>
        r.autoFrom?.type === "sale" && r.autoFrom.id === editRow.id
          ? { ...r, date: row.date, variant: row.item, qty: row.qty }
          : r
      );
      setInventory(newInventory);
      
      // Update inventory backend
      const updatedInv = newInventory.find(r => r.autoFrom?.type === "sale" && r.autoFrom.id === editRow.id);
      if (updatedInv) {
        fetch(`http://localhost:3000/api/inventory/${updatedInv.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedInv) });
      }
      onAddToast && onAddToast(`Updated sale for ${row.item}`);
    } else {
      const available = getStockBalance(inventory, row.item);
      if (row.qty > available) {
        const proceed = confirm(
          `⚠ Low stock: only ${available} unit(s) of "${row.item}" on hand, but selling ${row.qty}.\n\nSave anyway?`
        );
        if (!proceed) return;
      }
      const saleId = nextId();
      setSales((prev) => [{ ...row, id: saleId }, ...prev]);
      const cost = getLatestCost(inventory, row.item);
      const newEntries = [
        { id: nextId(), date: row.date, variant: row.item, cost, qty: row.qty, entry: "Out", autoFrom: { type: "sale", id: saleId } },
      ];
      // Auto-deduct stock for bundled inclusive items
      (row.inclusives || []).forEach((inc) => {
        if (products.includes(inc)) {
          const incCost = getLatestCost(inventory, inc);
          newEntries.push({ id: nextId(), date: row.date, variant: inc, cost: incCost, qty: 1, entry: "Out", autoFrom: { type: "sale-inclusive", id: saleId } });
        }
      });
      setInventory((prev) => [...newEntries, ...prev]);
      fetch('http://localhost:3000/api/sales', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...row, id: saleId }) });
      fetch('http://localhost:3000/api/inventory/batch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ entries: newEntries }) });
      onAddToast && onAddToast(`Saved sale for ${row.item}`);
    }
  };

  const handleDelete = (id, item) => {
    fetch(`http://localhost:3000/api/sales/${id}`, { method: 'DELETE' });
    const relatedInv = inventory.filter(r => r.autoFrom?.id === id && (r.autoFrom?.type === "sale" || r.autoFrom?.type === "sale-inclusive"));
    relatedInv.forEach(inv => {
      fetch(`http://localhost:3000/api/inventory/${inv.id}`, { method: 'DELETE' });
    });

    setSales((prev) => prev.filter((r) => r.id !== id));
    setInventory((prev) => prev.filter((r) => !(r.autoFrom?.id === id && (r.autoFrom?.type === "sale" || r.autoFrom?.type === "sale-inclusive"))));
    onAddToast && onAddToast(`Deleted sale for "${item.customer}"`);
  };

  const handleReturn = ({ date, qty, reason, action }) => {
    const saleId = nextId();
    // Negative sale entry to offset revenue
    const negativeSale = {
      ...returnRow,
      id: saleId,
      date,
      qty: -qty,
      remarks: "Refund",
      inclusives: [], // Do not re-bundle inclusives for a return
    };
    setSales((prev) => [negativeSale, ...prev]);

    if (action === "restock") {
      const cost = getLatestCost(inventory, returnRow.item);
      const returnEntry = {
        id: nextId(),
        date,
        variant: returnRow.item,
        cost,
        qty,
        entry: "In",
        remarks: "Return: " + reason,
        autoFrom: { type: "return", id: saleId }
      };
      setInventory((prev) => [returnEntry, ...prev]);
    }
    setReturnRow(null);
    onAddToast && onAddToast(`Returned ${qty}x ${returnRow.item}`);
  };

  const openAdd  = () => { setEditRow(null); setModal(true); };
  const openEdit = (r) => { setEditRow(r); setModal(true); };
  const handleClose = () => { setEditRow(null); setModal(false); };

  const handleExport = () => {
    exportCsv(
      "sales.csv",
      ["Date","Customer","Item","Price","Qty","Amount","Remarks","C/O","Inclusives","Paid"],
      filtered.map((r) => [
        r.date, r.customer, r.item, r.price, r.qty, r.price * r.qty,
        r.remarks, r.co, (r.inclusives || []).join("; "), r.paid ? "Yes" : "No",
      ])
    );
  };

  return (
    <div style={S.main}>
      {modal && (
        <Modal
          key={editRow?.id ?? "new"}
          type="sales"
          editData={editRow}
          onClose={handleClose}
          onSave={handleSave}
          onDelete={handleDelete}
          products={products}
          customers={customers}
        />
      )}
      {returnRow && <ReturnModal sale={returnRow} onClose={() => setReturnRow(null)} onReturn={handleReturn} />}
      {receipt && <ReceiptModal sale={receipt} onClose={() => setReceipt(null)} />}
      {custModal && <CustomerHistoryModal customer={custModal} sales={sales} onClose={() => setCustModal(null)} />}

      <div style={S.pageHdr}>
        <h2 style={S.pageTitle}>Sales transactions</h2>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-main)" }}>Total: <strong>{peso(total)}</strong></span>
      </div>
      <div style={S.card}>
        <div style={S.cardHdr}>
          <div style={S.searchRow}>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Customer / item…" width={240} />
            <SelectDropdown value={remarkF} onChange={setRemarkF} options={REMARK_OPTIONS} placeholder="All remarks" />
            <SelectDropdown value={coF} onChange={setCoF} options={CO_OPTIONS} placeholder="All C/O" />
            <button style={{ ...S.addBtn, background: "#f5f5f4", color: "#44403c", boxShadow: "none" }} onClick={handleExport}>
              <Download size={14} /> Export
            </button>
            <button style={S.addBtn} onClick={openAdd}>＋ Add sale</button>
          </div>
        </div>
        <div style={S.tblWrap}>
          <table style={S.tbl}>
            <thead>
              <tr>
                {["Date","Customer","Price","Qty","Amount","Remarks","C/O","Item","Inclusives",""].map((h, i) => (
                  <th key={h + i} style={{ ...S.th, textAlign: [2,3,4].includes(i) ? "right" : "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length ? paged.map((r) => {
                const isRefund = r.remarks === "Refund" || r.qty < 0;
                return (
                <tr key={r.id} style={{ cursor: "pointer", background: isRefund ? "var(--bg-muted)" : "transparent" }}>
                  <td style={S.td} onClick={() => openEdit(r)}>
                    <span style={{ color: isRefund ? COLORS.coral : "inherit" }}>{fmtDate(r.date)}</span>
                  </td>
                  <td style={S.td}>
                    <button
                      onClick={(e) => { e.stopPropagation(); setCustModal(r.customer); }}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "inherit", fontSize: 12, color: COLORS.blue, fontWeight: 600, textDecoration: "underline", textDecorationStyle: "dotted" }}>
                      {r.customer}
                    </button>
                  </td>
                  <td style={S.tdR} onClick={() => openEdit(r)}>{peso(r.price)}</td>
                  <td style={{ ...S.tdR, color: isRefund ? COLORS.coral : "inherit", fontWeight: isRefund ? 600 : 400 }} onClick={() => openEdit(r)}>{r.qty}</td>
                  <td style={{ ...S.tdR, color: isRefund ? COLORS.coral : "inherit", fontWeight: isRefund ? 600 : 400 }} onClick={() => openEdit(r)}>{peso(r.price * r.qty)}</td>
                  <td style={S.td} onClick={() => openEdit(r)}><Badge label={r.remarks} /></td>
                  <td style={S.td} onClick={() => openEdit(r)}>{r.co}</td>
                  <td style={S.td} onClick={() => openEdit(r)}><Pill label={r.item} /></td>
                  <td style={S.td} onClick={() => openEdit(r)}>
                    {(r.inclusives || []).length > 0
                      ? r.inclusives.map((inc) => <Pill key={inc} label={inc} />)
                      : <span style={{ color: "#a8a29e", fontSize: 11 }}>—</span>}
                  </td>
                  <td style={S.td}>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setReceipt(r); }}
                        title="View receipt"
                        style={{
                          background: "none", border: "none", cursor: "pointer", padding: 4,
                          color: "#a8a29e", borderRadius: 6, display: "flex", alignItems: "center",
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = COLORS.blue}
                        onMouseLeave={(e) => e.currentTarget.style.color = "#a8a29e"}
                      >
                        <Eye size={15} />
                      </button>
                      {r.qty > 0 && r.remarks !== "Refund" && (
                        <button
                          onClick={(e) => { e.stopPropagation(); setReturnRow(r); }}
                          title="Process Return"
                          style={{
                            background: "none", border: "none", cursor: "pointer", padding: 4,
                            color: "#a8a29e", borderRadius: 6, display: "flex", alignItems: "center",
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.color = COLORS.coral}
                          onMouseLeave={(e) => e.currentTarget.style.color = "#a8a29e"}
                        >
                          <RotateCcw size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
                );
              }) : null}
              {paged.length === 0 && (
                <tr><td colSpan={10} style={{ padding: 0 }}><EmptyState message="No sales match your filter." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} totalPages={totalPages} total={filtered.length} perPage={PER_PAGE} onPageChange={setCurrentPage} />
      </div>
    </div>
  );
}