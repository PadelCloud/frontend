import { describe, expect, it } from 'vitest';
import { decodeToken, isExpired } from '../src/auth/token.js';

const b64url = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt = (claims) => `${b64url({ alg: 'RS256' })}.${b64url(claims)}.firma`;

describe('decodeToken', () => {
  it('lee los claims del JWT, incluidos acentos', () => {
    const claims = decodeToken(jwt({ sub: '1', rol: 'admin_club', clubId: 'c1', nombre: 'Lucía Núñez' }));
    expect(claims).toMatchObject({ sub: '1', rol: 'admin_club', clubId: 'c1', nombre: 'Lucía Núñez' });
  });

  it('devuelve null si no es un JWT', () => {
    expect(decodeToken('no-es-un-token')).toBeNull();
    expect(decodeToken('a.b.c')).toBeNull();
    expect(decodeToken(null)).toBeNull();
  });
});

describe('isExpired', () => {
  const now = Date.UTC(2026, 11, 6, 12);
  it('caduca con 30 s de margen', () => {
    expect(isExpired({ exp: now / 1000 + 20 }, now)).toBe(true);
    expect(isExpired({ exp: now / 1000 + 120 }, now)).toBe(false);
  });
  it('sin exp no caduca', () => {
    expect(isExpired({}, now)).toBe(false);
  });
});
