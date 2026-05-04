import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, User, Briefcase, Mail, Building, Loader2 } from "lucide-react";
import EmployeeTable from "../components/EmployeeTable";
import EmployeeForm from "../components/EmployeeForm";
import { useEmployees } from "../context/EmployeeContext";
import { useToast } from "../components/Toast";

export default function EmployeesPage() {
  const { employees, toggleStatus, deleteEmployee, updateEmployee, loading } = useEmployees();
  const { addToast } = useToast();
  
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [viewMode, setViewMode] = useState(null); // "view" | "edit" | null

  // Edit state
  const [editForm, setEditForm] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (selectedEmployee && viewMode === "edit") {
      setEditForm({
        name: selectedEmployee.name || "",
        email: selectedEmployee.email || "",
        department: selectedEmployee.department || "",
        position: selectedEmployee.position || selectedEmployee.role || "",
      });
    }
  }, [selectedEmployee, viewMode]);

  const closePanel = () => {
    setSelectedEmployee(null);
    setViewMode(null);
    setEditForm({});
  };

  const handleSave = async () => {
    if (!editForm.name.trim() || !editForm.email.trim() || !editForm.position.trim()) {
      addToast("Please fill all required fields", "warning");
      return;
    }
    setSubmitting(true);
    try {
      await updateEmployee(selectedEmployee.id, {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        department: editForm.department.trim(),
        position: editForm.position.trim(),
      });
      // Update selected employee in view
      setSelectedEmployee((prev) => ({
        ...prev,
        ...editForm,
      }));
      setViewMode("view");
    } catch (err) {
      // Error handled by context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 px-8 py-6 w-full">
      {/* Page title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
      >
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Employees
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Manage your team members and their information
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsAddFormOpen(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </motion.button>
      </motion.div>

      {/* Loading state or Table */}
      {loading && employees.length === 0 ? (
        <div className="flex items-center justify-center p-12">
           <Loader2 className="w-8 h-8 animate-spin" style={{ color: "var(--text-muted)" }} />
        </div>
      ) : (
        <EmployeeTable
          employees={employees}
          toggle={toggleStatus}
          remove={deleteEmployee}
          showViewEdit={true}
          onView={(emp) => {
            setSelectedEmployee(emp);
            setViewMode("view");
          }}
          onEdit={(emp) => {
            setSelectedEmployee(emp);
            setViewMode("edit");
          }}
        />
      )}

      {/* Detail / Edit slide-over */}
      <AnimatePresence>
        {selectedEmployee && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={closePanel}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed right-0 top-0 h-full w-full max-w-md z-50 shadow-2xl"
              style={{
                background: "var(--surface)",
                borderLeft: "1px solid var(--glass-border)",
              }}
            >
              {/* Panel Header */}
              <div
                className="flex items-center justify-between px-6 h-16"
                style={{ borderBottom: "1px solid var(--glass-border)" }}
              >
                <h2
                  className="text-lg font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {viewMode === "edit" ? "Edit Employee" : "Employee Details"}
                </h2>
                <button
                  onClick={closePanel}
                  className="p-2 rounded-lg transition-colors"
                  style={{ color: "var(--text-muted)" }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Panel Content */}
              <div className="p-6 space-y-6">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-purple-600 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                    {selectedEmployee.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3
                      className="text-xl font-bold truncate"
                      style={{ color: "var(--text-primary)" }}
                      title={selectedEmployee.name}
                    >
                      {selectedEmployee.name}
                    </h3>
                    <p className="text-sm truncate" style={{ color: "var(--text-muted)" }}>
                      {selectedEmployee.position || selectedEmployee.role || "—"}
                    </p>
                  </div>
                </div>

                {/* Fields */}
                <div className="space-y-4">
                  <DetailField
                    icon={User}
                    label="Full Name"
                    value={viewMode === "edit" ? editForm.name : selectedEmployee.name}
                    editable={viewMode === "edit"}
                    onChange={(val) => setEditForm(prev => ({ ...prev, name: val }))}
                  />
                  <DetailField
                    icon={Briefcase}
                    label="Role / Position"
                    value={viewMode === "edit" ? editForm.position : (selectedEmployee.position || selectedEmployee.role || "—")}
                    editable={viewMode === "edit"}
                     onChange={(val) => setEditForm(prev => ({ ...prev, position: val }))}
                  />
                  <DetailField
                    icon={Mail}
                    label="Email"
                    value={viewMode === "edit" ? editForm.email : (selectedEmployee.email || "—")}
                    editable={viewMode === "edit"}
                     onChange={(val) => setEditForm(prev => ({ ...prev, email: val }))}
                  />
                  <DetailField
                    icon={Building}
                    label="Department"
                    value={viewMode === "edit" ? editForm.department : (selectedEmployee.department || "—")}
                    editable={viewMode === "edit"}
                     onChange={(val) => setEditForm(prev => ({ ...prev, department: val }))}
                  />
                </div>

                {/* Status */}
                <div className="glass-card p-4">
                  <p
                    className="text-xs font-semibold uppercase tracking-wider mb-2"
                    style={{ color: "var(--text-muted)" }}
                  >
                    Current Status
                  </p>
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
                      selectedEmployee.status === "Present"
                        ? "bg-success-muted text-success"
                        : "bg-danger-muted text-danger"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        selectedEmployee.status === "Present"
                          ? "bg-success animate-pulse"
                          : "bg-danger"
                      }`}
                    />
                    {selectedEmployee.status}
                  </span>
                </div>

                {viewMode === "edit" && (
                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setViewMode("view")} className="btn-secondary flex-1 justify-center" disabled={submitting}>
                      Cancel
                    </button>
                    <button onClick={handleSave} className="btn-primary flex-1 justify-center" disabled={submitting}>
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                    </button>
                  </div>
                )}
                
                {viewMode === "view" && (
                  <div className="flex gap-3 pt-2">
                     <button onClick={() => setViewMode("edit")} className="btn-primary w-full justify-center">
                      Edit Employee
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <EmployeeForm 
        isOpen={isAddFormOpen} 
        onClose={() => setIsAddFormOpen(false)} 
      />
    </div>
  );
}

function DetailField({ icon: Icon, label, value, editable, onChange }) {
  return (
    <div className="space-y-1.5">
      <label
        className="text-xs font-semibold uppercase tracking-wider flex items-center gap-2"
        style={{ color: "var(--text-muted)" }}
      >
        <Icon className="w-3.5 h-3.5" />
        {label}
      </label>
      {editable ? (
        <input
          className="input-field"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <p
          className="text-sm font-medium px-1"
          style={{ color: "var(--text-primary)" }}
        >
          {value}
        </p>
      )}
    </div>
  );
}
