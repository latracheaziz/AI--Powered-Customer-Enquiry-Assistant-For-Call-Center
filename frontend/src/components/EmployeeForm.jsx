import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, X, User, Briefcase, Mail, Building, Loader2, Lock } from "lucide-react";
import { useEmployees } from "../context/EmployeeContext";

/**
 * Modal form for adding new employees.
 * Theme-aware with CSS variables.
 * Connects to the real backend API.
 */
export default function EmployeeForm({ isOpen, onClose }) {
  const { addEmployee } = useEmployees();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  
  const [isFocused, setIsFocused] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !position.trim() || !password.trim()) return;
    
    setSubmitting(true);
    try {
      await addEmployee({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        department: department.trim() || "General",
        position: position.trim(),
        status: "Present",
      });
      // reset forms
      setName("");
      setEmail("");
      setPassword("");
      setDepartment("");
      setPosition("");
      onClose?.();
    } catch (err) {
      console.error(err);
      // error toast relies on EmployeeContext
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={!submitting ? onClose : undefined}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            id="employee-form-modal"
          >
            <div className="w-full max-w-md glass-card p-0 overflow-hidden">
              {/* Header */}
              <div
                className="flex items-center justify-between px-6 py-4"
                style={{ borderBottom: "1px solid var(--glass-border)" }}
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-brand-500/15">
                    <UserPlus className="w-5 h-5 text-brand-400" />
                  </div>
                  <div>
                    <h2
                      className="text-lg font-semibold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      Add Employee
                    </h2>
                    <p
                      className="text-xs"
                      style={{ color: "var(--text-muted)" }}
                    >
                      Fill in the details to add a new team member
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  disabled={submitting}
                  className="p-1.5 rounded-lg transition-all duration-200 disabled:opacity-50"
                  style={{ color: "var(--text-muted)" }}
                  aria-label="Close form"
                  id="close-form-btn"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="emp-name"
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Full Name
                  </label>
                  <div
                    className="relative flex items-center rounded-xl transition-all duration-200"
                    style={{
                      background: "var(--glass-bg)",
                      border:
                        isFocused === "name"
                          ? "1px solid rgba(99,102,241,0.5)"
                          : "1px solid var(--glass-border)",
                      boxShadow:
                        isFocused === "name"
                          ? "0 0 0 3px rgba(99,102,241,0.1)"
                          : "none",
                    }}
                  >
                    <User
                      className="w-4 h-4 ml-3.5 flex-shrink-0"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      id="emp-name"
                      type="text"
                      className="w-full px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                      style={{ color: "var(--text-primary)" }}
                      placeholder="e.g. Ahmed Benali"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      onFocus={() => setIsFocused("name")}
                      onBlur={() => setIsFocused(null)}
                      autoComplete="off"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <label
                    htmlFor="emp-email"
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Email
                  </label>
                  <div
                    className="relative flex items-center rounded-xl transition-all duration-200"
                    style={{
                      background: "var(--glass-bg)",
                      border:
                        isFocused === "email"
                          ? "1px solid rgba(99,102,241,0.5)"
                          : "1px solid var(--glass-border)",
                      boxShadow:
                        isFocused === "email"
                          ? "0 0 0 3px rgba(99,102,241,0.1)"
                          : "none",
                    }}
                  >
                    <Mail
                      className="w-4 h-4 ml-3.5 flex-shrink-0"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      id="emp-email"
                      type="email"
                      className="w-full px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                      style={{ color: "var(--text-primary)" }}
                      placeholder="e.g. ahmed@employ.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onFocus={() => setIsFocused("email")}
                      onBlur={() => setIsFocused(null)}
                      autoComplete="off"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <label
                    htmlFor="emp-password"
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Set Temporary Password
                  </label>
                  <div
                    className="relative flex items-center rounded-xl transition-all duration-200"
                    style={{
                      background: "var(--glass-bg)",
                      border:
                        isFocused === "password"
                          ? "1px solid rgba(99,102,241,0.5)"
                          : "1px solid var(--glass-border)",
                      boxShadow:
                        isFocused === "password"
                          ? "0 0 0 3px rgba(99,102,241,0.1)"
                          : "none",
                    }}
                  >
                    <Lock
                      className="w-4 h-4 ml-3.5 flex-shrink-0"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      id="emp-password"
                      type="password"
                      className="w-full px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                      style={{ color: "var(--text-primary)" }}
                      placeholder="e.g. TempPass123"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onFocus={() => setIsFocused("password")}
                      onBlur={() => setIsFocused(null)}
                      autoComplete="new-password"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Department */}
                <div className="space-y-2">
                  <label
                    htmlFor="emp-dept"
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Department
                  </label>
                  <div
                    className="relative flex items-center rounded-xl transition-all duration-200"
                    style={{
                      background: "var(--glass-bg)",
                      border:
                        isFocused === "dept"
                          ? "1px solid rgba(99,102,241,0.5)"
                          : "1px solid var(--glass-border)",
                      boxShadow:
                        isFocused === "dept"
                          ? "0 0 0 3px rgba(99,102,241,0.1)"
                          : "none",
                    }}
                  >
                    <Building
                      className="w-4 h-4 ml-3.5 flex-shrink-0"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      id="emp-dept"
                      type="text"
                      className="w-full px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                      style={{ color: "var(--text-primary)" }}
                      placeholder="e.g. Sales, Engineering"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      onFocus={() => setIsFocused("dept")}
                      onBlur={() => setIsFocused(null)}
                      autoComplete="off"
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Role/Position */}
                <div className="space-y-2">
                  <label
                    htmlFor="emp-position"
                    className="text-sm font-medium"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    Role / Position
                  </label>
                  <div
                    className="relative flex items-center rounded-xl transition-all duration-200"
                    style={{
                      background: "var(--glass-bg)",
                      border:
                        isFocused === "position"
                          ? "1px solid rgba(99,102,241,0.5)"
                          : "1px solid var(--glass-border)",
                      boxShadow:
                        isFocused === "position"
                          ? "0 0 0 3px rgba(99,102,241,0.1)"
                          : "none",
                    }}
                  >
                    <Briefcase
                      className="w-4 h-4 ml-3.5 flex-shrink-0"
                      style={{ color: "var(--text-muted)" }}
                    />
                    <input
                      id="emp-position"
                      type="text"
                      className="w-full px-3 py-2.5 bg-transparent text-sm focus:outline-none"
                      style={{ color: "var(--text-primary)" }}
                      placeholder="e.g. Manager, Developer"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      onFocus={() => setIsFocused("position")}
                      onBlur={() => setIsFocused(null)}
                      autoComplete="off"
                      required
                      disabled={submitting}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="btn-secondary flex-1 justify-center"
                    id="cancel-form-btn"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!name.trim() || !email.trim() || !position.trim() || submitting}
                    className="btn-primary flex-1 justify-center disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
                    id="submit-employee-btn"
                  >
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : "Add Employee"}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}