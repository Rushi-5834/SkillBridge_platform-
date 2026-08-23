import React from "react";
import { Loader2 } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";

const ROLES = [
  { key: "student", label: "Student" },
  { key: "industry", label: "Industry" },
  { key: "academia", label: "Academia" },
];

export default function RoleSwitcher() {
  const { role, setRole, authLoading } = useApp();
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-1 p-1 rounded-lg" style={{ background: "#F1F5F9" }}>
        {ROLES.map((r) => (
          <button
            key={r.key}
            onClick={() => setRole(r.key)}
            disabled={authLoading}
            className="px-3 py-1.5 rounded-md text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60"
            style={{
              background: role === r.key ? "#fff" : "transparent",
              color: role === r.key ? "#0F172A" : "#64748B",
              boxShadow: role === r.key ? "0 1px 2px rgba(15,23,42,0.08)" : "none",
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
      {authLoading && <Loader2 size={14} className="animate-spin" color="#64748B" />}
    </div>
  );
}
