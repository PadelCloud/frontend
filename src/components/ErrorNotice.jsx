import { Link } from 'react-router';
import { CloudOff, Lock, TriangleAlert } from 'lucide-react';
import Notice from './Notice.jsx';
import Button from './Button.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';

/** Muestra un ApiError con el formato común. Para errores de plan propone mejorar de plan. */
export default function ErrorNotice({ error, onRetry, className }) {
  const { isAdmin } = useAuth();
  if (!error) return null;
  const plan = error.isPlanError;
  const down = error.status === 0 || error.status === 503;
  return (
    <Notice kind={plan ? 'warn' : 'bad'} icon={plan ? Lock : down ? CloudOff : TriangleAlert} className={className}>
      <b>{error.message}</b>
      {error.details?.length > 0 && !plan && (
        <ul>
          {error.details.map((d) => (
            <li key={d.field + d.message}>{d.message}</li>
          ))}
        </ul>
      )}
      {plan && error.details?.[0] && <div className="small">{error.details[0].message}</div>}
      {plan && isAdmin && (
        <div style={{ marginTop: 6 }}>
          <Link to="/club/suscripcion" style={{ color: 'var(--court)', fontWeight: 600 }}>Ver planes</Link>
        </div>
      )}
      {onRetry && down && (
        <div style={{ marginTop: 10 }}>
          <Button size="sm" variant="ghost" onClick={onRetry}>Reintentar</Button>
        </div>
      )}
    </Notice>
  );
}
