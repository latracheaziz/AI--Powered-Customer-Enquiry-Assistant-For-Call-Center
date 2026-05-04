/**
 * Reusable toast notification component.
 *
 * Supports success, error, and info variants with auto-dismiss.
 * Renders fixed at bottom-right with slide-in animation.
 */

import { useState, useEffect, useCallback, createContext, useContext } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Info, X } from "lucide-react";

// ─── Toast Context ────────────────────────────────────
const ToastContext = createContext();

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "success", duration = 4000) => {
    const id = ++toastId;
    setToasts((prev) => [...prev, { id, message, type, duration }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

// ─── Toast Container ──────────────────────────────────
function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── Single Toast ─────────────────────────────────────
const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
};

const colors = {
  success: { bg: "rgba(16, 185, 129, 0.15)", border: "rgba(16, 185, 129, 0.3)", text: "#10b981" },
  error: { bg: "rgba(239, 68, 68, 0.15)", border: "rgba(239, 68, 68, 0.3)", text: "#ef4444" },
  info: { bg: "rgba(99, 102, 241, 0.15)", border: "rgba(99, 102, 241, 0.3)", text: "#6366f1" },
};

function Toast({ toast, onDismiss }) {
  const { message, type, duration } = toast;
  const Icon = icons[type] || Info;
  const color = colors[type] || colors.info;

  useEffect(() => {
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [duration, onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0, x: 60, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="pointer-events-auto flex items-center gap-3 pl-4 pr-3 py-3 rounded-xl shadow-2xl max-w-sm"
      style={{
        background: "var(--surface)",
        border: `1px solid ${color.border}`,
        backdropFilter: "blur(20px)",
      }}
    >
      <Icon className="w-5 h-5 flex-shrink-0" style={{ color: color.text }} />
      <p className="text-sm font-medium flex-1" style={{ color: "var(--text-primary)" }}>
        {message}
      </p>
      <button
        onClick={onDismiss}
        className="p-1 rounded-lg transition-colors"
        style={{ color: "var(--text-muted)" }}
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}
