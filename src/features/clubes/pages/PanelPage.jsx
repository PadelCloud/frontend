import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { CalendarClock, CalendarRange, ChevronRight, CloudRain, CreditCard, Eye, Gauge, Pencil, Trophy, Users } from 'lucide-react';
import PageHeader from '../../../components/PageHeader.jsx';
import Meter from '../../../components/Meter.jsx';
import Notice from '../../../components/Notice.jsx';
import Button from '../../../components/Button.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import CourtArt, { turfFor } from '../../../components/CourtArt.jsx';
import { useToast } from '../../../components/Toaster.jsx';
import { effectiveLimit, hasFeature, planOf } from '../../../plan/plans.js';
import { formatDate, formatNumber } from '../../../utils/format.js';
import { clubesApi } from '../api.js';
import useMyClub from '../hooks/useMyClub.js';
import ClubFormDrawer from '../components/ClubFormDrawer.jsx';
import { horarioTexto } from '../horario.js';

const yesNo = (v) => (v ? 'Sí' : 'No');
const limitText = (n, unit = '') => (n === Infinity ? 'Ilimitadas' : `${formatNumber(n)}${unit}`);

/** Lo que el plan permite en los otros servicios (lo aplican Reservas, Partidos y el gateway) */
function PlanFacts({ plan, addOns }) {
  const P = planOf(plan);
  const rows = [
    [CalendarRange, 'Reservas online al mes', limitText(effectiveLimit(plan, 'reservasMes', addOns))],
    [CalendarClock, 'Antelación máxima de reserva', `${P.limits.antelacionDias} días`],
    [CloudRain, 'Cancelación automática por lluvia', yesNo(hasFeature(plan, 'cancelacionLluvia'))],
    [Trophy, 'Torneos al mes', P.limits.torneosMes === 0 ? 'No incluidos' : P.limits.torneosMes === Infinity ? 'Ilimitados' : P.limits.torneosMes],
    [Users, 'Partidos abiertos por nivel', yesNo(hasFeature(plan, 'matchmaking'))],
    [Gauge, 'Peticiones a la API por minuto', formatNumber(P.limits.peticionesMinuto)],
  ];
  return (
    <div className="facts-list list">
      {rows.map(([Icon, label, value]) => (
        <div className="li" key={label}>
          <Icon className="ic" aria-hidden="true" />
          <span className="small">{label}</span>
          <span className="v">{value}</span>
        </div>
      ))}
    </div>
  );
}

/** Panel del admin de club: uso del plan, datos del club y accesos */
export default function PanelPage() {
  const { clubId, data, error, loading, reload, setData } = useMyClub();
  const [editKey, setEditKey] = useState(0);
  const [editing, setEditing] = useState(false);
  const toast = useToast();

  if (!clubId) return <Navigate to="/club/alta" replace />;
  if (loading && !data) return <Skeleton height={320} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const { club, pistas, suscripcion } = data;
  const { plan, addOns, cambioPendiente } = suscripcion;
  const P = planOf(plan);
  const maxPistas = effectiveLimit(plan, 'maxPistas', addOns);
  const maxFotos = effectiveLimit(plan, 'maxFotos', addOns);

  const save = async (body) => {
    const updated = await clubesApi.update(club.id, body);
    setData((d) => ({ ...d, club: updated }));
    setEditing(false);
    toast('Datos del club guardados', updated.direccion !== club.direccion ? 'Hemos recalculado la ubicación' : '');
  };

  return (
    <>
      <PageHeader
        title={club.nombre}
        actions={
          <>
            <Link className="btn btn-ghost" to={`/clubes/${club.id}`}><span className="lbl"><Eye className="ic" aria-hidden="true" />Ver ficha pública</span></Link>
            <Link className="btn btn-court" to="/club/suscripcion"><span className="lbl"><CreditCard className="ic" aria-hidden="true" />Plan {P.nombre}</span></Link>
          </>
        }
      >
        {club.direccion} · {pistas.length} {pistas.length === 1 ? 'pista' : 'pistas'}
      </PageHeader>

      {cambioPendiente && (
        <Notice icon={CalendarClock} className="mb">
          El {formatDate(cambioPendiente.efectivoEn, { day: 'numeric', month: 'long' })} pasas al plan <b>{planOf(cambioPendiente.plan).nombre}</b>. Hasta entonces sigues con {P.nombre}.
        </Notice>
      )}

      <div className="panel-grid">
        <div className="stack">
          <section className="card">
            <div className="section-head pad" style={{ paddingBottom: 0, marginBottom: 4 }}>
              <h2 className="h2">Uso del plan</h2>
              <Link to="/club/suscripcion">Plan {P.nombre} <ChevronRight className="ic ic-sm" aria-hidden="true" /></Link>
            </div>
            <div className="usage">
              <Meter label="Pistas publicadas" sub="Las que ven los jugadores" used={pistas.length} max={maxPistas} />
              <Meter label="Fotos del club" sub="En la ficha pública" used={club.fotos?.length ?? 0} max={maxFotos} />
            </div>
            <div className="section-head pad" style={{ paddingBottom: 0, marginBottom: 0 }}>
              <h3 className="h3">Qué incluye tu plan</h3>
            </div>
            <PlanFacts plan={plan} addOns={addOns} />
          </section>
        </div>

        <div className="stack">
          <section className="card pad">
            <div className="section-head">
              <h2 className="h2">Datos del club</h2>
              <Button size="sm" variant="quiet" icon={Pencil} onClick={() => { setEditKey((k) => k + 1); setEditing(true); }}>Editar</Button>
            </div>
            <div className="club-mini">
              <div className="court-wrap"><CourtArt turf={turfFor(club.id)} /></div>
              <dl className="kv" style={{ gridTemplateColumns: 'auto 1fr' }}>
                <dt>Dirección</dt><dd>{club.direccion}</dd>
                <dt>Horario</dt><dd>{horarioTexto(club.horario)}</dd>
                <dt>Ubicación</dt><dd className="num">{club.geo ? `${club.geo.lat.toFixed(4)}, ${club.geo.lng.toFixed(4)}` : '—'}</dd>
              </dl>
            </div>
          </section>
          <section className="card pad">
            <h2 className="h2">Pistas y fotos</h2>
            <p className="small muted" style={{ margin: '6px 0 14px' }}>Publica pistas, cambia precios y sube fotos de la instalación.</p>
            <Link className="btn btn-ghost btn-block" to="/club/pistas"><span className="lbl">Gestionar pistas y fotos</span></Link>
          </section>
        </div>
      </div>

      <ClubFormDrawer key={editKey} open={editing} club={club} onClose={() => setEditing(false)} onSave={save} />
    </>
  );
}
