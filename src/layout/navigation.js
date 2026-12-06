import { House } from 'lucide-react';
import { FEATURE_NAV } from '../features/index.js';

// Entradas de navegación de la parte común; el resto las aporta cada feature.
const COMMON_NAV = [{ to: '/inicio', label: 'Inicio', icon: House, roles: ['jugador'], order: 0, tab: true }];

const ALL = [...COMMON_NAV, ...FEATURE_NAV].sort((a, b) => (a.order ?? 50) - (b.order ?? 50));

const allowed = (item, rol) => !item.roles || item.roles.includes(rol);

export const navFor = (rol) => ALL.filter((i) => allowed(i, rol));
export const tabsFor = (rol) => navFor(rol).filter((i) => i.tab).slice(0, 5);

/** Entrada activa: la de prefijo más largo que coincide con la ruta */
export function activeIndex(items, pathname) {
  let best = -1;
  items.forEach((item, i) => {
    const hit = pathname === item.to || pathname.startsWith(`${item.to}/`);
    if (hit && (best < 0 || item.to.length > items[best].to.length)) best = i;
  });
  return best;
}
