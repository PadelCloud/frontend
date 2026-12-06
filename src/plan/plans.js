// Planes de los clubes (docs/entregas/01-diseno/pricing.md). Los nombres de funcionalidades y
// límites son los de SPACE. Esto es solo para MOSTRAR y ocultar cosas en la interfaz:
// quien decide de verdad es cada servicio consultando SPACE (403 FEATURE_NOT_IN_PLAN / PLAN_LIMIT_EXCEEDED).

export const PLAN_ORDER = ['basico', 'pro', 'premium'];

export const PLANS = {
  basico: {
    id: 'basico',
    nombre: 'Básico',
    precio: 0,
    para: 'Club pequeño que quiere probar la app',
    features: ['pistas', 'fotosClub', 'reservasOnline', 'apiAccess'],
    limits: { maxPistas: 2, maxFotos: 3, reservasMes: 100, antelacionDias: 3, torneosMes: 0, peticionesMinuto: 60 },
    soporte: 'Email',
    disponibilidad: '99 %',
  },
  pro: {
    id: 'pro',
    nombre: 'Pro',
    precio: 29,
    para: 'Club con varias pistas y actividad regular',
    features: ['pistas', 'fotosClub', 'reservasOnline', 'apiAccess', 'cancelacionLluvia', 'torneos', 'matchmaking'],
    limits: { maxPistas: 8, maxFotos: 10, reservasMes: 1000, antelacionDias: 7, torneosMes: 2, peticionesMinuto: 300 },
    soporte: '48 h',
    disponibilidad: '99,5 %',
  },
  premium: {
    id: 'premium',
    nombre: 'Premium',
    precio: 59,
    para: 'Club grande con competición propia',
    features: ['pistas', 'fotosClub', 'reservasOnline', 'apiAccess', 'cancelacionLluvia', 'torneos', 'matchmaking', 'rankingClub', 'destacadoCercania'],
    limits: { maxPistas: Infinity, maxFotos: 30, reservasMes: Infinity, antelacionDias: 14, torneosMes: Infinity, peticionesMinuto: 1000 },
    soporte: '24 h',
    disponibilidad: '99,5 %',
  },
};

/** Add-ons para Básico y Pro, acumulables */
export const ADDONS = {
  packPistas: { id: 'packPistas', nombre: 'Pack +2 pistas', precio: 9, limit: 'maxPistas', suma: 2, planes: ['basico', 'pro'] },
  packReservas: { id: 'packReservas', nombre: 'Pack +500 reservas', precio: 15, limit: 'reservasMes', suma: 500, planes: ['basico', 'pro'] },
};

export const planOf = (id) => PLANS[id] ?? PLANS.basico;

/** ¿El plan incluye la funcionalidad? (nombre de SPACE, p. ej. 'cancelacionLluvia') */
export const hasFeature = (planId, feature) => planOf(planId).features.includes(feature);

/** Límite efectivo con los add-ons contratados ({ packPistas: 1, ... }) */
export function effectiveLimit(planId, limit, addOns = {}) {
  const base = planOf(planId).limits[limit];
  if (base === Infinity) return Infinity;
  return Object.entries(addOns).reduce((acc, [id, n]) => {
    const a = ADDONS[id];
    return a && a.limit === limit && a.planes.includes(planId) ? acc + a.suma * (Number(n) || 0) : acc;
  }, base);
}

/** Precio mensual del plan más sus add-ons */
export function monthlyPrice(planId, addOns = {}) {
  return Object.entries(addOns).reduce((acc, [id, n]) => {
    const a = ADDONS[id];
    return a && a.planes.includes(planId) ? acc + a.precio * (Number(n) || 0) : acc;
  }, planOf(planId).precio);
}

export const isUpgrade = (from, to) => PLAN_ORDER.indexOf(to) > PLAN_ORDER.indexOf(from);
