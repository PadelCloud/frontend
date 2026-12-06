import { Link } from 'react-router';
import { Lock } from 'lucide-react';
import { hasFeature, PLAN_ORDER, PLANS } from './plans.js';
import { useAuth } from '../auth/AuthProvider.jsx';

/** Plan más barato que incluye la funcionalidad */
const cheapestWith = (feature) => PLAN_ORDER.map((id) => PLANS[id]).find((p) => p.features.includes(feature));

/**
 * Feature toggle por plan del club. Muestra `children` si el plan incluye la funcionalidad;
 * si no, `fallback` o un aviso con enlace a la suscripción (solo para el admin del club).
 *
 *   <PlanGate plan={club.plan} feature="torneos">…</PlanGate>
 */
export default function PlanGate({ plan, feature, fallback, children }) {
  const { isAdmin } = useAuth();
  if (hasFeature(plan, feature)) return children;
  if (fallback !== undefined) return fallback;
  const min = cheapestWith(feature);
  return (
    <div className="lock">
      <Lock className="ic" aria-hidden="true" />
      <div>
        {min ? `Incluido desde el plan ${min.nombre}.` : 'No incluido en el plan del club.'}{' '}
        {isAdmin && <Link to="/club/suscripcion">Ver planes</Link>}
      </div>
    </div>
  );
}
