import { motion } from "framer-motion";
import { Search, Moon, Sun } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

const pageLabels = {
  dashboard: "Dashboard",
  employees: "Employees",
  analytics: "Analytics",
  "employee-analytics": "Analytics / Employee",
  settings: "Settings",
};

/**
 * Top header bar with dynamic breadcrumb, search, and theme toggle.
 */
export default function Header({ activePage }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-between px-8 h-16 sticky top-0 z-30"
      style={{
        borderBottom: "1px solid var(--glass-border)",
        background: "var(--glass-bg)",
        backdropFilter: "blur(20px)",
      }}
      id="main-header"
    >
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <span style={{ color: "var(--text-muted)" }}>Workspace</span>
        <span style={{ color: "var(--text-muted)", opacity: 0.4 }}>/</span>
        <span className="font-medium" style={{ color: "var(--text-primary)" }}>
          {pageLabels[activePage] || "Dashboard"}
        </span>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2">
        {/* Search */}
        <button
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all duration-200"
          style={{
            background: "var(--glass-bg)",
            border: "1px solid var(--glass-border)",
            color: "var(--text-muted)",
          }}
          id="quick-search-btn"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Search</span>
          <kbd
            className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono rounded ml-3"
            style={{
              background: "var(--hover-bg)",
              border: "1px solid var(--glass-border)",
              color: "var(--text-muted)",
            }}
          >
            ⌘K
          </kbd>
        </button>

        {/* Theme toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="p-2 rounded-lg transition-all duration-200"
          style={{
            color: "var(--text-muted)",
            background: "transparent",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--hover-bg)";
            e.currentTarget.style.color = "var(--text-primary)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-muted)";
          }}
          aria-label="Toggle theme"
          id="theme-toggle-btn"
        >
          <AnimatePresenceWrapper theme={theme} />
        </motion.button>
      </div>
    </motion.header>
  );
}

function AnimatePresenceWrapper({ theme }) {
  return theme === "dark" ? (
    <motion.div
      key="sun"
      initial={{ rotate: -90, opacity: 0 }}
      animate={{ rotate: 0, opacity: 1 }}
      exit={{ rotate: 90, opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Sun className="w-5 h-5" />
    </motion.div>
  ) : (
    <motion.div
      key="moon"
      initial={{ rotate: 90, opacity: 0 }}
      animate={{ rotate: 0, opacity: 1 }}
      exit={{ rotate: -90, opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <Moon className="w-5 h-5" />
    </motion.div>
  );
}
