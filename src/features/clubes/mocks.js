// Datos de prueba del servicio Clubes/Pistas (P2) para el modo sin backend (VITE_USE_MOCKS=true).
// Imitan el contrato de la API (docs/clubes/README.md): códigos de estado, formato de error y límites del plan.
// Se guardan en localStorage para que los cambios sobrevivan a recargar la página.
import { MockError, requireUser } from '../../api/mock.js';
import { effectiveLimit, monthlyPrice, PLANS } from '../../plan/plans.js';
import { TURF, turfFor } from '../../components/CourtArt.jsx';

const KEY = 'padelcloud.mock.clubes';
const CLAIMS_KEY = 'padelcloud.mock.claims';
const GUADALQUIVIR = '6751a0c2e4b0a1b2c3d4e5f6';

let seq = 0x700;
const oid = () => `6751a0c2e4b0a1b2c3d4${(seq++).toString(16).padStart(4, '0')}`;

/** Foto de ejemplo: pista en perspectiva (SVG como data URI) */
function photo(i, turf, indoor) {
  const [f, d] = TURF[turf];
  const sky = indoor ? '#2b3550' : ['#bcd3ea', '#cfe0ee', '#f0d6b8'][i % 3];
  const lights = indoor ? '<g fill="rgba(255,255,255,.5)"><rect x="18" y="10" width="30" height="3" rx="1.5"/><rect x="65" y="10" width="30" height="3" rx="1.5"/><rect x="112" y="10" width="30" height="3" rx="1.5"/></g>' : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="${sky}"/>${lights}<rect y="50" width="160" height="70" fill="${d}"/><rect x="30" y="38" width="100" height="20" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.55)"/><polygon points="30,58 130,58 158,120 2,120" fill="${f}"/><g stroke="rgba(255,255,255,.85)" stroke-width="1.2" fill="none"><line x1="30" y1="58" x2="2" y2="120"/><line x1="130" y1="58" x2="158" y2="120"/><line x1="12" y1="98" x2="148" y2="98"/><line x1="80" y1="72" x2="80" y2="98"/></g><rect x="23" y="66" width="114" height="6" fill="rgba(255,255,255,.3)"/><line x1="23" y1="72" x2="137" y2="72" stroke="#fff" stroke-width="1.6"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const pista = (clubId, nombre, tipo, exterior, precioHora) => ({ id: oid(), clubId, nombre, tipo, exterior, precioHora });
const horario = (apertura = '08:00', cierre = '23:00') => [{ dias: [1, 2, 3, 4, 5, 6, 7], apertura, cierre }];

function seed() {
  const clubs = [
    { id: GUADALQUIVIR, nombre: 'Club Pádel Guadalquivir', direccion: 'Calle Betis 41, Sevilla', geo: { lat: 37.3826, lng: -6.004 }, adminId: '6751a0c2e4b0a1b2c3d4e601', plan: 'pro', addOns: { packPistas: 0, packReservas: 0 } },
    { id: oid(), nombre: 'Nervión Indoor Pádel', direccion: 'Avenida de Eduardo Dato 22, Sevilla', geo: { lat: 37.383, lng: -5.972 }, adminId: oid(), plan: 'premium', addOns: {} },
    { id: oid(), nombre: 'Pádel Cartuja', direccion: 'Calle Leonardo da Vinci 8, Sevilla', geo: { lat: 37.408, lng: -6.005 }, adminId: oid(), plan: 'pro', addOns: {} },
    { id: oid(), nombre: 'Club Bellavista Pádel', direccion: 'Avenida de Jerez 60, Sevilla', geo: { lat: 37.336, lng: -5.967 }, adminId: oid(), plan: 'pro', addOns: {} },
    { id: oid(), nombre: 'Aljarafe Pádel', direccion: 'Calle Real 12, Tomares', geo: { lat: 37.372, lng: -6.046 }, adminId: oid(), plan: 'basico', addOns: {} },
  ].map((c) => ({ ...c, horario: horario(), fotos: [], cambioPendiente: null }));

  const [g, n, ca, b, a] = clubs;
  const pistas = [
    pista(g.id, 'Pista 1', 'cristal', true, 16), pista(g.id, 'Pista 2', 'cristal', true, 16), pista(g.id, 'Pista 3', 'muro', true, 12),
    pista(g.id, 'Pista 4', 'cristal', true, 16), pista(g.id, 'Central', 'cristal', false, 22), pista(g.id, 'Pista 6', 'cristal', false, 20),
    pista(n.id, 'Pista 1', 'cristal', false, 24), pista(n.id, 'Pista 2', 'cristal', false, 24), pista(n.id, 'Pista 3', 'cristal', false, 24), pista(n.id, 'Panorámica', 'cristal', false, 30),
    pista(ca.id, 'Pista 1', 'cristal', true, 14), pista(ca.id, 'Pista 2', 'cristal', true, 14), pista(ca.id, 'Pista 3', 'muro', false, 18),
    pista(b.id, 'Pista 1', 'muro', true, 10), pista(b.id, 'Pista 2', 'muro', true, 10), pista(b.id, 'Pista 3', 'cristal', true, 13),
    pista(a.id, 'Pista 1', 'cristal', true, 12), pista(a.id, 'Pista 2', 'cristal', false, 15),
  ];
  const fotos = { [g.id]: [false, false, true, false], [n.id]: [true, true, true], [ca.id]: [false, false], [b.id]: [false], [a.id]: [false, true] };
  clubs.forEach((c) => {
    c.fotos = (fotos[c.id] || []).map((indoor, i) => ({ id: oid(), url: photo(i, turfFor(c.id), indoor) }));
  });
  return { clubs, pistas };
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.clubs) return saved;
  } catch {
    /* datos corruptos: se vuelve a sembrar */
  }
  return seed();
}
const db = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(db));

