import { motion } from "framer-motion";
import { Users, UserCheck, UserX, Plus, Activity } from "lucide-react";
import { useState } from "react";
import Card from "../components/Card";
import EmployeeTable from "../components/EmployeeTable";
import EmployeeForm from "../components/EmployeeForm";
import { useEmployees } from "../context/EmployeeContext";

export default function DashboardPage() {
  const { employees, toggleStatus, deleteEmployee, stats } = useEmployees();
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);

  const staggerContainer = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const staggerItem = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <div className="flex-1 px-8 py-6 w-full">
      {/* Page title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
      >
        <div>
          <h1
            className="text-2xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            Employee Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            Track attendance and manage your team in real-time
          </p>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setIsAddFormOpen(true)}
          className="btn-primary"
          id="add-employee-btn"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </motion.button>
      </motion.div>

      {/* Stats Grid — full width */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8"
      >
        <motion.div variants={staggerItem}>
          <Card
            title="Total Employees"
            value={stats.total}
            icon={Users}
            trend="up"
            trendValue=""
            color="brand"
          />
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card
            title="Present Today"
            value={stats.present}
            icon={UserCheck}
            trend="up"
            trendValue=""
            color="success"
          />
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card
            title="Absent Today"
            value={stats.absent}
            icon={UserX}
            trend={stats.absent > 0 ? "down" : "up"}
            trendValue=""
            color="danger"
          />
        </motion.div>

        <motion.div variants={staggerItem}>
          <Card
            title="Attendance Rate"
            value={`${stats.rate}%`}
            icon={Activity}
            trend={stats.rate >= 75 ? "up" : "down"}
            trendValue={stats.rate >= 75 ? "Good" : "Low"}
            color="warning"
          />
        </motion.div>
      </motion.div>

      {/* Employee Table */}
      <EmployeeTable
        employees={employees}
        toggle={toggleStatus}
        remove={deleteEmployee}
      />

      <EmployeeForm 
        isOpen={isAddFormOpen} 
        onClose={() => setIsAddFormOpen(false)} 
      />
    </div>
  );
}