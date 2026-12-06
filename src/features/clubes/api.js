// Cliente del servicio Clubes/Pistas (P2) a través del API Gateway.
import { api, request } from '../../api/client.js';

export const clubesApi = {
  /** Listado; cerca = { lat, lng } ordena por distancia y pone primero a los Premium */
  async list({ cerca, q } = {}) {
    const query = { q, cerca: cerca ? `${cerca.lat.toFixed(5)},${cerca.lng.toFixed(5)}` : undefined };
    const { data, headers } = await request('GET', '/clubes', { query, auth: false });
    return { items: data, total: Number(headers.get('X-Total-Count') ?? data.length) };
  },
  get: (id) => api.get(`/clubes/${id}`, { auth: false }),
  create: (club) => api.post('/clubes', club),
  update: (id, club) => api.put(`/clubes/${id}`, club),
  remove: (id) => api.delete(`/clubes/${id}`),

  pistas: (clubId) => api.get(`/clubes/${clubId}/pistas`, { auth: false }),
  createPista: (clubId, pista) => api.post(`/clubes/${clubId}/pistas`, pista),
  updatePista: (clubId, pistaId, pista) => api.put(`/clubes/${clubId}/pistas/${pistaId}`, pista),
  removePista: (clubId, pistaId) => api.delete(`/clubes/${clubId}/pistas/${pistaId}`),

  /** Fotos en S3: el servicio da una URL prefirmada, el navegador sube el fichero directamente */
  createFoto: (clubId, { contentType, nombre }) => api.post(`/clubes/${clubId}/fotos`, { contentType, nombre }),
  removeFoto: (clubId, fotoId) => api.delete(`/clubes/${clubId}/fotos/${fotoId}`),

  suscripcion: (clubId) => api.get(`/clubes/${clubId}/suscripcion`),
  updateSuscripcion: (clubId, { plan, addOns }) => api.put(`/clubes/${clubId}/suscripcion`, { plan, addOns }),
};

/** Sube el fichero a la URL prefirmada de S3 (en modo mock la URL es blob: y no se sube nada) */
export async function uploadToS3(uploadUrl, file) {
  if (!uploadUrl || uploadUrl.startsWith('mock:')) return;
  const res = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type } });
  if (!res.ok) throw new Error('No se pudo subir la foto');
}
