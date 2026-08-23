import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import api, { getToken, setToken as persistToken, ApiError } from "../services/api.js";

const AppContext = createContext(null);

// Seeded demo accounts (see backend app/seed.py) — the Role Switcher authenticates
// against the corresponding account for each role rather than using static mock data.
const DEMO_ACCOUNTS = {
  student: { email: "priya@skillbridge.demo", password: "demo123" },
  industry: { email: "hr@techcorp.demo", password: "demo123" },
  academia: { email: "admin@gpi.demo", password: "demo123" },
};

const ROLE_LABELS = {
  student: "Student",
  industry: "Industry Partner",
  academia: "Academia",
};

function initialsFromName(name) {
  if (!name) return "";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = parts[0][0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function AppProvider({ children }) {
  const [role, setRoleState] = useState("student");
  const [view, setView] = useState("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // --- Auth / session state ---
  const [token, setTokenState] = useState(() => getToken());
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const closeToast = useCallback(() => setToast(null), []);

  const simulateLoad = useCallback(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 900);
  }, []);

  // Authenticate against the backend using the seeded demo account for the given role,
  // store the JWT, and hydrate the current user from /api/me.
  const authenticateAs = useCallback(async (roleKey) => {
    const account = DEMO_ACCOUNTS[roleKey];
    if (!account) return;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const { access_token } = await api.auth.login(account.email, account.password);
      persistToken(access_token);
      setTokenState(access_token);
      const user = await api.auth.me();
      setCurrentUser(user);
      setRoleState(roleKey);
      setView("dashboard");
    } catch (err) {
      const message = err instanceof ApiError ? err.message : "Unable to sign in right now.";
      setAuthError(message);
      showToast(`Sign-in failed: ${message}`, "error");
      persistToken(null);
      setTokenState(null);
      setCurrentUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [showToast]);

  // On first load: reuse a stored token if it's still valid, otherwise sign in
  // as the default (student) demo account so the app has a live session immediately.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const existing = getToken();
      if (existing) {
        try {
          const user = await api.auth.me();
          if (cancelled) return;
          setTokenState(existing);
          setCurrentUser(user);
          setRoleState(user.role);
          setAuthLoading(false);
          return;
        } catch {
          // Stored token is invalid or expired — fall through to a fresh login.
          persistToken(null);
          setTokenState(null);
        }
      }
      if (!cancelled) await authenticateAs("student");
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setRole = useCallback((r) => {
    if (r === role) return;
    authenticateAs(r);
  }, [role, authenticateAs]);

  const logout = useCallback(() => {
    persistToken(null);
    setTokenState(null);
    setCurrentUser(null);
  }, []);

  const roleLabel = ROLE_LABELS[role] || "";
  // Students are identified by name; industry/academia by their organization (falls back to name).
  const userLabel = role === "student"
    ? currentUser?.name || ""
    : currentUser?.organization || currentUser?.name || "";
  const initials = initialsFromName(currentUser?.name);

  const value = {
    role, setRole,
    view, setView,
    mobileOpen, setMobileOpen,
    selectedOpp, setSelectedOpp,
    selectedCandidate, setSelectedCandidate,
    loading, setLoading, simulateLoad,
    toast, showToast, closeToast,
    token, currentUser, authLoading, authError, logout,
    userLabel, roleLabel, initials,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within an AppProvider");
  return ctx;
}
