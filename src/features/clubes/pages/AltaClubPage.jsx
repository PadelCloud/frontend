import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Building2, LogIn } from 'lucide-react';
import PageHeader from '../../../components/PageHeader.jsx';
import Button from '../../../components/Button.jsx';
import Field from '../../../components/Field.jsx';
import Notice from '../../../components/Notice.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import CourtArt from '../../../components/CourtArt.jsx';
import { useAuth } from '../../../auth/AuthProvider.jsx';
import { clubesApi } from '../api.js';
import { horarioSimple } from '../horario.js';

/**
 * Alta del club de un admin_club que aún no tiene clubId (POST /clubes).
 * Clubes publica club.creado y Jugadores asigna el clubId: aparece en el JWT en el siguiente login.
 */
export default function AltaClubPage() {
  const { clubId, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', direccion: '', apertura: '08:00', cierre: '23:00' });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (clubId) return <Navigate to="/club" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      setCreated(await clubesApi.create({ nombre: form.nombre.trim(), direccion: form.direccion.trim(), horario: horarioSimple(form.apertura, form.cierre) }));
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  const relogin = () => {
    logout();
    navigate('/login', { replace: true });
  };

  if (created) {
    return (
      <section className="card pad" style={{ maxWidth: 620 }}>
        <div style={{ borderRadius: 12, overflow: 'hidden', maxWidth: 320, marginBottom: 18 }}><CourtArt turf="green" /></div>
        <h1 className="display h1">{created.nombre} ya está en PadelCloud</h1>
        <p className="muted" style={{ margin: '10px 0 18px' }}>
          Empiezas con el plan Básico: 2 pistas y 3 fotos. Vuelve a entrar para gestionar tu club; tu cuenta tardará unos segundos en quedar asociada a él.
        </p>
        <Button variant="court" icon={LogIn} onClick={relogin}>Volver a entrar</Button>
      </section>
    );
  }

  return (
    <>
      <PageHeader title="Da de alta tu club">
        Tu cuenta de administrador aún no tiene club. Rellena los datos básicos; las pistas y las fotos las añades después.
      </PageHeader>
      <form className="card pad form" style={{ maxWidth: 620 }} onSubmit={submit} noValidate>
        <ErrorNotice error={error} />
        <Field label="Nombre del club" error={error?.fieldError?.('nombre')}>
          {(p) => <input {...p} className="input" value={form.nombre} onChange={set('nombre')} placeholder="Club Pádel Triana" required minLength={3} />}
        </Field>
        <Field label="Dirección" error={error?.fieldError?.('direccion')} help="Con la dirección calculamos la ubicación para «clubes cerca».">
          {(p) => <input {...p} className="input" value={form.direccion} onChange={set('direccion')} placeholder="Calle, número y ciudad" required autoComplete="street-address" />}
        </Field>
        <div className="field-grid">
          <Field label="Abre" error={error?.fieldError?.('horario')}>
            {(p) => <input {...p} className="input" type="time" value={form.apertura} onChange={set('apertura')} required />}
          </Field>
          <Field label="Cierra">
            {(p) => <input {...p} className="input" type="time" value={form.cierre} onChange={set('cierre')} required />}
          </Field>
        </div>
        <Notice>Empiezas en el plan <b>Básico</b> (gratis). Puedes cambiar de plan cuando quieras desde Suscripción.</Notice>
        <div>
          <Button type="submit" variant="court" icon={Building2} loading={saving} disabled={!form.nombre.trim() || !form.direccion.trim()}>
            Dar de alta el club
          </Button>
        </div>
      </form>
    </>
  );
}
