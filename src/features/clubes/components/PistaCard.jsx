import { House, Pencil, Sun } from 'lucide-react';
import CourtArt from '../../../components/CourtArt.jsx';
import { formatEur } from '../../../utils/format.js';

/** Tarjeta de pista. `action` es lo que va abajo a la derecha (editar, reservar…). */
export default function PistaCard({ pista, turf, index = 0, onEdit, action }) {
  const Kind = pista.exterior ? Sun : House;
  return (
    <article className="card pista-card" style={{ '--i': index }}>
      <div className="court-wrap">
        <CourtArt turf={turf} tipo={pista.tipo} label={`${pista.nombre}, pista de ${pista.tipo}`} />
        <span className={`chip ${pista.exterior ? 'chip-ball' : 'chip-ink'}`}>
          <Kind className="ic" aria-hidden="true" />
          {pista.exterior ? 'Exterior' : 'Cubierta'}
        </span>
      </div>
      <div className="body">
        <div className="row">
          <span className="h3">{pista.nombre}</span>
          <span className="num" style={{ fontWeight: 700 }}>{formatEur(pista.precioHora)}/h</span>
        </div>
        <div className="row">
          <span className="small muted">{pista.tipo === 'cristal' ? 'Cristal' : 'Muro'}</span>
          {onEdit && (
            <button type="button" className="btn btn-quiet btn-sm" onClick={() => onEdit(pista)}>
              <span className="lbl">
                <Pencil className="ic ic-sm" aria-hidden="true" />
                Editar
              </span>
            </button>
          )}
          {action}
        </div>
      </div>
    </article>
  );
}
