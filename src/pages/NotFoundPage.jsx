import { Link } from 'react-router';
import { MapPinOff } from 'lucide-react';
import EmptyState from '../components/EmptyState.jsx';
import { homeFor, useAuth } from '../auth/AuthProvider.jsx';

export default function NotFoundPage() {
  const { user } = useAuth();
  return (
    <div className="card">
      <EmptyState icon={MapPinOff} title="Esta página no existe" actions={<Link className="btn btn-court" to={user ? homeFor(user) : '/login'}>Volver al inicio</Link>}>
        Puede que la pantalla aún no esté hecha o que el enlace esté mal.
      </EmptyState>
    </div>
  );
}
