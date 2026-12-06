// Configuración leída de las variables VITE_* (ver .env.example).
export const API_BASE = '/api/v1';
// Sin backend: VITE_USE_MOCKS=true o el modo "mock" (npm run dev:mock / build:mock)
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS === 'true' || import.meta.env.MODE === 'mock';
