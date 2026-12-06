import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './layout/AppLayout.jsx';
import RequireAuth from './auth/RequireAuth.jsx';
import { homeFor, useAuth } from './auth/AuthProvider.jsx';
import LoginPage from './pages/LoginPage.jsx';
import HomePage from './pages/HomePage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import { FEATURE_ROUTES } from './features/index.js';

function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user) : '/login'} replace />;
}

/** Envuelve la ruta de una feature con la protección que pida */
const guard = (r) => (r.public ? r.element : <RequireAuth roles={r.roles}>{r.element}</RequireAuth>);

export default function App() {
  const bare = FEATURE_ROUTES.filter((r) => r.layout === false);
  const inLayout = FEATURE_ROUTES.filter((r) => r.layout !== false);
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      {bare.map((r) => (
        <Route key={r.path} path={r.path} element={guard(r)} />
      ))}
      <Route element={<AppLayout />}>
        <Route index element={<RootRedirect />} />
        <Route path="/inicio" element={<RequireAuth roles={['jugador']}><HomePage /></RequireAuth>} />
        {inLayout.map((r) => (
          <Route key={r.path} path={r.path} element={guard(r)} />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
