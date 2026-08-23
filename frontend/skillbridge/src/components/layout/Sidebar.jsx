import React from "react";
import { Target, User, Settings } from "lucide-react";
import { T } from "../../config/tokens.js";
import { NAV } from "../../config/nav.js";
import { useApp } from "../../context/AppContext.jsx";

export default function Sidebar() {
  const { role, view, setView, mobileOpen, setMobileOpen } = useApp();
  const items = NAV[role];
  const bottomItems = [
    { key: "profile", label: "Profile", icon: User },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const content = (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: T.primary }}>
          <Target size={16} color="#fff" />
        </div>
        <span className="font-semibold text-[15px]" style={{ color: T.dark }}>SkillBridge</span>
      </div>
      <nav className="flex-1 px-3 space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = view === item.key;
          return (
            <button
              key={item.key}
              onClick={() => { setView(item.key); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2"
              style={{ background: active ? "#EFF6FF" : "transparent", color: active ? T.primaryDark : T.muted }}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="px-3 pb-4 space-y-0.5 border-t pt-3 mx-3" style={{ borderColor: T.border }}>
        {bottomItems.map((item) => {
          const Icon = item.icon;
          return (
            <button key={item.key} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium" style={{ color: T.muted }}>
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden md:block w-64 shrink-0 border-r" style={{ borderColor: T.border, background: "#fff" }}>
        {content}
      </aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
}
