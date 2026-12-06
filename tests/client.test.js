import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { api, buildUrl, onUnauthorized } from '../src/api/client.js';
import { ApiError } from '../src/api/errors.js';

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

const respond = (status, body, headers = {}) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...headers } });

describe('buildUrl', () => {
  it('añade el prefijo /api/v1 y omite parámetros vacíos', () => {
    expect(buildUrl('/clubes', { cerca: '37.38,-5.98', q: '', x: undefined })).toBe('/api/v1/clubes?cerca=37.38%2C-5.98');
    expect(buildUrl('/clubes')).toBe('/api/v1/clubes');
  });
});

describe('api', () => {
  beforeEach(() => store.clear());
  afterEach(() => vi.unstubAllGlobals());

  it('envía el JWT y un X-Request-Id', async () => {
    store.set('padelcloud.token', 'abc.def.ghi');
    const fetch = vi.fn().mockResolvedValue(respond(200, [{ id: '1' }]));
    vi.stubGlobal('fetch', fetch);
    const data = await api.get('/clubes');
    expect(data).toEqual([{ id: '1' }]);
    const [, init] = fetch.mock.calls[0];
    expect(init.headers.Authorization).toBe('Bearer abc.def.ghi');
    expect(init.headers['X-Request-Id']).toBeTruthy();
  });

  it('no envía el token si auth es false', async () => {
    store.set('padelcloud.token', 'abc.def.ghi');
    const fetch = vi.fn().mockResolvedValue(respond(200, { token: 't' }));
    vi.stubGlobal('fetch', fetch);
    await api.post('/auth/login', { email: 'a', password: 'b' }, { auth: false });
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
  });

  it('devuelve null en un 204', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    expect(await api.delete('/clubes/1/pistas/2')).toBeNull();
  });

  it('convierte el error común en ApiError', async () => {
    const body = { error: 'PLAN_LIMIT_EXCEEDED', message: 'Límite de pistas', details: [{ field: 'maxPistas', message: '2/2' }], requestId: 'r1' };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond(403, body)));
    const err = await api.post('/clubes/1/pistas', {}).catch((e) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 403, code: 'PLAN_LIMIT_EXCEEDED', message: 'Límite de pistas', requestId: 'r1' });
    expect(err.isPlanError).toBe(true);
    expect(err.fieldError('maxPistas')).toBe('2/2');
  });

  it('sin red lanza NETWORK_ERROR', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const err = await api.get('/clubes').catch((e) => e);
    expect(err).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });

  it('avisa del 401 si había sesión', async () => {
    store.set('padelcloud.token', 'abc.def.ghi');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respond(401, { error: 'UNAUTHORIZED', message: 'Token caducado' })));
    const spy = vi.fn();
    const off = onUnauthorized(spy);
    await api.get('/clubes/1/suscripcion').catch(() => {});
    off();
    expect(spy).toHaveBeenCalledOnce();
  });
});
