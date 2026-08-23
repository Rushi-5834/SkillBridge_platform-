// Unified API client for the SkillBridge backend.
// Handles base URL resolution, JWT attachment, JSON parsing, and error normalization.

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
const TOKEN_KEY = "skillbridge_token";

/** Normalized error shape thrown by every api.* call. */
export class ApiError extends Error {
  constructor(message, status = 0, data = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

/**
 * Core request helper.
 * @param {string} path - API path, e.g. "/api/me"
 * @param {object} options
 * @param {"GET"|"POST"|"PUT"|"PATCH"|"DELETE"} [options.method]
 * @param {object} [options.body] - JSON body
 * @param {object} [options.params] - query string params
 * @param {boolean} [options.auth] - attach Authorization header (default true)
 */
async function request(path, { method = "GET", body, params, auth = true } = {}) {
  let url = `${API_BASE_URL}${path}`;
  if (params) {
    const qs = new URLSearchParams(
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null))
    ).toString();
    if (qs) url += `?${qs}`;
  }

  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = getToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (networkErr) {
    throw new ApiError(
      "Unable to reach the SkillBridge server. Make sure the backend is running and reachable.",
      0
    );
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    if (data) {
      if (typeof data.detail === "string") message = data.detail;
      else if (Array.isArray(data.detail)) message = data.detail.map((d) => d.msg || JSON.stringify(d)).join("; ");
      else if (data.message) message = data.message;
    }
    if (response.status === 401) {
      // Expired/invalid token — clear it so the app can re-authenticate cleanly.
      setToken(null);
    }
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export const api = {
  health: () => request("/health", { auth: false }),

  auth: {
    login: (email, password) => request("/api/auth/login", { method: "POST", auth: false, params: { email, password } }),
    register: (payload) => request("/api/auth/register", { method: "POST", auth: false, body: payload }),
    me: () => request("/api/me"),
  },

  student: {
    dashboard: () => request("/api/student/dashboard"),
    profile: () => request("/api/student/profile"),
    updateProfile: (payload) => request("/api/student/profile", { method: "PUT", body: payload }),
    gapAnalysis: () => request("/api/student/gap-analysis"),
    learning: () => request("/api/student/learning"),
  },

  assessment: {
    questions: () => request("/api/assessment/questions"),
    submit: (answers) => request("/api/assessment/submit", { method: "POST", body: { answers } }),
  },

  opportunities: {
    list: () => request("/api/opportunities"),
    detail: (id) => request(`/api/opportunities/${id}`),
    apply: (id) => request(`/api/opportunities/${id}/apply`, { method: "POST" }),
  },

  applications: {
    list: () => request("/api/applications"),
  },

  industry: {
    dashboard: () => request("/api/industry/dashboard"),
    createOpportunity: (payload) => request("/api/industry/opportunities", { method: "POST", body: payload }),
    candidates: () => request("/api/industry/candidates"),
    candidateDetail: (id) => request(`/api/industry/candidates/${id}`),
    updateApplication: (id, stage) => request(`/api/industry/applications/${id}`, { method: "PATCH", body: { stage } }),
  },

  academia: {
    dashboard: () => request("/api/academia/dashboard"),
    skillDemand: () => request("/api/academia/skill-demand"),
    readiness: () => request("/api/academia/readiness"),
    collaborations: {
      list: () => request("/api/academia/collaborations"),
      create: (payload) => request("/api/academia/collaborations", { method: "POST", body: payload }),
    },
  },
};

export default api;
