import React from "react";
import { T } from "../../config/tokens.js";

export default function ReadinessRing({ value }) {
  const r = 54, c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const tone = value >= 75 ? T.success : value >= 50 ? T.warning : T.error;
  return (
    <svg width="140" height="140" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r={r} fill="none" stroke="#EEF2F7" strokeWidth="12" />
      <circle
        cx="70" cy="70" r={r} fill="none" stroke={tone} strokeWidth="12"
        strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round"
        transform="rotate(-90 70 70)"
      />
      <text x="70" y="66" textAnchor="middle" fontSize="28" fontWeight="700" fill={T.dark}>{value}%</text>
      <text x="70" y="86" textAnchor="middle" fontSize="11" fill={T.muted}>Readiness</text>
    </svg>
  );
}
