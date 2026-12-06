// Guarda el JWT que emite Jugadores y lee sus claims (sub, rol, clubId, nombre, exp).
// El frontend NO verifica la firma: eso lo hacen el gateway y cada servicio con la clave pública.
const KEY = 'padelcloud.token';

export const getToken = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
export const setToken = (t) => localStorage.setItem(KEY, t);
export const clearToken = () => localStorage.removeItem(KEY);

function base64UrlDecode(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=');
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Claims del token o null si no tiene formato JWT */
export function decodeToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(base64UrlDecode(parts[1]));
  } catch {
    return null;
  }
}

/** true si el token ha caducado (con 30 s de margen) */
export function isExpired(claims, now = Date.now()) {
  if (!claims?.exp) return false;
  return claims.exp * 1000 <= now + 30_000;
}
