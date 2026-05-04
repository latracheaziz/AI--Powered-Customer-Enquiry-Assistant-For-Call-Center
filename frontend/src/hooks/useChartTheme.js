import { useTheme } from "../context/ThemeContext";

/**
 * Provides Recharts-compatible color tokens that
 * adapt to the current theme (dark / light).
 */
export function useChartTheme() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  return {
    isDark,
    grid: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)",
    axis: isDark ? "#6b6b8a" : "#9ca3af",
    tooltip: {
      bg: isDark ? "#1a1a2e" : "#ffffff",
      border: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
      text: isDark ? "#f3f4f6" : "#111827",
      label: isDark ? "#9ca3af" : "#6b7280",
    },
    cursor: isDark ? "rgba(99,102,241,0.08)" : "rgba(99,102,241,0.06)",
    colors: {
      brand: "#6366f1",
      brandLight: "#818cf8",
      success: "#10b981",
      danger: "#ef4444",
      warning: "#f59e0b",
      pink: "#ec4899",
      purple: "#8b5cf6",
      cyan: "#06b6d4",
    },
  };
}
