import React from "react";

/**
 * Reusable Page Header Component
 * Provides consistent header styling across all pages
 */
export default function PageHeader({
  title,
  subtitle,
  icon,
  actions,
  children,
  className = "",
}) {
  return (
    <header className={`dashboard-header animate-fade-in ${className}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          {icon && (
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent-purple flex items-center justify-center shadow-lg">
              {typeof icon === "string" ? (
                <span className="text-xl">{icon}</span>
              ) : (
                icon
              )}
            </div>
          )}

          <div>
            <h1 className="dashboard-title flex items-center gap-3">
              {title}
            </h1>
            {subtitle && (
              <p className="dashboard-subtitle">{subtitle}</p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-3">{actions}</div>
        )}
      </div>

      {/* Custom header children content */}
      {children && <div className="mt-4">{children}</div>}
    </header>
  );
}

/**
 * Stat Card Component - Reusable across all pages
 */
export function StatCard({
  icon,
  value,
  label,
  type = "info",
  trend,
  delay = 0,
}) {
  const typeStyles = {
    info: {
      bg: "rgba(59,130,246,.2)",
      color: "#3b82f6",
      gradient: "from-blue-500/20 to-blue-500/10",
    },
    success: {
      bg: "rgba(16,185,129,.2)",
      color: "#10b981",
      gradient: "from-green-500/20 to-green-500/10",
    },
    error: {
      bg: "rgba(239,68,68,.2)",
      color: "#ef4444",
      gradient: "from-red-500/20 to-red-500/10",
    },
    warning: {
      bg: "rgba(245,158,11,.2)",
      color: "#f59e0b",
      gradient: "from-yellow-500/20 to-yellow-500/10",
    },
    purple: {
      bg: "rgba(139,92,246,.2)",
      color: "#8b5cf6",
      gradient: "from-purple-500/20 to-purple-500/10",
    },
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <div
      className={`stat-card-enhanced animate-slide-up bg-gradient-to-br ${style.gradient}`}
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
    >
      <div
        className={`stat-icon-enhanced`}
        style={{ backgroundColor: style.bg, color: style.color }}
      >
        {icon}
      </div>

      <div className="stat-content-enhanced">
        <div className="stat-value-enhanced">
          {value}
          {label === "SuccessRate" && "%"}
        </div>

        <div className="stat-label-enhanced">{label}</div>

        {trend !== undefined && (
          <span
            className={`stat-trend ${trend >= 0 ? "up" : "down"}`}
          >
            {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Quick Action Button
 */
export function QuickActionButton({
  icon,
  label,
  onClick,
  delay = 0,
}) {
  return (
    <div
      className="quick-action-card animate-scale-in cursor-pointer"
      style={{ animationDelay: `${delay}ms`, opacity: 0 }}
      onClick={onClick}
    >
      <div className="quick-action-icon">{icon}</div>
      <span className="quick-action-label">{label}</span>
    </div>
  );
}
