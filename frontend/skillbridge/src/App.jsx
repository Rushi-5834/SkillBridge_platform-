import React from "react";
import { T } from "./config/tokens.js";
import { useApp } from "./context/AppContext.jsx";
import Sidebar from "./components/layout/Sidebar.jsx";
import Header from "./components/layout/Header.jsx";
import RoleSwitcher from "./components/layout/RoleSwitcher.jsx";
import Toast from "./components/common/Toast.jsx";
import AppRouter from "./router/AppRouter.jsx";

export default function App() {
  const { toast, closeToast, simulateLoad } = useApp();

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ fontFamily: "'Inter', ui-sans-serif, system-ui, sans-serif", background: T.bg }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <div className="flex items-center justify-between px-4 md:px-6 pt-4">
          <p className="text-xs" style={{ color: T.muted }}>Demo role switcher — for evaluation purposes</p>
          <RoleSwitcher />
        </div>
        <main className="flex-1 overflow-y-auto px-4 md:px-6 py-5">
          <AppRouter />
        </main>
      </div>
      <Toast toast={toast} onClose={closeToast} />
      <button
        onClick={simulateLoad}
        className="fixed bottom-5 left-5 text-xs px-3 py-2 rounded-lg border bg-white shadow-sm z-40"
        style={{ borderColor: T.border, color: T.muted }}
      >
        Simulate loading state
      </button>
    </div>
  );
}
