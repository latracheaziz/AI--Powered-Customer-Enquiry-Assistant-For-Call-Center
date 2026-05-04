import { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { employeeAPI } from "../services/api";
import { useAuth } from "./AuthContext";
import { useToast } from "../components/Toast";

const EmployeeContext = createContext();

export function EmployeeProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();
  
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ─── Fetch All Employees ─────────────────────────────
  const fetchEmployees = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const { data } = await employeeAPI.getAll();
      const mappedData = data.map(e => ({
        ...e,
        status: e.status === "active" ? "Present" : (e.status === "inactive" ? "Absent" : e.status)
      }));
      setEmployees(mappedData);
    } catch (err) {
      console.error("Failed to fetch employees:", err);
      setError("Failed to load employees.");
      addToast("Failed to load employees.", "error");
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, addToast]);

  // Initial fetch on mount / auth state change
  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // ─── Add Employee ────────────────────────────────────
  const addEmployee = async (employeeData) => {
    try {
      // Data expected: name, email, department, position, salary, etc.
      const { data } = await employeeAPI.create(employeeData);
      data.status = data.status === "active" ? "Present" : (data.status === "inactive" ? "Absent" : data.status);
      setEmployees((prev) => [...prev, data]);
      addToast("Employee added successfully", "success");
      return data;
    } catch (err) {
      console.error("Failed to add employee", err);
      addToast(err.response?.data?.detail || "Failed to add employee", "error");
      throw err;
    }
  };

  // ─── Update Employee ─────────────────────────────────
  const updateEmployee = async (id, employeeData) => {
    try {
      const { data } = await employeeAPI.update(id, employeeData);
      setEmployees((prev) => prev.map((e) => (e.id === id ? data : e)));
      addToast("Employee updated successfully", "success");
      return data;
    } catch (err) {
      console.error("Failed to update employee", err);
      addToast(err.response?.data?.detail || "Failed to update employee", "error");
      throw err;
    }
  };

  // ─── Toggle Status ───────────────────────────────────
  const toggleStatus = async (id) => {
    const employee = employees.find((e) => e.id === id);
    if (!employee) return;
    
    const newStatus = employee.status === "Present" ? "Absent" : "Present";

    // Optimistic UI update
    setEmployees((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
    );

    try {
      await employeeAPI.update(id, { status: newStatus });
    } catch (err) {
      // Revert on failure
      setEmployees((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: employee.status } : e))
      );
      addToast("Failed to update status", "error");
    }
  };

  // ─── Delete Employee ─────────────────────────────────
  const deleteEmployee = async (id) => {
    try {
      await employeeAPI.delete(id);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
      addToast("Employee deleted successfully", "success");
    } catch (err) {
      console.error("Failed to delete employee", err);
      addToast("Failed to delete employee", "error");
      throw err;
    }
  };

  // ─── Stats Calculation ───────────────────────────────
  const stats = useMemo(() => {
    const total = employees.length;
    const present = employees.filter((e) => e.status === "Present").length;
    const absent = total - present;
    const rate = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, rate };
  }, [employees]);

  return (
    <EmployeeContext.Provider
      value={{
        employees,
        loading,
        error,
        fetchEmployees,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        toggleStatus,
        stats,
      }}
    >
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  const ctx = useContext(EmployeeContext);
  if (!ctx) throw new Error("useEmployees must be used within EmployeeProvider");
  return ctx;
}
