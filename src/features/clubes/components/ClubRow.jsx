import { Link } from 'react-router';
import { CloudRain, Star } from 'lucide-react';
import CourtArt, { turfFor } from '../../../components/CourtArt.jsx';
import { hasFeature } from '../../../plan/plans.js';
import { formatEur } from '../../../utils/format.js';

const km = (d) => `${d.toLocaleString('es-ES', { maximumFractionDigits: 1 })} km`;

/** Fila de club en el listado */
export default function ClubRow({ club, index, active, onHover }) {
  const r = club.resumenPistas || {};
  const lluvia = hasFeature(club.plan, 'cancelacionLluvia') && r.exteriores > 0;
  return (
    <Link
      to={`/clubes/${club.id}`}
      className={`card club-row ${club.destacado ? 'top' : ''} ${active ? 'on' : ''}`}
      style={{ '--i': index }}
      onMouseEnter={() => onHover?.(club.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="thumb">
        {club.fotos?.[0] ? <img src={club.fotos[0].url} alt="" style={{ aspectRatio: '240 / 130', objectFit: 'cover' }} /> : <CourtArt turf={turfFor(club.id)} />}
      </div>
      <div className="grow">
        <h3 className="h3">
          {club.nombre}
          {club.destacado && (
            <span className="chip chip-ball">
              <Star className="ic" aria-hidden="true" />
              Destacado
            </span>
          )}
        </h3>
        <div className="small muted">
          {club.direccion}
          {club.distanciaKm != null && ` · ${km(club.distanciaKm)}`}
        </div>
        <div className="meta">
          <span className="chip">{r.total ?? 0} {r.total === 1 ? 'pista' : 'pistas'}</span>
          <span className="chip">{r.exteriores ? `${r.exteriores} ${r.exteriores === 1 ? 'exterior' : 'exteriores'}` : 'Todas cubiertas'}</span>
          {lluvia && (
            <span className="chip chip-rain">
              <CloudRain className="ic" aria-hidden="true" />
              Cancela por lluvia
            </span>
          )}
        </div>
      </div>
      {r.precioDesde != null && (
        <div className="price">
          <span className="tiny muted">desde</span>
          <b className="num">{formatEur(r.precioDesde)}/h</b>
        </div>
      )}
    </Link>
  );
}
