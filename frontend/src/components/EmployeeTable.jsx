import { motion, AnimatePresence } from "framer-motion";
import {
  ToggleLeft,
  ToggleRight,
  Trash2,
  Search,
  Filter,
  Eye,
  Edit3,
} from "lucide-react";
import { useState } from "react";

/**
 * Premium themed employee data table with search, filter,
 * animated rows, view/edit/delete actions, and sorting.
 */
export default function EmployeeTable({
  employees,
  toggle,
  remove,
  onView,
  onEdit,
  showViewEdit = false,
  compact = false,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [sortDir, setSortDir] = useState("asc");

  const filtered = employees
    .filter((e) => {
      const matchesSearch =
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.position || e.role || "").toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter =
        filterStatus === "all" || e.status === filterStatus;
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      let valA = a[sortBy]?.toLowerCase?.() || "";
      let valB = b[sortBy]?.toLowerCase?.() || "";
      if (sortDir === "asc") return valA > valB ? 1 : -1;
      return valA < valB ? 1 : -1;
    });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
  };

  const SortIndicator = ({ field }) => {
    if (sortBy !== field) return null;
    return (
      <span className="ml-1 text-brand-400">
        {sortDir === "asc" ? "↑" : "↓"}
      </span>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="glass-card overflow-hidden"
      id="employee-table-section"
    >
      {/* Header bar */}
      <div
        className="px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
        style={{ borderBottom: "1px solid var(--glass-border)" }}
      >
        <div>
          <h2
            className="text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Team Members
          </h2>
          <p
            className="text-sm mt-0.5"
            style={{ color: "var(--text-muted)" }}
          >
            {filtered.length} of {employees.length} employees
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-9 w-44 !py-2 !text-sm"
              id="search-employees"
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-field appearance-none pl-3 pr-8 !py-2 !text-sm cursor-pointer"
              id="filter-status"
            >
              <option value="all">All Status</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
            </select>
            <Filter
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 pointer-events-none"
              style={{ color: "var(--text-muted)" }}
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full" id="employees-table">
          <thead>
            <tr
              className="text-xs uppercase tracking-wider"
              style={{
                borderBottom: "1px solid var(--glass-border)",
                color: "var(--text-muted)",
              }}
            >
              <th
                className="text-left px-6 py-3 font-semibold cursor-pointer select-none hover:text-brand-400 transition-colors"
                onClick={() => handleSort("name")}
              >
                Employee <SortIndicator field="name" />
              </th>
              <th
                className="text-left px-6 py-3 font-semibold cursor-pointer select-none hover:text-brand-400 transition-colors"
                onClick={() => handleSort("position")}
              >
                Role / Position <SortIndicator field="position" />
              </th>
              <th
                className="text-left px-6 py-3 font-semibold cursor-pointer select-none hover:text-brand-400 transition-colors"
                onClick={() => handleSort("status")}
              >
                Status <SortIndicator field="status" />
              </th>
              <th className="text-right px-6 py-3 font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            <AnimatePresence mode="popLayout">
              {filtered.map((e, index) => (
                <motion.tr
                  key={e.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10, height: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="group transition-colors duration-200"
                  style={{
                    borderBottom: "1px solid var(--border-subtle)",
                  }}
                  onMouseEnter={(el) =>
                    (el.currentTarget.style.background = "var(--hover-bg)")
                  }
                  onMouseLeave={(el) =>
                    (el.currentTarget.style.background = "transparent")
                  }
                >
                  {/* Name & avatar */}
                  <td className={`px-6 ${compact ? "py-3" : "py-4"}`}>
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400/80 to-purple-600/80 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0 ring-2"
                        style={{ "--tw-ring-color": "var(--glass-border)" }}
                      >
                        {e.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <span
                          className="font-medium text-sm block"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {e.name}
                        </span>
                        {e.email && (
                          <span className="text-xs block" style={{ color: "var(--text-muted)" }}>
                            {e.email}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Role */}
                  <td className={`px-6 ${compact ? "py-3" : "py-4"}`}>
                    <span
                      className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium"
                      style={{
                        background: "var(--hover-bg)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {e.position || e.role || "—"}
                    </span>
                  </td>

                  {/* Status */}
                  <td className={`px-6 ${compact ? "py-3" : "py-4"}`}>
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        e.status === "Present"
                          ? "bg-success-muted text-success"
                          : "bg-danger-muted text-danger"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          e.status === "Present"
                            ? "bg-success animate-pulse"
                            : "bg-danger"
                        }`}
                      />
                      {e.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className={`px-6 ${compact ? "py-3" : "py-4"} text-right`}>
                    <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity duration-200">
                      {showViewEdit && onView && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onView(e)}
                          className="p-2 rounded-lg transition-all duration-200"
                          style={{ color: "var(--text-muted)" }}
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </motion.button>
                      )}

                      {showViewEdit && onEdit && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onEdit(e)}
                          className="p-2 rounded-lg text-brand-400 transition-all duration-200"
                          title="Edit employee"
                        >
                          <Edit3 className="w-4 h-4" />
                        </motion.button>
                      )}

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => toggle(e.id)}
                        className={`p-2 rounded-lg text-sm transition-all duration-200 ${
                          e.status === "Present"
                            ? "text-success hover:bg-success-muted"
                            : "text-warning hover:bg-warning-muted"
                        }`}
                        title={`Toggle to ${
                          e.status === "Present" ? "Absent" : "Present"
                        }`}
                      >
                        {e.status === "Present" ? (
                          <ToggleRight className="w-5 h-5" />
                        ) : (
                          <ToggleLeft className="w-5 h-5" />
                        )}
                      </motion.button>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => remove(e.id)}
                        className="p-2 rounded-lg hover:text-danger hover:bg-danger-muted transition-all duration-200"
                        style={{ color: "var(--text-muted)" }}
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </motion.button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>

            {/* Empty state */}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center">
                  <div style={{ color: "var(--text-muted)" }}>
                    <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
                    <p className="text-sm font-medium">No employees found</p>
                    <p className="text-xs mt-1 opacity-60">
                      {searchQuery
                        ? "Try adjusting your search criteria"
                        : "Add your first employee to get started"}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}