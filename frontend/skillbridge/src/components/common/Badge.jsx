import React from "react";
import { T } from "../../config/tokens.js";
import { STATUS_TONE } from "../../utils/helpers.js";

export function Badge({ children, tone = "muted" }) {
  const tones = {
    success: { bg: "#F0FDF4", fg: T.success, bd: "#BBF7D0" },
    warning: { bg: "#FFFBEB", fg: "#B45309", bd: "#FDE68A" },
    error: { bg: "#FEF2F2", fg: T.error, bd: "#FECACA" },
    primary: { bg: "#EFF6FF", fg: T.primaryDark, bd: "#BFDBFE" },
    muted: { bg: "#F1F5F9", fg: T.muted, bd: T.border },
  };
  const c = tones[tone] || tones.muted;
  return (
    <span
      className="inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md border"
      style={{ background: c.bg, color: c.fg, borderColor: c.bd }}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  return <Badge tone={STATUS_TONE[status] || "muted"}>{status}</Badge>;
}

export default Badge;
