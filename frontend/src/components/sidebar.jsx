import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Settings,
  BarChart3,
  LogOut,
  ChevronLeft,
  Zap,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", id: "dashboard" },
  { icon: Users, label: "Employees", id: "employees" },
  { icon: BarChart3, label: "Analytics", id: "analytics" },
  { icon: Settings, label: "Settings", id: "settings" },
];

export default function Sidebar({ activePage, onNavigate }) {
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const { user, logout } = useAuth();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className={`relative flex flex-col h-screen sticky top-0 transition-all duration-300 ease-out ${
        collapsed ? "w-[72px]" : "w-[260px]"
      }`}
      style={{
        borderRight: "1px solid var(--glass-border)",
        background: "var(--glass-bg)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-5 h-16"
        style={{ borderBottom: "1px solid var(--glass-border)" }}
      >
        <div className="relative flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <div className="absolute -inset-1 rounded-lg bg-brand-500/20 blur-md -z-10" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="text-lg font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
            >
              Employ
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          const isHovered = hoveredItem === item.id;

          return (
            <motion.button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              onMouseEnter={() => setHoveredItem(item.id)}
              onMouseLeave={() => setHoveredItem(null)}
              whileTap={{ scale: 0.97 }}
              className="relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
              style={{
                color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
              }}
              id={`nav-${item.id}`}
            >
              {/* Active background */}
              {isActive && (
                <motion.div
                  layoutId="activeNavBg"
                  className="absolute inset-0 rounded-xl"
                  style={{
                    background: "var(--active-bg)",
                    border: "1px solid var(--glass-border)",
                  }}
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}

              {/* Hover background */}
              {isHovered && !isActive && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 rounded-xl"
                  style={{ background: "var(--hover-bg)" }}
                />
              )}

              <Icon
                className={`w-[18px] h-[18px] relative z-10 flex-shrink-0 transition-colors duration-200 ${
                  isActive ? "text-brand-400" : ""
                }`}
                style={{ color: isActive ? undefined : "var(--text-muted)" }}
              />

              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="relative z-10 truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </nav>

      {/* Bottom — User */}
      <div className="p-3" style={{ borderTop: "1px solid var(--glass-border)" }}>
        <div
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors duration-200 cursor-pointer group"
          style={{ color: "var(--text-secondary)" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          <div className="relative flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center text-white text-xs font-bold ring-2 ring-offset-1"
              style={{ "--tw-ring-color": "var(--glass-border)", "--tw-ring-offset-color": "var(--surface)" }}
            >
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : (user?.email ? user.email.charAt(0).toUpperCase() : 'U')}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-success rounded-full" style={{ border: "2px solid var(--surface)" }} />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium truncate" style={{ color: "var(--text-primary)" }}>
                  {user?.full_name || user?.email || "User"}
                </p>
                <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                  {user?.role || "Member"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <LogOut className="w-4 h-4 group-hover:text-danger flex-shrink-0 transition-colors" style={{ color: "var(--text-muted)" }} title="Logout" />
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200 shadow-lg z-50"
        style={{
          background: "var(--surface-800)",
          border: "1px solid var(--glass-border)",
          color: "var(--text-muted)",
        }}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        id="sidebar-toggle"
      >
        <ChevronLeft
          className={`w-3 h-3 transition-transform duration-300 ${
            collapsed ? "rotate-180" : ""
          }`}
        />
      </button>
    </motion.aside>
  );
}