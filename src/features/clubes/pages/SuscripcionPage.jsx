import { Fragment, useState } from 'react';
import { Navigate } from 'react-router';
import { CalendarClock, CalendarPlus, Check, LayoutGrid, Minus, Plus, Receipt } from 'lucide-react';
import PageHeader from '../../../components/PageHeader.jsx';
import Button from '../../../components/Button.jsx';
import Notice from '../../../components/Notice.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import { useToast } from '../../../components/Toaster.jsx';
import { ADDONS, hasFeature, isUpgrade, monthlyPrice, PLAN_ORDER, PLANS } from '../../../plan/plans.js';
import { formatDate, formatNumber } from '../../../utils/format.js';
import { clubesApi } from '../api.js';
import useMyClub from '../hooks/useMyClub.js';

const Yes = () => (<span className="yes"><Check className="ic" aria-hidden="true" /><span className="sr-only">Sí</span></span>);
const No = () => (<span className="no"><Minus className="ic" aria-hidden="true" /><span className="sr-only">No</span></span>);
const yn = (v) => (v ? <Yes /> : <No />);
const unlimited = (n, word) => (n === Infinity ? word : formatNumber(n));

const GROUPS = [
  ['Pistas y club', [
    ['Pistas publicadas', (p) => unlimited(p.limits.maxPistas, 'Ilimitadas')],
    ['Fotos del club', (p) => p.limits.maxFotos],
    ['Destacado en «clubes cerca»', (p) => yn(hasFeature(p.id, 'destacadoCercania'))],
  ]],
  ['Reservas', [
    ['Reservas online al mes', (p) => unlimited(p.limits.reservasMes, 'Ilimitadas')],
    ['Antelación máxima', (p) => `${p.limits.antelacionDias} días`],
    ['Cancelación por lluvia y aviso a los jugadores', (p) => yn(hasFeature(p.id, 'cancelacionLluvia'))],
  ]],
  ['Competición', [
    ['Torneos al mes', (p) => (p.limits.torneosMes === 0 ? <No /> : unlimited(p.limits.torneosMes, 'Ilimitados'))],
    ['Partidos abiertos por nivel', (p) => yn(hasFeature(p.id, 'matchmaking'))],
    ['Ranking propio del club', (p) => yn(hasFeature(p.id, 'rankingClub'))],
  ]],
  ['Servicio', [
    ['Peticiones a la API por minuto', (p) => formatNumber(p.limits.peticionesMinuto)],
    ['Soporte', (p) => p.soporte],
    ['Disponibilidad mensual', (p) => p.disponibilidad],
  ]],
];

function Stepper({ value, onChange, disabled, label }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={disabled || value <= 0} aria-label={`Quitar ${label}`}><Minus className="ic ic-sm" aria-hidden="true" /></button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} disabled={disabled || value >= 10} aria-label={`Añadir ${label}`}><Plus className="ic ic-sm" aria-hidden="true" /></button>
    </div>
  );
}

