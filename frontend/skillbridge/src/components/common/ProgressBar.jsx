import React from "react";
import { T } from "../../config/tokens.js";

export default function ProgressBar({ value, max = 100, tone = "primary", height = 8, label }) {
  const pct = Math.min(100, (value / max) * 100);
  const colors = { primary: T.primary, success: T.success, warning: T.warning, error: T.error };
  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs mb-1" style={{ color: T.muted }}>
          <span>{label}</span>
          <span className="font-medium" style={{ color: T.dark }}>{value}%</span>
        </div>
      )}
      <div className="w-full rounded-full" style={{ background: "#EEF2F7", height }}>
        <div
          className="rounded-full transition-all"
          style={{ width: `${pct}%`, height, background: colors[tone] || colors.primary }}
        />
      </div>
    </div>
  );
}
