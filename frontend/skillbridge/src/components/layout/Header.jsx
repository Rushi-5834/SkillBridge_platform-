import React from "react";
import { Menu, Search, Bell } from "lucide-react";
import { T } from "../../config/tokens.js";
import { NAV_TITLES } from "../../config/nav.js";
import { useApp } from "../../context/AppContext.jsx";

export default function Header() {
  const { view, setMobileOpen, roleLabel, userLabel, initials, authLoading } = useApp();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 md:px-6 py-3.5 border-b" style={{ background: "#fff", borderColor: T.border }}>
      <div className="flex items-center gap-3 min-w-0">
        <button className="md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <Menu size={20} color={T.dark} />
        </button>
        <h1 className="text-lg font-semibold truncate" style={{ color: T.dark }}>{NAV_TITLES[view] || "Dashboard"}</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg border" style={{ borderColor: T.border, background: T.bg, minWidth: 220 }}>
          <Search size={15} color={T.muted} />
          <input placeholder="Search..." className="bg-transparent text-sm outline-none w-full" style={{ color: T.dark }} />
        </div>
        <button className="relative p-2 rounded-lg hover:bg-slate-50 focus:outline-none focus-visible:ring-2" aria-label="Notifications">
          <Bell size={18} color={T.muted} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full" style={{ background: T.error }} />
        </button>
        <div className="flex items-center gap-2 pl-2 border-l" style={{ borderColor: T.border }}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: T.dark }}>
            {authLoading ? "" : initials}
          </div>
          <div className="hidden lg:block leading-tight">
            <div className="text-sm font-medium" style={{ color: T.dark }}>{authLoading ? "Signing in…" : userLabel}</div>
            <div className="text-xs" style={{ color: T.muted }}>{roleLabel}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