/** Suscripción del club: PUT /clubes/{id}/suscripcion cambia el contrato en SPACE */
export default function SuscripcionPage() {
  const { clubId, data, error, loading, reload, setData } = useMyClub();
  const [saving, setSaving] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const toast = useToast();

  if (!clubId) return <Navigate to="/club/alta" replace />;
  if (loading && !data) return <Skeleton height={420} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const { plan: cur, addOns, cambioPendiente } = data.suscripcion;
  const premium = cur === 'premium';

  const change = async (key, body, done) => {
    setSaving(key);
    setSaveError(null);
    try {
      const sus = await clubesApi.updateSuscripcion(clubId, body);
      setData((d) => ({ ...d, suscripcion: sus }));
      if (sus.cambioPendiente) {
        toast('Cambio programado', `Se aplica el ${formatDate(sus.cambioPendiente.efectivoEn, { day: 'numeric', month: 'long' })}`);
      } else {
        toast(done(sus));
      }
    } catch (err) {
      setSaveError(err);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSaving(null);
    }
  };

  const setPlan = (plan) =>
    change(`plan:${plan}`, { plan, addOns: plan === 'premium' ? { packPistas: 0, packReservas: 0 } : addOns }, () => `Ya tienes el plan ${PLANS[plan].nombre}`);
  const setAddon = (id, n) => change(`addon:${id}`, { plan: cur, addOns: { ...addOns, [id]: n } }, () => `${ADDONS[id].nombre}: ${n} ${n === 1 ? 'contratado' : 'contratados'}`);

  return (
    <>
      <PageHeader title="Suscripción">
        Tu plan decide qué pueden hacer los jugadores en tu club: cuántas pistas publicas, con cuánta antelación reservan y si cancelamos por lluvia.
      </PageHeader>

      <ErrorNotice error={saveError} className="mb" />
      {cambioPendiente && (
        <Notice icon={CalendarClock} className="mb">
          Cambio programado: el {formatDate(cambioPendiente.efectivoEn, { day: 'numeric', month: 'long' })} pasas a <b>{PLANS[cambioPendiente.plan].nombre}</b>. Si eliges otro plan, sustituye a este cambio.
        </Notice>
      )}

      <section className="card plans">
        <table className="plan-table">
          <thead>
            <tr>
              <th><span className="small muted">Precio mensual por club</span></th>
              {PLAN_ORDER.map((k) => {
                const p = PLANS[k];
                const isCur = k === cur;
                const up = isUpgrade(cur, k);
                return (
                  <th key={k} className={isCur ? 'cur' : ''}>
                    {isCur ? <span className="tag-cur"><Check className="ic ic-sm" aria-hidden="true" />Tu plan</span> : <div className="tag-gap" />}
                    <div className="pname">{p.nombre}</div>
                    <div className="price num">{p.precio} €<small>/mes</small></div>
                    <div className="for">{p.para}</div>
                    {isCur ? (
                      <Button size="sm" variant="ghost" block disabled>Plan actual</Button>
                    ) : (
                      <Button size="sm" variant={up ? 'court' : 'ghost'} block loading={saving === `plan:${k}`} disabled={!!saving} onClick={() => setPlan(k)}>
                        {up ? 'Mejorar a' : 'Cambiar a'} {p.nombre}
                      </Button>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map(([group, rows]) => (
              <Fragment key={group}>
                <tr className="grp">
                  <td>{group}</td>
                  {PLAN_ORDER.map((k) => <td key={k} className={k === cur ? 'cur' : ''} />)}
                </tr>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <td>{label}</td>
                    {PLAN_ORDER.map((k) => <td key={k} className={`num ${k === cur ? 'cur' : ''}`}>{value(PLANS[k])}</td>)}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">Packs extra</h2>
          <span className="small muted">Para Básico y Pro. Se suman al límite de tu plan y se pueden acumular.</span>
        </div>
        <div className="addons">
          {[
            [ADDONS.packPistas, LayoutGrid, 'Publica 2 pistas más por cada pack.'],
            [ADDONS.packReservas, CalendarPlus, '500 reservas online más al mes por cada pack.'],
          ].map(([a, Icon, desc]) => (
            <article className="card addon" key={a.id}>
              <span className="ai"><Icon className="ic" aria-hidden="true" /></span>
              <div className="grow">
                <div className="h3">{a.nombre}</div>
                <div className="small muted" style={{ marginTop: 2 }}>{premium ? 'Premium ya no tiene este límite.' : desc}</div>
                <div className="p num">{a.precio} €<small>/mes</small></div>
              </div>
              <Stepper label={a.nombre} value={premium ? 0 : addOns?.[a.id] ?? 0} disabled={premium || !!saving} onChange={(n) => setAddon(a.id, n)} />
            </article>
          ))}
        </div>
        <Notice icon={Receipt} className="section-gap-sm">
          <b className="num">Total: {monthlyPrice(cur, addOns)} € al mes.</b> Subir de plan o añadir un pack se aplica al momento. Bajar de plan o quitar un pack, el mes siguiente.
        </Notice>
      </section>
    </>
  );
}
