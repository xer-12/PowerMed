import { S } from "../styles/tokens";
import { AlertTriangle } from "./Icons";
import { createPortal } from "react-dom";

export default function AlertModal({ title, message, onClose }) {
  return createPortal(
    <div style={S.modalBg} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={S.modal}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <div style={{ padding: 8, background: "#fff7ed", borderRadius: "50%", color: "#ea580c" }}>
            <AlertTriangle size={24} />
          </div>
          <h3 style={{ fontSize: 16, fontWeight: 600, margin: 0, color: "var(--text-main)" }}>{title}</h3>
        </div>
        <p style={{ fontSize: 14, color: "var(--text-sub)", margin: "0 0 24px", lineHeight: 1.5 }}>
          {message}
        </p>
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button style={S.btnPrimary} onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
