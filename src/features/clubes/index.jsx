// Feature Clubes/Pistas (P2). Rutas y entradas de menú que la parte común descubre sola.
import { lazy } from 'react';
import { Building2, CreditCard, LayoutGrid, MapPin } from 'lucide-react';
import './clubes.css';

const ClubesPage = lazy(() => import('./pages/ClubesPage.jsx'));
const ClubPage = lazy(() => import('./pages/ClubPage.jsx'));
const PanelPage = lazy(() => import('./pages/PanelPage.jsx'));
const PistasPage = lazy(() => import('./pages/PistasPage.jsx'));
const SuscripcionPage = lazy(() => import('./pages/SuscripcionPage.jsx'));
const AltaClubPage = lazy(() => import('./pages/AltaClubPage.jsx'));

const ADMIN = ['admin_club'];

export default {
  routes: [
    { path: '/clubes', element: <ClubesPage />, public: true },
    { path: '/clubes/:id', element: <ClubPage />, public: true },
    { path: '/club', element: <PanelPage />, roles: ADMIN },
    { path: '/club/pistas', element: <PistasPage />, roles: ADMIN },
    { path: '/club/suscripcion', element: <SuscripcionPage />, roles: ADMIN },
    { path: '/club/alta', element: <AltaClubPage />, roles: ADMIN },
  ],
  nav: [
    { to: '/clubes', label: 'Clubes', icon: MapPin, roles: ['jugador'], order: 10, tab: true, description: 'Clubes cerca de ti, sus pistas y horarios' },
    { to: '/club', label: 'Panel del club', tabLabel: 'Panel', icon: Building2, roles: ADMIN, order: 10, tab: true },
    { to: '/club/pistas', label: 'Pistas y fotos', tabLabel: 'Pistas', icon: LayoutGrid, roles: ADMIN, order: 20, tab: true },
    { to: '/club/suscripcion', label: 'Suscripción', tabLabel: 'Plan', icon: CreditCard, roles: ADMIN, order: 40, tab: true },
  ],
};
