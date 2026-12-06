// Modo sin backend (VITE_USE_MOCKS=true). Cada feature registra sus manejadores en
// features/<servicio>/mocks.js; la parte común registra los suyos en auth/mocks.js.
// Solo se carga en modo mock: en producción este código no se descarga.
import { decodeToken } from '../auth/token.js';

const modules = {
  ...import.meta.glob('../auth/mocks.js', { eager: true }),
  ...import.meta.glob('../features/*/mocks.js', { eager: true }),
};

/** Ruta tipo '/clubes/:id/pistas' → RegExp con grupos con nombre */
function compile(pattern) {
  const re = pattern.replace(/\//g, '\\/').replace(/:(\w+)/g, '(?<$1>[^/]+)');
  return new RegExp(`^${re}$`);
}

const handlers = Object.values(modules).flatMap((m) =>
  (m.default || []).map((h) => ({ ...h, re: compile(h.path) })),
);

/** Error con el formato común para lanzar desde los manejadores */
export class MockError extends Error {
  constructor(status, error, message, details) {
    super(message);
    this.status = status;
    this.body = { error, message, details, requestId: 'mock' };
  }
}

const json = (status, data, extraHeaders = {}) =>
  new Response(status === 204 || data === undefined ? null : JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...extraHeaders },
  });

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

export async function mockFetch(method, url, { body, headers }) {
  const { pathname, searchParams } = new URL(url, 'http://mock');
  const path = pathname.replace(/^\/api\/v1/, '');
  const auth = headers.Authorization?.replace(/^Bearer /, '');
  const user = auth ? decodeToken(auth) : null;
  await delay(180 + Math.random() * 220);

  const h = handlers.find((x) => x.method === method && x.re.test(path));
  if (!h) return json(404, { error: 'NOT_FOUND', message: `Sin mock para ${method} ${path}`, requestId: 'mock' });
  try {
    const params = path.match(h.re).groups || {};
    const query = Object.fromEntries(searchParams);
    const out = await h.handler({ params, query, body: body ?? {}, user });
    return json(out?.status ?? 200, out?.body, out?.headers);
  } catch (err) {
    if (err instanceof MockError) return json(err.status, err.body);
    console.error(err);
    return json(500, { error: 'INTERNAL_ERROR', message: err.message, requestId: 'mock' });
  }
}

/** Atajo para manejadores que exigen sesión (y opcionalmente un rol) */
export function requireUser(user, rol) {
  if (!user) throw new MockError(401, 'UNAUTHORIZED', 'Falta el token');
  if (rol && user.rol !== rol) throw new MockError(403, 'FORBIDDEN', 'No tienes permiso para hacer esto');
  return user;
}
