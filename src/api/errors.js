// Error de la API con el formato común de comunicacion.md §4:
// { error, message, details: [{ field, message }], requestId }
export class ApiError extends Error {
  constructor(status, body = {}) {
    super(body.message || defaultMessage(status));
    this.name = 'ApiError';
    this.status = status;
    this.code = body.error || (status === 0 ? 'NETWORK_ERROR' : 'INTERNAL_ERROR');
    this.details = Array.isArray(body.details) ? body.details : [];
    this.requestId = body.requestId;
  }

  /** Mensaje de un campo concreto (errores de validación) */
  fieldError(field) {
    return this.details.find((d) => d.field === field)?.message;
  }

  /** El plan del club no lo permite: el frontend puede proponer mejorar de plan */
  get isPlanError() {
    return this.code === 'FEATURE_NOT_IN_PLAN' || this.code === 'PLAN_LIMIT_EXCEEDED';
  }
}

export function defaultMessage(status) {
  if (status === 0) return 'No hay conexión con el servidor. Inténtalo de nuevo.';
  if (status === 401) return 'Tu sesión ha caducado. Vuelve a entrar.';
  if (status === 403) return 'No tienes permiso para hacer esto.';
  if (status === 404) return 'No lo encontramos.';
  if (status === 429) return 'Demasiadas peticiones. Espera un momento.';
  if (status === 503) return 'El servicio no está disponible ahora mismo. Inténtalo más tarde.';
  return 'Algo ha fallado. Inténtalo de nuevo.';
}
