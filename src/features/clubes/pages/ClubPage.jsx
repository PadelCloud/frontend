import { Link, useParams } from 'react-router';
import { CalendarPlus, ChevronLeft, Clock, CloudRain, House, ImageOff, LayoutGrid, Star, Sun } from 'lucide-react';
import CourtArt, { turfFor } from '../../../components/CourtArt.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import EmptyState from '../../../components/EmptyState.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import useAsync from '../../../hooks/useAsync.js';
import { useAuth } from '../../../auth/AuthProvider.jsx';
import { hasFeature } from '../../../plan/plans.js';
import { hasRoute } from '../../index.js';
import { clubesApi } from '../api.js';
import PistaCard from '../components/PistaCard.jsx';
import { horarioTexto } from '../horario.js';

/** Ficha pública del club: GET /clubes/{id} + GET /clubes/{id}/pistas */
export default function ClubPage() {
  const { id } = useParams();
  const { user, clubId } = useAuth();
  const { data, error, loading, reload } = useAsync(async () => {
    const [club, pistas] = await Promise.all([clubesApi.get(id), clubesApi.pistas(id)]);
    return { club, pistas };
  }, [id]);

  const back = (
    <Link className="back" to={clubId === id ? '/club' : '/clubes'}>
      <ChevronLeft className="ic ic-sm" aria-hidden="true" />
      {clubId === id ? 'Panel del club' : 'Clubes'}
    </Link>
  );

  if (loading && !data) return (<>{back}<Skeleton height={260} /></>);
  if (error) return (<>{back}<ErrorNotice error={error} onRetry={reload} /></>);

  const { club, pistas } = data;
  const turf = turfFor(club.id);
  const ext = pistas.filter((p) => p.exterior).length;
  const lluvia = hasFeature(club.plan, 'cancelacionLluvia') && ext > 0;
  // La pantalla de reservar es de Reservas (P3): solo se enlaza si ya existe la ruta
  const canBook = user?.rol === 'jugador' && hasRoute('/reservas/nueva');

  return (
    <>
      {back}
      <section className="club-hero">
        <div>
          <h1 className="display h1">{club.nombre}</h1>
          <p className="muted" style={{ marginTop: 10 }}>{club.direccion}</p>
          <div className="facts">
            <span className="chip"><Clock className="ic" aria-hidden="true" />{horarioTexto(club.horario)}</span>
            <span className="chip"><LayoutGrid className="ic" aria-hidden="true" />{pistas.length} {pistas.length === 1 ? 'pista' : 'pistas'}</span>
            {ext > 0 && <span className="chip"><Sun className="ic" aria-hidden="true" />{ext} {ext === 1 ? 'exterior' : 'exteriores'}</span>}
            {pistas.length - ext > 0 && <span className="chip"><House className="ic" aria-hidden="true" />{pistas.length - ext} {pistas.length - ext === 1 ? 'cubierta' : 'cubiertas'}</span>}
            {lluvia && <span className="chip chip-rain"><CloudRain className="ic" aria-hidden="true" />Si llueve, cancelamos y te avisamos</span>}
            {hasFeature(club.plan, 'destacadoCercania') && <span className="chip chip-ball"><Star className="ic" aria-hidden="true" />Destacado</span>}
          </div>
        </div>
        <div className="court-wrap"><CourtArt turf={turf} tipo={pistas[0]?.tipo} /></div>
      </section>

      {club.fotos?.length > 0 && (
        <div className="photos">
          {club.fotos.slice(0, 4).map((f, i) => (
            <div className="photo" key={f.id}>
              <img src={f.url} alt={`Foto ${i + 1} de ${club.nombre}`} loading="lazy" />
            </div>
          ))}
        </div>
      )}

      <section className="section">
        <div className="section-head"><h2 className="h2">Pistas</h2></div>
        {pistas.length === 0 ? (
          <div className="card"><EmptyState icon={ImageOff} title="Este club aún no ha publicado pistas" /></div>
        ) : (
          <div className="pistas-public stagger">
            {pistas.map((p, i) => (
              <PistaCard
                key={p.id}
                pista={p}
                turf={turf}
                index={i}
                action={
                  canBook && (
                    <Link className="btn btn-court btn-sm" to={`/reservas/nueva?clubId=${club.id}&pistaId=${p.id}`}>
                      <span className="lbl"><CalendarPlus className="ic ic-sm" aria-hidden="true" />Reservar</span>
                    </Link>
                  )
                }
              />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
