/**
 * Authentication context.
 *
 * Manages:
 *  - JWT token in localStorage
 *  - Current user state
 *  - Login / logout actions
 *  - Auto-logout on 401 (via custom event from api.js)
 */

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("access_token");
    // Prevent zombie sessions: if user exists but token is gone, wipe it.
    if (storedUser && !storedToken) {
      localStorage.removeItem("user");
      return null;
    }
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [loading, setLoading] = useState(true); // default true while checking /me
  const [error, setError] = useState(null);

  const isAuthenticated = !!token && !!user;

  // ─── Login ─────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await authAPI.login(email, password);
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setToken(data.access_token);
      setUser(data.user);
      return data;
    } catch (err) {
      const message =
        err.response?.data?.detail || "Login failed. Please check your credentials.";
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Logout ────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
  }, []);

  // ─── Listen for forced logout (401 interceptor) ────
  useEffect(() => {
    const handleForcedLogout = () => logout();
    window.addEventListener("auth:logout", handleForcedLogout);
    return () => window.removeEventListener("auth:logout", handleForcedLogout);
  }, [logout]);

  // ─── Fetch /auth/me to properly validate session ────
  useEffect(() => {
    const fetchMe = async () => {
      if (!token) {
        if (user) logout(); // Force clear if state is somehow mismatched
        setLoading(false);
        return;
      }
      try {
        const { data } = await authAPI.getMe();
        setUser(data);
        localStorage.setItem("user", JSON.stringify(data));
      } catch (err) {
        // If 401, the interceptor will emit auth:logout naturally
        console.error("Failed to fetch user from /me", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchMe();
  }, [token]);

  // ─── Clear error after 5 seconds ──────────────────
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // ─── Update User (local) ──────────────────────────
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const updated = { ...prev, ...partial };
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated, loading, error, login, logout, setError, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
