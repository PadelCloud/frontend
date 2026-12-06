import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import CourtArt from '../components/CourtArt.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';
import { navFor } from '../layout/navigation.js';

/** Inicio del jugador (parte común): saludo y accesos a las pantallas de cada servicio */
export default function HomePage() {
  const { user } = useAuth();
  const links = navFor(user.rol).filter((i) => i.to !== '/inicio');
  const nombre = (user.nombre || '').split(' ')[0];
  return (
    <>
      <section className="card pad home-hero">
        <div>
          <h1 className="display h1">{nombre ? `Hola, ${nombre}` : 'Hola'}</h1>
          <p className="muted" style={{ marginTop: 10, maxWidth: '52ch' }}>
            Encuentra club, reserva pista y juega con gente de tu nivel. Si va a llover en una pista exterior de un club que lo tenga activado, cancelamos la reserva y os avisamos por email.
          </p>
        </div>
        <div className="court-wrap">
          <CourtArt turf="blue" />
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">¿Qué quieres hacer?</h2>
        </div>
        <div className="shortcuts stagger">
          {links.map((item, i) => (
            <Link key={item.to} to={item.to} className="card shortcut" style={{ '--i': i }}>
              <span className="si">
                <item.icon className="ic" aria-hidden="true" />
              </span>
              <span className="row" style={{ justifyContent: 'space-between' }}>
                <b>{item.label}</b>
                <ChevronRight className="ic ic-sm muted" aria-hidden="true" />
              </span>
              {item.description && <span className="small muted">{item.description}</span>}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
