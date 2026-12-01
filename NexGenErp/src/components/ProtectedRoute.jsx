import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROUTES } from '../config/routes.js';

const dashboardByRole = {
  student: ROUTES.STUDENT_DASHBOARD,
  teacher: ROUTES.TEACHER_DASHBOARD,
  admin: ROUTES.ADMIN_DASHBOARD,
};

export default function ProtectedRoute({ role, children }) {
  const { user, loading, authError } = useAuth();

  if (loading) {
    return <div className="grid min-h-screen place-items-center text-slate-600">Loading...</div>;
  }
  if (authError) {
    return <div role="alert" className="grid min-h-screen place-items-center px-6 text-center text-red-700">{authError}</div>;
  }
  if (!user) return <Navigate to={`/${role}/login`} replace />;
  if (user.role !== role) {
    return <Navigate to={dashboardByRole[user.role] || ROUTES.HOME} replace />;
  }
  return children;
}
