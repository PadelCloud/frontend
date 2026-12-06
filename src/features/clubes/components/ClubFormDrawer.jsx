import { useState } from 'react';
import Drawer from '../../../components/Drawer.jsx';
import Button from '../../../components/Button.jsx';
import Field from '../../../components/Field.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import { horarioSimple } from '../horario.js';

/** Editar los datos del club (PUT /clubes/{id} reemplaza el recurso: se envían todos los campos editables) */
export default function ClubFormDrawer({ open, club, onClose, onSave }) {
  const franja = club?.horario?.[0] || { apertura: '08:00', cierre: '23:00' };
  const [form, setForm] = useState({ nombre: club?.nombre || '', direccion: club?.direccion || '', apertura: franja.apertura, cierre: franja.cierre });
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSave({ nombre: form.nombre.trim(), direccion: form.direccion.trim(), horario: horarioSimple(form.apertura, form.cierre) });
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Datos del club"
      footer={<Button type="submit" form="club-form" variant="court" block loading={saving}>Guardar cambios</Button>}
    >
      <form id="club-form" className="form" onSubmit={submit} noValidate>
        <ErrorNotice error={error} />
        <Field label="Nombre" error={error?.fieldError?.('nombre')}>
          {(p) => <input {...p} className="input" value={form.nombre} onChange={set('nombre')} required minLength={3} />}
        </Field>
        <Field label="Dirección" error={error?.fieldError?.('direccion')} help="Calculamos las coordenadas a partir de la dirección.">
          {(p) => <input {...p} className="input" value={form.direccion} onChange={set('direccion')} required autoComplete="street-address" />}
        </Field>
        <div className="field-grid">
          <Field label="Abre" error={error?.fieldError?.('horario')}>
            {(p) => <input {...p} className="input" type="time" value={form.apertura} onChange={set('apertura')} required />}
          </Field>
          <Field label="Cierra">
            {(p) => <input {...p} className="input" type="time" value={form.cierre} onChange={set('cierre')} required />}
          </Field>
        </div>
      </form>
    </Drawer>
  );
}
