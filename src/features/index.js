// Registro de features. Cada pareja exporta en features/<servicio>/index.jsx:
//
//   export default {
//     routes: [{ path, element, roles?, public?, layout? }],
//     nav:    [{ to, label, icon, roles?, order, tab?, tabLabel? }],
//   };
//
// La parte común las descubre sola: no hay que tocar el router para añadir pantallas.
const modules = import.meta.glob('./*/index.jsx', { eager: true });

export const FEATURES = Object.entries(modules).map(([path, m]) => ({ id: path.split('/')[1], ...m.default }));

export const FEATURE_ROUTES = FEATURES.flatMap((f) => (f.routes || []).map((r) => ({ ...r, feature: f.id })));

export const FEATURE_NAV = FEATURES.flatMap((f) => f.nav || []);

/** ¿Hay alguna feature que registre esta ruta? (para enlazar pantallas de otras parejas solo si existen) */
export const hasRoute = (path) => FEATURE_ROUTES.some((r) => r.path === path);
