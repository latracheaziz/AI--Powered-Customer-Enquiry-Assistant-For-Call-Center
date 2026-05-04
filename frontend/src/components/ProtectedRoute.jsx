import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Handle roles - Employee access vs Admin access
  if (allowedRoles) {
    const isSuperAdmin = user.role === 'super_admin';
    const isStandardUser = user.role === 'user';
    
    // Check direct role
    let hasRole = allowedRoles.includes(user.role);
    
    // Implicit rules mapping
    const isAdminAllowed = allowedRoles.includes('admin');
    const isEmployeeAllowed = allowedRoles.includes('employee');
    
    if (isSuperAdmin && isAdminAllowed) hasRole = true;
    if (isStandardUser && isEmployeeAllowed) hasRole = true;

    if (!hasRole) {
      // Redirect based on role if they try to access unauthorized pages
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}
