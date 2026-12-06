// Login simulado para el modo sin backend. El token NO está firmado: solo sirve para
// que el frontend lea los claims. El de verdad lo emite Jugadores (P1) con RS256.
import { MockError } from '../api/mock.js';
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from './demoAccounts.js';

const b64url = (obj) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

export function mockToken(claims) {
  const now = Math.floor(Date.now() / 1000);
  const payload = { ...claims, iat: now, exp: now + 2 * 3600, iss: 'padelcloud-jugadores' };
  return `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url(payload)}.mock`;
}

export default [
  {
    method: 'POST',
    path: '/auth/login',
    handler: ({ body }) => {
      const acct = DEMO_ACCOUNTS.find((a) => a.email === String(body.email || '').trim().toLowerCase());
      if (!body.email || !body.password) {
        throw new MockError(400, 'VALIDATION_ERROR', 'Faltan el email o la contraseña');
      }
      if (!acct || body.password !== DEMO_PASSWORD) {
        throw new MockError(401, 'INVALID_CREDENTIALS', 'Email o contraseña incorrectos');
      }
      // Cambios de claims que en el backend llegan por eventos (p. ej. club.creado asigna clubId)
      const changes = JSON.parse(localStorage.getItem('padelcloud.mock.claims') || '{}')[acct.claims.sub];
      return { body: { token: mockToken({ ...acct.claims, ...changes }) } };
    },
  },
];
