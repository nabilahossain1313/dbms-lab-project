import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { isFirebaseConfigured, missingFirebaseConfig } from './firebaseConfig.js';
import DashboardPage from './pages/DashboardPage.jsx';
import Home from './pages/Home.jsx';
import LoginPage from './pages/LoginPage.jsx';
import PortalModulePage from './pages/PortalModulePage.jsx';
import StudentRegister from './pages/StudentRegister.jsx';
import { ROLES, ROUTES } from './config/routes.js';

function PortalModuleRoute() {
  const { role, module } = useParams();
  if (!Object.values(ROLES).includes(role)) return <Navigate to={ROUTES.HOME} replace />;

  return (
    <ProtectedRoute role={role}>
      <PortalModulePage role={role} module={module} />
    </ProtectedRoute>
  );
}

function FirebaseSetupNotice() {
  if (isFirebaseConfigured) return null;

  return (
    <div className="fixed inset-x-0 top-0 z-50 bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
      Add the Firebase values listed in <code>.env.example</code> to <code>.env.local</code> to enable sign-in.
      Missing: {missingFirebaseConfig.map((key) => ` VITE_FIREBASE_${key.replace(/[A-Z]/g, (letter) => `_${letter}`).toUpperCase()}`).join(',')}
    </div>
  );
}

function LoginRoute({ role }) {
  return (
    <AuthLayout
      title={`${role[0].toUpperCase()}${role.slice(1)} Login`}
      subtitle={`Sign in to continue to your ${role} portal.`}
    >
      <LoginPage role={role} />
    </AuthLayout>
  );
}

function App() {
  useEffect(() => {
    if (!isFirebaseConfigured || !import.meta.env.PROD) return;

    import('./firebase.js')
      .then(({ initializeAnalytics }) => initializeAnalytics())
      .catch((error) => console.error('Firebase Analytics initialization failed.', error));
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <FirebaseSetupNotice />
        <Routes>
          <Route path={ROUTES.HOME} element={<Home />} />
          <Route path={ROUTES.STUDENT_LOGIN} element={<LoginRoute role={ROLES.STUDENT} />} />
          <Route path={ROUTES.TEACHER_LOGIN} element={<LoginRoute role={ROLES.TEACHER} />} />
          <Route path={ROUTES.ADMIN_LOGIN} element={<LoginRoute role={ROLES.ADMIN} />} />
          <Route path={ROUTES.STUDENT_REGISTER} element={<StudentRegister />} />
          <Route
            path={ROUTES.STUDENT_DASHBOARD}
            element={
              <ProtectedRoute role={ROLES.STUDENT}>
                <DashboardPage role={ROLES.STUDENT} />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.TEACHER_DASHBOARD}
            element={
              <ProtectedRoute role={ROLES.TEACHER}>
                <DashboardPage role={ROLES.TEACHER} />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.ADMIN_DASHBOARD}
            element={
              <ProtectedRoute role={ROLES.ADMIN}>
                <DashboardPage role={ROLES.ADMIN} />
              </ProtectedRoute>
            }
          />
          <Route path={ROUTES.PORTAL_MODULE} element={<PortalModuleRoute />} />
          <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