/* ---------- Ayudas ---------- */
const findClub = (id) => {
  const c = db.clubs.find((x) => x.id === id);
  if (!c) throw new MockError(404, 'NOT_FOUND', 'El club no existe');
  return c;
};
const pistasOf = (clubId) => db.pistas.filter((p) => p.clubId === clubId);

function requireOwner(user, club) {
  requireUser(user, 'admin_club');
  if (user.clubId !== club.id) throw new MockError(403, 'FORBIDDEN', 'Solo el administrador de este club puede hacerlo');
}

function km(a, b) {
  const rad = (x) => (x * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

/** Club tal como lo devuelve la API (sin datos internos del mock) */
function toClub(c, extra = {}) {
  const ps = pistasOf(c.id);
  return {
    id: c.id,
    nombre: c.nombre,
    direccion: c.direccion,
    geo: c.geo,
    horario: c.horario,
    fotos: c.fotos.slice(0, effectiveLimit(c.plan, 'maxFotos')),
    adminId: c.adminId,
    plan: c.plan,
    destacado: PLANS[c.plan].features.includes('destacadoCercania'),
    resumenPistas: {
      total: ps.length,
      exteriores: ps.filter((p) => p.exterior).length,
      precioDesde: ps.length ? Math.min(...ps.map((p) => p.precioHora)) : null,
    },
    ...extra,
  };
}

const created = (location, body) => ({ status: 201, headers: { Location: `/api/v1${location}` }, body });

function validate(fields) {
  const details = fields.filter(([ok]) => !ok).map(([, field, message]) => ({ field, message }));
  if (details.length) throw new MockError(400, 'VALIDATION_ERROR', 'Revisa los datos', details);
}

function validateClub(b) {
  validate([
    [typeof b.nombre === 'string' && b.nombre.trim().length >= 3, 'nombre', 'El nombre debe tener al menos 3 caracteres'],
    [typeof b.direccion === 'string' && b.direccion.trim().length >= 5, 'direccion', 'Indica la dirección completa'],
    [Array.isArray(b.horario) && b.horario.every((f) => f.apertura < f.cierre), 'horario', 'La hora de cierre debe ser posterior a la de apertura'],
  ]);
}

function validatePista(b) {
  validate([
    [typeof b.nombre === 'string' && b.nombre.trim().length > 0, 'nombre', 'Ponle un nombre a la pista'],
    [['cristal', 'muro'].includes(b.tipo), 'tipo', 'El tipo debe ser cristal o muro'],
    [typeof b.exterior === 'boolean', 'exterior', 'Indica si la pista es exterior'],
    [typeof b.precioHora === 'number' && b.precioHora > 0 && b.precioHora <= 200, 'precioHora', 'El precio por hora debe estar entre 0 y 200 €'],
  ]);
}

function limitExceeded(limit, used, max) {
  throw new MockError(403, 'PLAN_LIMIT_EXCEEDED', `Tu plan permite ${max === 1 ? 'una' : max} ${limit === 'maxPistas' ? 'pistas' : 'fotos'} como máximo`, [
    { field: limit, message: `${used}/${max}` },
  ]);
}

const firstOfNextMonth = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString();
};
const suscripcionOf = (c) => ({ clubId: c.id, plan: c.plan, addOns: { packPistas: 0, packReservas: 0, ...c.addOns }, cambioPendiente: c.cambioPendiente });

/* ---------- Manejadores ---------- */
export default [
  {
    method: 'GET',
    path: '/clubes',
    handler: ({ query }) => {
      let list = db.clubs.map((c) => toClub(c));
      if (query.q) {
        const q = query.q.toLowerCase();
        list = list.filter((c) => `${c.nombre} ${c.direccion}`.toLowerCase().includes(q));
      }
      if (query.cerca) {
        const [lat, lng] = query.cerca.split(',').map(Number);
        if (Number.isNaN(lat) || Number.isNaN(lng)) throw new MockError(400, 'VALIDATION_ERROR', 'cerca debe ser lat,lng', [{ field: 'cerca', message: 'Formato lat,lng' }]);
        list = list
          .map((c) => ({ ...c, distanciaKm: Math.round(km({ lat, lng }, c.geo) * 10) / 10 }))
          .sort((a, b) => b.destacado - a.destacado || a.distanciaKm - b.distanciaKm);
      } else {
        list = list.map((c) => ({ ...c, destacado: false })).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
      }
      return { body: list, headers: { 'X-Total-Count': String(list.length) } };
    },
  },
  { method: 'GET', path: '/clubes/:id', handler: ({ params }) => ({ body: toClub(findClub(params.id)) }) },
  {
    method: 'POST',
    path: '/clubes',
    handler: ({ body, user }) => {
      requireUser(user, 'admin_club');
      if (user.clubId || db.clubs.some((c) => c.adminId === user.sub)) throw new MockError(409, 'CONFLICT', 'Ya administras un club');
      validateClub(body);
      // Geocoding simulado: un punto cerca del centro de Sevilla
      const geo = { lat: 37.389 + (Math.random() - 0.5) * 0.05, lng: -5.984 + (Math.random() - 0.5) * 0.07 };
      const c = { id: oid(), nombre: body.nombre.trim(), direccion: body.direccion.trim(), geo, horario: body.horario, fotos: [], adminId: user.sub, plan: 'basico', addOns: {}, cambioPendiente: null };
      db.clubs.push(c);
      // Simula el evento club.creado → Jugadores asigna el clubId (aparece en el siguiente login)
      const claims = JSON.parse(localStorage.getItem(CLAIMS_KEY) || '{}');
      claims[user.sub] = { clubId: c.id };
      localStorage.setItem(CLAIMS_KEY, JSON.stringify(claims));
      save();
      return created(`/clubes/${c.id}`, toClub(c));
    },
  },
  {
    method: 'PUT',
    path: '/clubes/:id',
    handler: ({ params, body, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      validateClub(body);
      Object.assign(c, { nombre: body.nombre.trim(), direccion: body.direccion.trim(), horario: body.horario });
      save();
      return { body: toClub(c) };
    },
  },
  {
    method: 'GET',
    path: '/clubes/:id/pistas',
    handler: ({ params }) => {
      findClub(params.id);
      return { body: pistasOf(params.id) };
    },
  },
  {
    method: 'POST',
    path: '/clubes/:id/pistas',
    handler: ({ params, body, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      validatePista(body);
      const used = pistasOf(c.id).length;
      const max = effectiveLimit(c.plan, 'maxPistas', c.addOns);
      if (used >= max) limitExceeded('maxPistas', used, max);
      const p = pista(c.id, body.nombre.trim(), body.tipo, body.exterior, body.precioHora);
      db.pistas.push(p);
      save();
      return created(`/clubes/${c.id}/pistas/${p.id}`, p);
    },
  },
  {
    method: 'PUT',
    path: '/clubes/:id/pistas/:pistaId',
    handler: ({ params, body, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      const p = db.pistas.find((x) => x.id === params.pistaId && x.clubId === c.id);
      if (!p) throw new MockError(404, 'NOT_FOUND', 'La pista no existe');
      validatePista(body);
      Object.assign(p, { nombre: body.nombre.trim(), tipo: body.tipo, exterior: body.exterior, precioHora: body.precioHora });
      save();
      return { body: p };
    },
  },
  {
    method: 'DELETE',
    path: '/clubes/:id/pistas/:pistaId',
    handler: ({ params, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      const i = db.pistas.findIndex((x) => x.id === params.pistaId && x.clubId === c.id);
      if (i < 0) throw new MockError(404, 'NOT_FOUND', 'La pista no existe');
      db.pistas.splice(i, 1);
      save();
      return { status: 204 };
    },
  },
  {
    method: 'POST',
    path: '/clubes/:id/fotos',
    handler: ({ params, body, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      validate([[['image/jpeg', 'image/png', 'image/webp'].includes(body.contentType), 'contentType', 'Solo JPG, PNG o WebP']]);
      const max = effectiveLimit(c.plan, 'maxFotos');
      if (c.fotos.length >= max) limitExceeded('maxFotos', c.fotos.length, max);
      const f = { id: oid(), url: photo(c.fotos.length, turfFor(c.id), c.fotos.length % 2 === 1) };
      c.fotos.push(f);
      save();
      return created(`/clubes/${c.id}/fotos/${f.id}`, { ...f, uploadUrl: `mock:${f.id}` });
    },
  },
  {
    method: 'DELETE',
    path: '/clubes/:id/fotos/:fotoId',
    handler: ({ params, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      const i = c.fotos.findIndex((f) => f.id === params.fotoId);
      if (i < 0) throw new MockError(404, 'NOT_FOUND', 'La foto no existe');
      c.fotos.splice(i, 1);
      save();
      return { status: 204 };
    },
  },
  {
    method: 'GET',
    path: '/clubes/:id/suscripcion',
    handler: ({ params, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      return { body: suscripcionOf(c) };
    },
  },
  {
    method: 'PUT',
    path: '/clubes/:id/suscripcion',
    handler: ({ params, body, user }) => {
      const c = findClub(params.id);
      requireOwner(user, c);
      const addOns = { packPistas: Number(body.addOns?.packPistas) || 0, packReservas: Number(body.addOns?.packReservas) || 0 };
      validate([
        [Object.keys(PLANS).includes(body.plan), 'plan', 'Plan desconocido'],
        [body.plan !== 'premium' || (addOns.packPistas === 0 && addOns.packReservas === 0), 'addOns', 'Premium no admite packs: ya no tiene esos límites'],
        [addOns.packPistas >= 0 && addOns.packReservas >= 0 && addOns.packPistas <= 10 && addOns.packReservas <= 10, 'addOns', 'Entre 0 y 10 packs de cada tipo'],
      ]);
      const pistas = pistasOf(c.id).length;
      const maxPistas = effectiveLimit(body.plan, 'maxPistas', addOns);
      const maxFotos = effectiveLimit(body.plan, 'maxFotos', addOns);
      const conflicts = [
        pistas > maxPistas && { field: 'maxPistas', message: `Tienes ${pistas} pistas y el nuevo plan permite ${maxPistas}. Elimina ${pistas - maxPistas} antes de cambiar.` },
        c.fotos.length > maxFotos && { field: 'maxFotos', message: `Tienes ${c.fotos.length} fotos y el nuevo plan permite ${maxFotos}. Elimina ${c.fotos.length - maxFotos} antes de cambiar.` },
      ].filter(Boolean);
      if (conflicts.length) throw new MockError(409, 'PLAN_DOWNGRADE_CONFLICT', 'El club supera los límites del nuevo plan', conflicts);

      // Subir de plan o añadir packs: inmediato. Bajar o quitar packs: el mes siguiente.
      if (monthlyPrice(body.plan, addOns) >= monthlyPrice(c.plan, c.addOns)) {
        Object.assign(c, { plan: body.plan, addOns, cambioPendiente: null });
      } else {
        c.cambioPendiente = { plan: body.plan, addOns, efectivoEn: firstOfNextMonth() };
      }
      save();
      return { body: suscripcionOf(c) };
    },
  },
];
