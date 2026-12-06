import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import Drawer from '../../../components/Drawer.jsx';
import Button from '../../../components/Button.jsx';
import HoldButton from '../../../components/HoldButton.jsx';
import Field from '../../../components/Field.jsx';
import Segmented from '../../../components/Segmented.jsx';
import Switch from '../../../components/Switch.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import CourtArt from '../../../components/CourtArt.jsx';

const EMPTY = { nombre: '', tipo: 'cristal', exterior: true, precioHora: '16' };

/** Alta y edición de pista. Borrar exige mantener pulsado: cancela las reservas futuras de la pista. */
export default function PistaDrawer({ open, pista, turf, defaultName, onClose, onSave, onDelete }) {
  const editing = !!pista;
  const [form, setForm] = useState(() => (pista ? { ...pista, precioHora: String(pista.precioHora) } : { ...EMPTY, nombre: defaultName || '' }));
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const precio = Number(String(form.precioHora).replace(',', '.'));

  const run = async (fn) => {
    setSaving(true);
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    run(() => onSave({ nombre: form.nombre.trim(), tipo: form.tipo, exterior: form.exterior, precioHora: precio }));
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={editing ? `Editar ${pista.nombre}` : 'Añadir pista'}
      footer={
        <>
          <Button type="submit" form="pista-form" variant="court" block loading={saving}>
            {editing ? 'Guardar cambios' : 'Publicar pista'}
          </Button>
          {editing && (
            <HoldButton size="md" icon={Trash2} onConfirm={() => run(onDelete)} holdingLabel="Mantén para borrar…" className="btn-block">
              Mantén pulsado para borrar
            </HoldButton>
          )}
        </>
      }
    >
      <div style={{ borderRadius: 12, overflow: 'hidden' }}>
        <CourtArt turf={turf} tipo={form.tipo} />
      </div>
      <form id="pista-form" className="form" onSubmit={submit} noValidate>
        <ErrorNotice error={error} />
        <Field label="Nombre" error={error?.fieldError?.('nombre')}>
          {(p) => <input {...p} className="input" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />}
        </Field>
        <div className="field-grid">
          <div className="field">
            <label>Tipo</label>
            <Segmented label="Tipo de pista" block value={form.tipo} onChange={(v) => set('tipo', v)} options={[{ value: 'cristal', label: 'Cristal' }, { value: 'muro', label: 'Muro' }]} />
          </div>
          <Field label="Precio por hora (€)" error={error?.fieldError?.('precioHora')}>
            {(p) => <input {...p} className="input" inputMode="decimal" value={form.precioHora} onChange={(e) => set('precioHora', e.target.value)} required />}
          </Field>
        </div>
        <div className="pref">
          <div>
            <b>Pista exterior</b>
            <span>Con Pro o Premium, sus reservas se cancelan solas si va a llover.</span>
          </div>
          <Switch label="Pista exterior" checked={form.exterior} onChange={(v) => set('exterior', v)} />
        </div>
        {editing && <p className="tiny muted">Si borras la pista, se cancelan sus reservas futuras y avisamos a los jugadores.</p>}
      </form>
    </Drawer>
  );
}
