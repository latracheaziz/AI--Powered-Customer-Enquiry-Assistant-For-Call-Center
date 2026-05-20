import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import Sparkline from "./Sparkline";

/**
 * Reusable stat card with trend indicator, sparkline chart,
 * animated entrance, and modern hover effects.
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
      iconBg: "bg-brand-500/10",
      iconColor: "text-brand-400",
      iconGlow: "rgba(99,102,241,0.4)",
      gradientFrom: "#6366f1",
      gradientTo: "#8b5cf6",
      borderHover: "rgba(99,102,241,0.35)",
      shadowHover: "rgba(99,102,241,0.15)",
      sparkColor: "#6366f1",
    },
    success: {
      iconBg: "bg-success/10",
      iconColor: "text-success",
      iconGlow: "rgba(16,185,129,0.4)",
      gradientFrom: "#10b981",
      gradientTo: "#34d399",
      borderHover: "rgba(16,185,129,0.35)",
      shadowHover: "rgba(16,185,129,0.12)",
      sparkColor: "#10b981",
    },
    danger: {
      iconBg: "bg-danger/10",
      iconColor: "text-danger",
      iconGlow: "rgba(239,68,68,0.4)",
      gradientFrom: "#ef4444",
      gradientTo: "#f87171",
      borderHover: "rgba(239,68,68,0.35)",
      shadowHover: "rgba(239,68,68,0.12)",
      sparkColor: "#ef4444",
    },
    warning: {
      iconBg: "bg-warning/10",
      iconColor: "text-warning",
      iconGlow: "rgba(245,158,11,0.4)",
      gradientFrom: "#f59e0b",
      gradientTo: "#fbbf24",
      borderHover: "rgba(245,158,11,0.35)",
      shadowHover: "rgba(245,158,11,0.12)",
      sparkColor: "#f59e0b",
    },
  };

  const colors = colorMap[color] || colorMap.brand;

  const TrendIcon =
    trend === "up" ? TrendingUp : trend === "down" ? TrendingDown : Minus;

  const trendColor =
    trend === "up"
      ? "text-success bg-success/10"
      : trend === "down"
      ? "text-danger bg-danger/10"
      : "text-surface-400 bg-surface-700/50";

  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.015 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className="group relative glass-card p-5 cursor-default overflow-hidden"
      id={`card-${title?.toLowerCase().replace(/\s+/g, "-")}`}
      style={{ '--card-border-hover': colors.borderHover }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = colors.borderHover;
        e.currentTarget.style.boxShadow = `0 16px 48px ${colors.shadowHover}, 0 4px 16px rgba(0,0,0,0.08)`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = '';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {/* Animated top-edge gradient accent */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-400"
        style={{ background: `linear-gradient(90deg, transparent, ${colors.gradientFrom}, ${colors.gradientTo}, transparent)` }}
      />

      {/* Gradient overlay on hover */}
      <div
        className="absolute inset-0 rounded-[inherit] opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `linear-gradient(135deg, ${colors.gradientFrom}08, transparent 60%)` }}
      />

      {/* Inner top shine */}
      <div className="absolute top-0 left-0 right-0 h-12 opacity-60 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%)' }}
      />

      <div className="relative z-10">
        {/* Header: icon + trend */}
        <div className="flex items-center justify-between mb-4">
          <motion.div
            whileHover={{ scale: 1.15, rotate: -8 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            className={`p-2.5 rounded-xl ${colors.iconBg} transition-all duration-300`}
            style={{ '--icon-glow': colors.iconGlow }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 0 20px ${colors.iconGlow}`; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; }}
          >
            {Icon && <Icon className={`w-5 h-5 ${colors.iconColor}`} />}
          </motion.div>

          {trend && (
            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${trendColor}`}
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
              className="text-3xl font-extrabold tracking-tight"
              style={{ color: "var(--text-primary)", letterSpacing: '-1.5px' }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              {value}
            </motion.h3>
            <p className="text-[13px] font-medium" style={{ color: "var(--text-muted)" }}>
              {title}
            </p>
          </div>

          {sparkData && (
            <div className="flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
              <Sparkline
                data={sparkData}
                color={colors.sparkColor}
                width={72}
                height={28}
              />
            </div>
          )}
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-[2px] rounded-full overflow-hidden"
          style={{ background: 'var(--border-subtle, rgba(0,0,0,0.06))' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${colors.gradientFrom}, ${colors.gradientTo})` }}
            initial={{ width: 0 }}
            animate={{ width: '70%' }}
            transition={{ duration: 1, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
          />
        </div>
      </div>
    </motion.div>
  );
}