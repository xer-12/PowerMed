import { S } from "../styles/tokens";
import { AlertTriangle } from "./Icons";
import { createPortal } from "react-dom";

export default function ConfirmModal({ title, message, onConfirm, onClose }) {
  return createPortal(
    <div style={S.modalBg} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ padding: 8, background: "#fef2f2", borderRadius: "50%", color: "#dc2626" }}>
            <AlertTriangle size={24} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "var(--text-main)" }}>{title}</h3>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-sub)", margin: "0 0 24px", lineHeight: 1.5 }}>
          {message}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 12 }}>
          <button style={S.btnSecondary} onClick={onClose}>Cancel</button>
          <button 
            style={{ ...S.btnPrimary, background: "#dc2626", boxShadow: "0 4px 14px rgba(220, 38, 38, 0.3)" }} 
            onClick={() => { onConfirm(); onClose(); }}
          >
            Yes, delete
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
