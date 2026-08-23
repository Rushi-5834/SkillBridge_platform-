import React from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { T } from "../../config/tokens.js";

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl border shadow-lg"
      style={{ background: isError ? "#FEF2F2" : "#F0FDF4", borderColor: isError ? "#FECACA" : "#BBF7D0", color: isError ? T.error : T.success }}
      role="status"
    >
      {isError ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
      <span className="text-sm font-medium">{toast.message}</span>
      <button onClick={onClose} className="ml-2" aria-label="Dismiss"><X size={14} /></button>
    </div>
  );
}
