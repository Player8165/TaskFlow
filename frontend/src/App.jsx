import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { fetchCurrentUser } from './features/auth/authSlice';

import ProtectedRoute from './components/layout/ProtectedRoute';
import RoleGuard from './components/layout/RoleGuard';
import AppLayout from './components/layout/AppLayout';
import { LoadingState } from './components/ui/StateViews';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const ProjectsPage = lazy(() => import('./pages/ProjectPage'));
const ProjectDetailsPage = lazy(() => import('./pages/ProjectDetailsPage'));
const MyTasksPage = lazy(() => import('./pages/MyTasksPage'));
const TaskDetailsPage = lazy(() => import('./pages/TaskDetailsPage'));
const TeamPage = lazy(() => import('./pages/TeamPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage'));
const TermsOfServicePage = lazy(() => import('./pages/TermsOfServicePage'));
const DataDeletionPage = lazy(() => import('./pages/DataDeletionPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const PUBLIC_NO_AUTH_PATHS = new Set([
  '/privacy-policy',
  '/privacy',
  '/terms-of-service',
  '/terms',
  '/data-deletion',
]);

function PageLoader() {
  return (
    <div className="taskflow-canvas flex min-h-screen items-center justify-center">
      <LoadingState message="Loading..." />
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const path = window.location.pathname;
    const isOAuthCallback =
      path === '/login' && new URLSearchParams(window.location.search).has('code');
    const hasTabToken = Boolean(sessionStorage.getItem('taskflow_tab_token'));
    const isAuthFormPage = path === '/login' || path === '/register';

    // On /login or /register in a fresh tab (no tab token yet), don't auto-login via another tab's cookie
    if (!PUBLIC_NO_AUTH_PATHS.has(path) && !isOAuthCallback && !(isAuthFormPage && !hasTabToken)) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Public Legal Pages */}
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsOfServicePage />} />
          <Route path="/data-deletion" element={<DataDeletionPage />} />
          <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="/terms" element={<Navigate to="/terms-of-service" replace />} />

          {/* Protected Application Routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:id" element={<ProjectDetailsPage />} />
              <Route path="/my-tasks" element={<MyTasksPage />} />
              <Route path="/tasks/:id" element={<TaskDetailsPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* Admin & Manager Only */}
              <Route element={<RoleGuard allowedRoles={['Admin', 'Manager']} />}>
                <Route path="/team" element={<TeamPage />} />
              </Route>
            </Route>
          </Route>

          {/* 404 Catch-All */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
