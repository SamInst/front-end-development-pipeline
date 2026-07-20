import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useIsAuthenticated } from '../hooks/useAuth';

/** Gate for the authenticated area: redirects to /login when there is no session. */
export function RequireAuth() {
  const authed = useIsAuthenticated();
  const location = useLocation();

  if (!authed) {
    // Remember where they were headed so login can send them back.
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}
