import React from "react";
import { T } from "../../config/tokens.js";

export default function Button({ children, variant = "primary", size = "md", className = "", disabled, ...props }) {
  const base = "inline-flex items-center justify-center gap-2 font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "text-xs px-3 py-1.5 rounded-md", md: "text-sm px-4 py-2.5 rounded-lg", lg: "text-base px-5 py-3 rounded-lg" };
  const variants = {
    primary: "text-white",
    secondary: "bg-white",
    destructive: "text-white",
    ghost: "bg-transparent",
  };
  const styleMap = {
    primary: { background: disabled ? "#94A3B8" : T.primary, borderColor: T.primary },
    secondary: { background: "#fff", color: T.dark, borderColor: T.border },
    destructive: { background: disabled ? "#F3A6A6" : T.error, borderColor: T.error },
    ghost: { background: "transparent", color: T.muted, borderColor: "transparent" },
  };
  return (
    <button
      className={`${base} ${sizes[size]} ${variants[variant]} border ${className}`}
      style={{ ...styleMap[variant], focusRingColor: T.primary }}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
