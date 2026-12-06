import { useAuth } from '../../../auth/AuthProvider.jsx';
import useAsync from '../../../hooks/useAsync.js';
import { clubesApi } from '../api.js';

/** Club del admin (clubId del JWT) con sus pistas y su suscripción */
export default function useMyClub({ suscripcion = true } = {}) {
  const { clubId } = useAuth();
  const state = useAsync(async () => {
    if (!clubId) return null;
    const [club, pistas, sus] = await Promise.all([
      clubesApi.get(clubId),
      clubesApi.pistas(clubId),
      suscripcion ? clubesApi.suscripcion(clubId) : null,
    ]);
    return { club, pistas, suscripcion: sus };
  }, [clubId]);
  return { clubId, ...state };
}
