import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, onUnauthorized } from '../api/client.js';
import { clearToken, decodeToken, getToken, isExpired, setToken } from './token.js';

const AuthContext = createContext(null);

function readSession() {
  const token = getToken();
  const claims = decodeToken(token);
  if (!claims || isExpired(claims)) {
    if (token) clearToken();
    return null;
  }
  return claims;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const [expired, setExpired] = useState(false);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  // Si cualquier petición devuelve 401, la sesión ya no vale
  useEffect(
    () =>
      onUnauthorized(() => {
        setExpired(true);
        logout();
      }),
    [logout],
  );

  // El token dura 2 h y no hay refresh token: al caducar se vuelve a entrar
  useEffect(() => {
    if (!user?.exp) return undefined;
    const ms = user.exp * 1000 - Date.now();
    const id = setTimeout(() => {
      setExpired(true);
      logout();
    }, Math.max(0, Math.min(ms, 2 ** 31 - 1)));
    return () => clearTimeout(id);
  }, [user, logout]);

  const login = useCallback(async (email, password) => {
    const { token } = await api.post('/auth/login', { email, password }, { auth: false });
    const claims = decodeToken(token);
    if (!claims) throw new Error('El servidor devolvió un token no válido');
    setToken(token);
    setExpired(false);
    setUser(claims);
    return claims;
  }, []);

  const value = useMemo(
    () => ({
      user,
      expired,
      isAdmin: user?.rol === 'admin_club',
      clubId: user?.clubId ?? null,
      login,
      logout,
    }),
    [user, expired, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}

/** Ruta de inicio según el rol */
export const homeFor = (user) => (user?.rol === 'admin_club' ? '/club' : '/inicio');
