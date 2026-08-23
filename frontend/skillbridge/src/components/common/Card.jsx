import React from "react";
import { T } from "../../config/tokens.js";

export default function Card({ children, className = "", padded = true, style = {} }) {
  return (
    <div
      className={`rounded-2xl bg-white border ${className}`}
      style={{ borderColor: T.border, boxShadow: "0 1px 2px rgba(15,23,42,0.04)", padding: padded ? 20 : 0, ...style }}
    >
      {children}
    </div>
  );
}
