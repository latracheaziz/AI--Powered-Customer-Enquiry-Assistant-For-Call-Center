/**
 * Centralized API service layer.
 *
 * - Single Axios instance with base URL from environment
 * - Automatic JWT injection via request interceptor
 * - 401 response handling (auto-logout on expired token)
 */

import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ─── Request Interceptor: attach JWT ──────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor: handle 401 ─────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      // Dispatch a custom event so AuthContext can react
      window.dispatchEvent(new Event("auth:logout"));
    }
    return Promise.reject(error);
  }
);

// ─── Auth Endpoints ───────────────────────────────────
export const authAPI = {
  login: (email, password) =>
    api.post("/auth/login", { email, password }),

  register: (email, password, full_name) =>
    api.post("/auth/register", { email, password, full_name }),

  getMe: () => api.get("/auth/me"),
};

// ─── Employee Endpoints ───────────────────────────────
export const employeeAPI = {
  getAll: () => api.get("/employees/"),

  getById: (id) => api.get(`/employees/${id}`),

  create: (data) => api.post("/employees/", data),

  update: (id, data) => api.put(`/employees/${id}`, data),

  delete: (id) => api.delete(`/employees/${id}`),
};

// ─── Calls & Analytics Endpoints ──────────────────────
export const callsAPI = {
  analyzeAudio: (formData) => api.post("/calls/analyze", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000, // 60s — audio files can be large
  }),
  getCallById: (id) => api.get(`/calls/${id}`),
  getMyHistory: () => api.get("/calls/history/me"),
  getAllHistory: () => api.get("/calls/history/all"),
  getEmployeeHistory: (id) => api.get(`/calls/history/employee/${id}`),
  getDashboardStats: () => api.get("/calls/dashboard/stats"),
};

export default api;
