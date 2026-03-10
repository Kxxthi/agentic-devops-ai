import React from "react";

/**
 * Reusable Filter Bar Component
 * Provides consistent filter functionality across all pages
 */
export default function FilterBar({
  filters = [],
  activeFilter,
  onFilterChange,
  className = "",
  showSearch = false,
  searchValue = "",
  onSearchChange,
  searchPlaceholder = "Search...",
}) {
  return (
    <div className={`filters-bar ${className}`}>
      {/* Search Input */}
      {showSearch && (
        <input
          type="text"
          className="input"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange?.(e.target.value)}
          style={{ maxWidth: "250px" }}
        />
      )}

      {/* Filter Buttons */}
      {filters.map((filter, index) => (
        <button
          key={filter.id || index}
          className={`filter-btn ${activeFilter === filter.id ? "active" : ""}`}
          onClick={() => onFilterChange(filter.id)}
        >
          {filter.icon && <span className="mr-2">{filter.icon}</span>}
          {filter.label}
          {filter.count !== undefined && (
            <span
              className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                activeFilter === filter.id
                  ? "bg-white/20"
                  : "bg-gray-700"
              }`}
            >
              {filter.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/**
 * Filter Group Component - For grouped filters
 */
export function FilterGroup({
  label,
  filters = [],
  activeFilter,
  onFilterChange,
}) {
  return (
    <div className="filter-group">
      <span className="filter-group-label">{label}</span>
      <div className="filter-group-buttons">
        {filters.map((filter, index) => (
          <button
            key={filter.id || index}
            className={`filter-btn ${activeFilter === filter.id ? "active" : ""}`}
            onClick={() => onFilterChange(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Date Range Filter Component
 */
export function DateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) {
  return (
    <div className="date-range-filter flex items-center gap-3">
      <input
        type="date"
        className="input"
        value={startDate}
        onChange={(e) => onStartDateChange?.(e.target.value)}
        style={{ maxWidth: "150px" }}
      />
      <span className="text-muted">to</span>
      <input
        type="date"
        className="input"
        value={endDate}
        onChange={(e) => onEndDateChange?.(e.target.value)}
        style={{ maxWidth: "150px" }}
      />
    </div>
  );
}

/**
 * Status Filter Component
 */
export function StatusFilter({
  statuses = [],
  activeStatus,
  onStatusChange,
}) {
  const statusConfig = {
    all: { label: "All", color: "#94a3b8" },
    success: { label: "Success", color: "#10b981" },
    failed: { label: "Failed", color: "#ef4444" },
    running: { label: "Running", color: "#3b82f6" },
    pending: { label: "Pending", color: "#f59e0b" },
  };

  return (
    <div className="status-filter flex gap-2">
      {statuses.map((status) => {
        const config = statusConfig[status] || { label: status, color: "#94a3b8" };
        return (
          <button
            key={status}
            className={`filter-btn ${activeStatus === status ? "active" : ""}`}
            onClick={() => onStatusChange(status)}
          >
            <span
              className="w-2 h-2 rounded-full mr-2"
              style={{ backgroundColor: config.color }}
            />
            {config.label}
          </button>
        );
      })}
    </div>
  );
}
