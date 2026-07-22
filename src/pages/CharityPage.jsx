import { useState, useMemo, useEffect } from "react";
import { COLORS, S } from "../styles/tokens";
import { peso, fmtDate, nextId, getStockBalance } from "../utils/helpers";
import { PRODUCTS } from "../data/seeds";
import { Pill } from "../components/Badge";
import Modal from "../components/Modal";
import { HeartHandshake, Wallet, TrendingUp, BarChart3, Download } from "../components/Icons";
import Pagination, { PER_PAGE } from "../components/Pagination";
import SearchInput from "../components/SearchInput";
import EmptyState from "../components/EmptyState";
import { exportCsv } from "../utils/exportCsv";

export default function CharityPage({ charity, setCharity, inventory, setInventory, products: propProducts, onAddToast }) {
  const products = propProducts || PRODUCTS;

  const [search, setSearch]   = useState("");
  const [modal, setModal]     = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => charity.filter((r) => {
    const sq = search.toLowerCase();
    return !search || r.beneficiary.toLowerCase().includes(sq) || r.item.toLowerCase().includes(sq);
  }), [charity, search]);

  useEffect(() => { setCurrentPage(1); }, [search]);

  const totalQty = filtered.reduce((s, r) => s + r.qty, 0);
  const totalVal = filtered.reduce((s, r) => s + r.qty * r.cost, 0);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged      = filtered.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const handleSave = (row) => {
    if (new Date(row.date) > new Date(Date.now() + 86400000)) {
      const proceed = confirm("⚠ The date is in the future. Save anyway?");
      if (!proceed) return;
    }
    if (editRow) {
      fetch(`http://localhost:3000/api/charity/${editRow.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(row) });
      setCharity((prev) => prev.map((r) => r.id === editRow.id ? row : r));
      
      const newInventory = inventory.map((r) =>
        r.autoFrom?.type === "charity" && r.autoFrom.id === editRow.id
          ? { ...r, date: row.date, variant: row.item, qty: row.qty, cost: row.cost }
          : r
      );
      setInventory(newInventory);

      const updatedInv = newInventory.find(r => r.autoFrom?.type === "charity" && r.autoFrom.id === editRow.id);
      if (updatedInv) {
        fetch(`http://localhost:3000/api/inventory/${updatedInv.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updatedInv) });
      }

      onAddToast && onAddToast(`Updated charity entry for ${row.item}`);
    } else {
      const available = getStockBalance(inventory, row.item);
      if (row.qty > available) {
        const proceed = confirm(
          `⚠ Low stock: only ${available} unit(s) of "${row.item}" on hand, but giving out ${row.qty}.\n\nSave anyway?`
        );
        if (!proceed) return;
      }
      const charityId = nextId();
      setCharity((prev) => [{ ...row, id: charityId }, ...prev]);
      const newInv = { id: nextId(), date: row.date, variant: row.item, cost: row.cost, qty: row.qty, entry: "Out", autoFrom: { type: "charity", id: charityId } };
      setInventory((prev) => [newInv, ...prev]);

      fetch('http://localhost:3000/api/charity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...row, id: charityId }) });
      fetch('http://localhost:3000/api/inventory', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(newInv) });

      onAddToast && onAddToast(`Saved charity entry for ${row.item}`);
    }
  };

  const handleDelete = (id, item) => {
    fetch(`http://localhost:3000/api/charity/${id}`, { method: 'DELETE' });
    const relatedInv = inventory.find(r => r.autoFrom?.type === "charity" && r.autoFrom.id === id);
    if (relatedInv) {
      fetch(`http://localhost:3000/api/inventory/${relatedInv.id}`, { method: 'DELETE' });
    }

    setCharity((prev) => prev.filter((r) => r.id !== id));
    setInventory((prev) => prev.filter((r) => !(r.autoFrom?.type === "charity" && r.autoFrom.id === id)));
    onAddToast && onAddToast(`Deleted charity entry for "${item.beneficiary}"`);
  };

  const openAdd  = () => { setEditRow(null); setModal(true); };
  const openEdit = (r) => { setEditRow(r); setModal(true); };
  const handleClose = () => { setEditRow(null); setModal(false); };

  const handleExport = () => {
    exportCsv(
      "charity.csv",
      ["Date","Beneficiary","Item","Cost","Qty","Amount"],
      filtered.map((r) => [r.date, r.beneficiary, r.item, r.cost, r.qty, r.qty * r.cost])
    );
  };

  return (
    <div style={S.main}>
      {modal && (
        <Modal
          key={editRow?.id ?? "new"}
          type="charity"
          editData={editRow}
          onClose={handleClose}
          onSave={handleSave}
          onDelete={handleDelete}
          products={products}
        />
      )}
      <div className="pm-metrics-row">
        {[
          { label: "Total units given",  value: totalQty,                                               sub: "Units distributed",  color: "#e11d48",    bg: "#ffe4e6",       icon: HeartHandshake },
          { label: "Total value",        value: peso(totalVal),                                         sub: "Total cost",          color: COLORS.amber, bg: COLORS.amberBg, icon: Wallet         },
          { label: "Beneficiaries",      value: [...new Set(charity.map((r) => r.beneficiary))].length, sub: "Unique recipients",   color: COLORS.blue,  bg: COLORS.blueBg,  icon: TrendingUp     },
          { label: "Entries",            value: charity.length,                                         sub: "All records",         color: COLORS.orange,bg: COLORS.orangeBg,icon: BarChart3      },
        ].map((m) => (
          <div key={m.label} className="pm-metric-card" style={{ borderTop: `3.5px solid ${m.color}` }}>
            <div className="pm-metric-card-top">
              <span className="pm-metric-label">{m.label}</span>
              <div className="pm-metric-icon" style={{ background: m.bg, color: m.color }}>
                <m.icon size={24} strokeWidth={2} />
              </div>
            </div>
            <div className="pm-metric-value">{m.value}</div>
            <div className="pm-metric-sub">{m.sub}</div>
          </div>
        ))}
      </div>
      <div style={S.pageHdr}>
        <h2 style={S.pageTitle}>Charity distribution log</h2>
      </div>
      <div style={S.card}>
        <div style={S.cardHdr}>
          <div style={S.searchRow}>
            <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Beneficiary / item…" width={240} />
            <button style={{ ...S.addBtn, background: "#f5f5f4", color: "#44403c", boxShadow: "none" }} onClick={handleExport}>
              <Download size={14} /> Export
            </button>
            <button style={S.addBtn} onClick={openAdd}>＋ Add entry</button>
          </div>
        </div>
        <div style={S.tblWrap}>
          <table style={S.tbl}>
            <thead>
              <tr>
                {["Date","Beneficiary","Cost","Qty","Amount","Item"].map((h, i) => (
                  <th key={h} style={{ ...S.th, textAlign: [2,3,4].includes(i) ? "right" : "left" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length ? paged.map((r) => (
                <tr key={r.id} onClick={() => openEdit(r)} style={{ cursor: "pointer" }}>
                  <td style={S.td}>{fmtDate(r.date)}</td>
                  <td style={S.td}>{r.beneficiary}</td>
                  <td style={S.tdR}>{peso(r.cost)}</td>
                  <td style={S.tdR}>{r.qty}</td>
                  <td style={S.tdR}>{peso(r.qty * r.cost)}</td>
                  <td style={S.td}><Pill label={r.item} /></td>
                </tr>
              )) : null}
              {paged.length === 0 && (
                <tr><td colSpan={6} style={{ padding: 0 }}><EmptyState message="No charity records match your filter." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={currentPage} totalPages={totalPages} total={filtered.length} perPage={PER_PAGE} onPageChange={setCurrentPage} />
      </div>
    </div>
  );
}