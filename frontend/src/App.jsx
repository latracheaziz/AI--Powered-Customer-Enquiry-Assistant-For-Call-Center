import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';

// Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './components/Toast';
import { EmployeeProvider } from './context/EmployeeContext';
import { SidebarProvider } from './context/SidebarContext';
import { LanguageProvider } from './context/LanguageContext';

// Layout & Guards
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import AIAssistantWidget from './components/ui/AIAssistantWidget';

// Common Pages
import LoginPage from './pages/LoginPage';

// Admin Pages
import DashboardPage from './pages/dashbord';
import EmployeesPage from './pages/EmployeesPage';
import AnalyticsPage from './pages/AnalyticsPage';
import EmployeeAnalyticsPage from './pages/EmployeeAnalyticsPage';
import SettingsPage from './pages/SettingsPage';

// Employee Pages
import EmpDashboard from './pages/employee/EmpDashboard';
import EmpStartCall from './pages/employee/EmpStartCall';
import EmpCallAnalytics from './pages/employee/EmpCallAnalytics';
import EmpMyWork from './pages/employee/EmpMyWork';
import EmpTeam from './pages/employee/EmpTeam';
import EmpAnalytics from './pages/employee/EmpAnalytics';
import EmpSettings from './pages/employee/EmpSettings';

// Role-based Router Wrappers
const RoleBasedDashboard = () => {
  const { user } = useAuth();
  return (user?.role === 'employee' || user?.role === 'user') ? <EmpDashboard /> : <DashboardPage />;
};

const RoleBasedAnalytics = () => {
  const { user } = useAuth();
  return (user?.role === 'employee' || user?.role === 'user') ? <EmpAnalytics /> : <AnalyticsPage />;
};

const RoleBasedSettings = () => {
  const { user } = useAuth();
  return (user?.role === 'employee' || user?.role === 'user') ? <EmpSettings /> : <SettingsPage />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Protected Dashboard Layout */}
      <Route element={
        <ProtectedRoute>
          <EmployeeProvider>
            <DashboardLayout />
          </EmployeeProvider>
        </ProtectedRoute>
      }>
        {/* Shared / Role-based Routes */}
        <Route path="/dashboard" element={<RoleBasedDashboard />} />
        <Route path="/analytics" element={<RoleBasedAnalytics />} />
        <Route path="/settings" element={<RoleBasedSettings />} />

        {/* Admin Only Routes */}
        <Route path="/employees" element={<ProtectedRoute allowedRoles={['admin']}><EmployeesPage /></ProtectedRoute>} />
        <Route path="/employee-analytics/:id" element={<ProtectedRoute allowedRoles={['admin']}><EmployeeAnalyticsPage /></ProtectedRoute>} />

        {/* Employee Only Routes */}
        <Route path="/start-call" element={<ProtectedRoute allowedRoles={['employee']}><EmpStartCall /></ProtectedRoute>} />
        <Route path="/call-analytics" element={<ProtectedRoute allowedRoles={['employee']}><EmpCallAnalytics /></ProtectedRoute>} />
        <Route path="/my-work" element={<ProtectedRoute allowedRoles={['employee']}><EmpMyWork /></ProtectedRoute>} />
        <Route path="/team" element={<ProtectedRoute allowedRoles={['employee']}><EmpTeam /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SidebarProvider>
            <LanguageProvider>
              <BrowserRouter>
                <AppRoutes />
                <AIAssistantWidget />
                {/* Keep sonner Toaster as fallback, but ToastProvider handles custom toasts */}
                <Toaster 
                  position="top-right" 
                  toastOptions={{ 
                    style: { background: 'var(--bg-card, var(--glass-bg))', border: '1px solid var(--border-color)', color: 'var(--text-primary)' },
                    className: 'toast-custom' 
                  }} 
                />
              </BrowserRouter>
            </LanguageProvider>
          </SidebarProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}