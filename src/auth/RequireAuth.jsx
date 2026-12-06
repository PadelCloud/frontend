import { Navigate, useLocation } from 'react-router';
import { homeFor, useAuth } from './AuthProvider.jsx';

/** Protege una ruta: sin sesión manda al login; con otro rol, a su inicio. */
export default function RequireAuth({ roles, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (roles && !roles.includes(user.rol)) return <Navigate to={homeFor(user)} replace />;
  return children;
}
