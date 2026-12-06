// Cliente HTTP común. Todas las pantallas llaman al API Gateway a través de él:
// añade el JWT, el X-Request-Id y convierte los errores al formato común.
import { API_BASE, USE_MOCKS } from '../config.js';
import { ApiError } from './errors.js';
import { getToken } from '../auth/token.js';

const listeners = new Set();
/** Avisa cuando la API responde 401 (token caducado o inválido) */
export function onUnauthorized(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function buildUrl(path, query) {
  const url = `${API_BASE}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') params.append(k, String(v));
  });
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

function newRequestId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`;
}

async function transport(method, url, { body, headers, signal }) {
  if (USE_MOCKS) {
    const { mockFetch } = await import('./mock.js');
    return mockFetch(method, url, { body, headers });
  }
  return fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });
}

async function parseBody(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

/**
 * Hace una petición y devuelve { data, headers, status }.
 * Lanza ApiError si la respuesta no es 2xx o no hay red.
 */
export async function request(method, path, { body, query, signal, auth = true } = {}) {
  const headers = { Accept: 'application/json', 'X-Request-Id': newRequestId() };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await transport(method, buildUrl(path, query), { body, headers, signal });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(0);
  }

  const data = await parseBody(res);
  if (!res.ok) {
    if (res.status === 401 && token) listeners.forEach((fn) => fn());
    throw new ApiError(res.status, data || {});
  }
  return { data, headers: res.headers, status: res.status };
}

const unwrap = (p) => p.then((r) => r.data);

export const api = {
  get: (path, opts) => unwrap(request('GET', path, opts)),
  post: (path, body, opts) => unwrap(request('POST', path, { ...opts, body })),
  put: (path, body, opts) => unwrap(request('PUT', path, { ...opts, body })),
  delete: (path, opts) => unwrap(request('DELETE', path, opts)),
  request,
};
