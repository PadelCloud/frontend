import { Suspense } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { LogIn, LogOut } from 'lucide-react';
import Brand from './Brand.jsx';
import SidebarNav from './SidebarNav.jsx';
import TabBar from './TabBar.jsx';
import Avatar from '../components/Avatar.jsx';
import Skeleton from '../components/Skeleton.jsx';
import { homeFor, useAuth } from '../auth/AuthProvider.jsx';
import { activeIndex, navFor, tabsFor } from './navigation.js';

const ROLE_LABEL = { jugador: 'Jugador', admin_club: 'Admin de club' };

function CourtLines() {
  return (
    <svg className="sidebar-lines" viewBox="0 0 300 340" fill="none" aria-hidden="true">
      <rect x="40" y="20" width="220" height="440" stroke="#fff" strokeOpacity=".28" strokeWidth="2" />
      <line x1="40" y1="240" x2="260" y2="240" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
      <line x1="40" y1="87" x2="260" y2="87" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
      <line x1="150" y1="87" x2="150" y2="393" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
      <line x1="40" y1="393" x2="260" y2="393" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
    </svg>
  );
}

/** Estructura común: barra lateral (escritorio), cabecera y pestañas (móvil) y la vista */
export default function AppLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const rol = user?.rol;
  const items = user ? navFor(rol) : [];
  const tabs = user ? tabsFor(rol) : [];
  const home = user ? homeFor(user) : '/login';

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <Brand to={home} />
        <SidebarNav items={items} active={activeIndex(items, pathname)} />
        <div className="me">
          {user ? (
            <>
              <Avatar name={user.nombre || 'Tú'} me={rol === 'jugador'} />
              <div className="who">
                <b>{user.nombre || 'Tu cuenta'}</b>
                <span>{ROLE_LABEL[rol] || rol}</span>
              </div>
              <button type="button" className="logout" onClick={onLogout} aria-label="Cerrar sesión">
                <LogOut className="ic" aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link to="/login" className="row" style={{ fontWeight: 600 }}>
              <LogIn className="ic" aria-hidden="true" /> Entrar
            </Link>
          )}
        </div>
        <CourtLines />
      </aside>

      <header className="mtop">
        <Brand to={home} tone="dark" />
        {user ? (
          <div className="row" style={{ gap: 4 }}>
            <Avatar name={user.nombre || 'Tú'} me={rol === 'jugador'} size="sm" />
            <button type="button" className="icon-btn" onClick={onLogout} aria-label="Cerrar sesión">
              <LogOut className="ic" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <Link to="/login" className="btn btn-sm btn-court">Entrar</Link>
        )}
      </header>

      <main className="main">
        <div className="view" key={pathname}>
          <Suspense fallback={<Skeleton height={240} />}>
            <Outlet />
          </Suspense>
        </div>
      </main>

      <TabBar items={tabs} active={activeIndex(tabs, pathname)} />
    </div>
  );
}
