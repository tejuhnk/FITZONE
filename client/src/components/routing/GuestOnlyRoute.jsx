import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import LoadingSpinner from '../common/LoadingSpinner.jsx';

export default function GuestOnlyRoute() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <LoadingSpinner fullScreen label="Checking session..." />;
  }

  if (isAuthenticated) {
    const defaultTarget = user?.role === 'admin' ? '/admin' : '/dashboard';
    const target = location.state?.from || defaultTarget;
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
