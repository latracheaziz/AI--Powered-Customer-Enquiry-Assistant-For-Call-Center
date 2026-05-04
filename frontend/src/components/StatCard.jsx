import { motion } from "framer-motion";
import Sparkline from "./Sparkline";

/**
 * Stat card with score, trend indicator, and optional sparkline.
 * Uses themed CSS variables for dark/light support.
 */
export default function StatCard({
  icon: Icon,
  label,
  value,
  delta,
  trend = "up",
  color = "#6366f1",
  sparkData,
  suffix = "",
  onClick,
}) {
  const isPositive = trend === "up";

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={onClick}
      className={`glass-card p-5 overflow-hidden group cursor-default transition-all duration-300 ${
        onClick ? "cursor-pointer" : ""
      }`}
      style={{
        boxShadow: "var(--shadow-card)",
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div
          className="p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110"
          style={{ background: `${color}15` }}
        >
          {Icon && <Icon className="w-5 h-5" style={{ color }} />}
        </div>

        {delta !== undefined && (
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
              isPositive
                ? "text-success bg-success-muted"
                : "text-danger bg-danger-muted"
            }`}
          >
            <span>{isPositive ? "↑" : "↓"}</span>
            <span>{Math.abs(delta)}{suffix}</span>
          </div>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h4
            className="text-3xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            {value}
          </h4>
          <p
            className="text-sm font-medium mt-0.5"
            style={{ color: "var(--text-muted)" }}
          >
            {label}
          </p>
        </div>

        {sparkData && sparkData.length > 1 && (
          <div className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
            <Sparkline
              data={sparkData}
              color={color}
              width={72}
              height={28}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
