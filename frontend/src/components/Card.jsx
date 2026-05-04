import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import Sparkline from "./Sparkline";

/**
 * Reusable stat card with trend indicator, sparkline chart,
 * animated entrance, and hover effects.
 */
export default function Card({
  title,
  value,
  icon: Icon,
  trend,
  trendValue,
  color = "brand",
  sparkData,
}) {
  const colorMap = {
    brand: {
      iconBg: "bg-brand-500/15",
      iconColor: "text-brand-400",
      glow: "group-hover:shadow-[0_0_30px_rgba(99,102,241,0.12)]",
      sparkColor: "#6366f1",
    },
    success: {
      iconBg: "bg-success/15",
      iconColor: "text-success",
      glow: "group-hover:shadow-[0_0_30px_rgba(16,185,129,0.12)]",
      sparkColor: "#10b981",
    },
    danger: {
      iconBg: "bg-danger/15",
      iconColor: "text-danger",
      glow: "group-hover:shadow-[0_0_30px_rgba(239,68,68,0.12)]",
      sparkColor: "#ef4444",
    },
    warning: {
      iconBg: "bg-warning/15",
      iconColor: "text-warning",
      glow: "group-hover:shadow-[0_0_30px_rgba(245,158,11,0.12)]",
      sparkColor: "#f59e0b",
    },
  };

  const colors = colorMap[color] || colorMap.brand;

  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  const trendColor =
    trend === "up"
      ? "text-success bg-success-muted"
      : trend === "down"
      ? "text-danger bg-danger-muted"
      : "text-surface-400 bg-surface-700/50";

  return (
    <motion.div
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      className={`group relative glass-card p-5 cursor-default transition-all duration-300 overflow-hidden ${colors.glow}`}
      id={`card-${title?.toLowerCase().replace(/\s+/g, "-")}`}
    >
      {/* Gradient overlay on hover */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-brand-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      <div className="relative z-10">
        {/* Header: icon + trend */}
        <div className="flex items-center justify-between mb-3">
          <div
            className={`p-2.5 rounded-xl ${colors.iconBg} transition-transform duration-300 group-hover:scale-110`}
          >
            {Icon && <Icon className={`w-5 h-5 ${colors.iconColor}`} />}
          </div>

          {trend && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${trendColor}`}
            >
              <TrendIcon className="w-3 h-3" />
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        {/* Value + sparkline */}
        <div className="flex items-end justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <motion.h3
              className="text-3xl font-bold tracking-tight"
              style={{ color: "var(--text-primary)" }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {value}
            </motion.h3>
            <p className="text-sm font-medium" style={{ color: "var(--text-muted)" }}>
              {title}
            </p>
          </div>

          {sparkData && (
            <div className="flex-shrink-0 opacity-70 group-hover:opacity-100 transition-opacity">
              <Sparkline
                data={sparkData}
                color={colors.sparkColor}
                width={72}
                height={28}
              />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}