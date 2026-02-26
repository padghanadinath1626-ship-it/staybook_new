import { Navigate } from 'react-router-dom';
import { getRoleFromStorage, isAdminRole } from '../utils/auth';

function AdminProtectedRoute({ children }) {
  const user = localStorage.getItem('user');
  const storedRole = getRoleFromStorage();
  const userRole = user ? JSON.parse(user).role : null;
  const isAdmin = isAdminRole(storedRole || userRole);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

export default AdminProtectedRoute;
