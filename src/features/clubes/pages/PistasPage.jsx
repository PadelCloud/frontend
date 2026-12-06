import { useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { ImagePlus, Lock, Plus, X } from 'lucide-react';
import PageHeader from '../../../components/PageHeader.jsx';
import Button from '../../../components/Button.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import { turfFor } from '../../../components/CourtArt.jsx';
import { useToast } from '../../../components/Toaster.jsx';
import { effectiveLimit, planOf } from '../../../plan/plans.js';
import { formatNumber } from '../../../utils/format.js';
import { clubesApi, uploadToS3 } from '../api.js';
import useMyClub from '../hooks/useMyClub.js';
import PistaCard from '../components/PistaCard.jsx';
import PistaDrawer from '../components/PistaDrawer.jsx';

const MAX_MB = 5;
const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function LimitTile({ children, hint, onClick, disabled, icon: Icon }) {
  return (
    <button type="button" className="add-tile" onClick={onClick} disabled={disabled}>
      <Icon className="ic" aria-hidden="true" />
      {children}
      {hint && <small>{hint}</small>}
    </button>
  );
}

/** Pistas (límite maxPistas) y fotos en S3 (límite maxFotos) del club del admin */
export default function PistasPage() {
  const { clubId, data, error, loading, reload, setData } = useMyClub();
  const [drawer, setDrawer] = useState({ open: false, pista: null, key: 0 });
  const [uploading, setUploading] = useState(false);
  const [fotoError, setFotoError] = useState(null);
  const fileInput = useRef(null);
  const toast = useToast();

  if (!clubId) return <Navigate to="/club/alta" replace />;
  if (loading && !data) return <Skeleton height={320} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const { club, pistas, suscripcion } = data;
  const { plan, addOns } = suscripcion;
  const turf = turfFor(club.id);
  const maxPistas = effectiveLimit(plan, 'maxPistas', addOns);
  const maxFotos = effectiveLimit(plan, 'maxFotos', addOns);
  const fotos = club.fotos ?? [];
  const pistasFull = pistas.length >= maxPistas;
  const fotosFull = fotos.length >= maxFotos;
  const upgradeHint = plan === 'premium' ? '' : 'Mejora de plan o añade el Pack +2 pistas (9 €/mes)';

  const open = (pista = null) => setDrawer((d) => ({ open: true, pista, key: d.key + 1 }));
  const close = () => setDrawer((d) => ({ ...d, open: false }));
  const setPistas = (fn) => setData((d) => ({ ...d, pistas: fn(d.pistas) }));
  const setFotos = (fn) => setData((d) => ({ ...d, club: { ...d.club, fotos: fn(d.club.fotos ?? []) } }));

  const savePista = async (body) => {
    if (drawer.pista) {
      const updated = await clubesApi.updatePista(club.id, drawer.pista.id, body);
      setPistas((ps) => ps.map((p) => (p.id === updated.id ? updated : p)));
      toast('Pista actualizada', updated.nombre);
    } else {
      const created = await clubesApi.createPista(club.id, body);
      setPistas((ps) => [...ps, created]);
      toast('Pista publicada', 'Ya pueden reservarla los jugadores');
    }
    close();
  };

  const deletePista = async () => {
    const p = drawer.pista;
    await clubesApi.removePista(club.id, p.id);
    setPistas((ps) => ps.filter((x) => x.id !== p.id));
    close();
    toast('Pista eliminada', 'Se cancelan sus reservas futuras y avisamos a los jugadores', 'bad');
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFotoError(null);
    if (!TYPES.includes(file.type)) return setFotoError({ message: 'Solo se admiten fotos JPG, PNG o WebP.' });
    if (file.size > MAX_MB * 1024 * 1024) return setFotoError({ message: `La foto pesa más de ${MAX_MB} MB.` });
    setUploading(true);
    try {
      const { uploadUrl, ...foto } = await clubesApi.createFoto(club.id, { contentType: file.type, nombre: file.name });
      await uploadToS3(uploadUrl, file);
      setFotos((fs) => [...fs, foto]);
      toast('Foto subida', 'Ya aparece en la ficha del club');
    } catch (err) {
      setFotoError(err);
    } finally {
      setUploading(false);
    }
  };

  const deleteFoto = async (foto) => {
    setFotoError(null);
    try {
      await clubesApi.removeFoto(club.id, foto.id);
      setFotos((fs) => fs.filter((f) => f.id !== foto.id));
      toast('Foto eliminada');
    } catch (err) {
      setFotoError(err);
    }
  };

  return (
    <>
      <PageHeader
        title="Pistas y fotos"
        actions={<Button variant="court" icon={Plus} onClick={() => open()} disabled={pistasFull}>Añadir pista</Button>}
      >
        Tienes {pistas.length} de {maxPistas === Infinity ? 'pistas ilimitadas' : `${formatNumber(maxPistas)} pistas`} con el plan {planOf(plan).nombre}
        {addOns?.packPistas > 0 && plan !== 'premium' ? ` y ${addOns.packPistas} Pack +2 pistas` : ''}.
      </PageHeader>

      <div className="pistas-grid stagger">
        {pistas.map((p, i) => (
          <PistaCard key={p.id} pista={p} turf={turf} index={i} onEdit={open} />
        ))}
        <div style={{ '--i': pistas.length, display: 'grid' }}>
          {pistasFull ? (
            <LimitTile icon={Lock} disabled hint={upgradeHint}>Has llegado al límite de pistas</LimitTile>
          ) : (
            <LimitTile icon={Plus} onClick={() => open()} hint={maxPistas === Infinity ? 'Sin límite en Premium' : `Te quedan ${maxPistas - pistas.length}`}>
              Añadir pista
            </LimitTile>
          )}
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <h2 className="h2">Fotos del club</h2>
          <span className="small muted num">{fotos.length} de {maxFotos}</span>
        </div>
        <ErrorNotice error={fotoError} className="mb" />
        <div className="photos-admin">
          {fotos.map((f, i) => (
            <div className="photo-admin" key={f.id}>
              <div className="photo"><img src={f.url} alt={`Foto ${i + 1} del club`} loading="lazy" /></div>
              <button type="button" className="del" onClick={() => deleteFoto(f)} aria-label={`Eliminar foto ${i + 1}`}>
                <X className="ic ic-sm" aria-hidden="true" />
              </button>
            </div>
          ))}
          {fotosFull ? (
            <LimitTile icon={Lock} disabled hint={`Tu plan permite ${maxFotos}`}>Límite de fotos</LimitTile>
          ) : (
            <LimitTile icon={ImagePlus} onClick={() => fileInput.current?.click()} disabled={uploading} hint={`JPG, PNG o WebP, hasta ${MAX_MB} MB`}>
              {uploading ? 'Subiendo…' : 'Subir foto'}
            </LimitTile>
          )}
          <input ref={fileInput} type="file" accept={TYPES.join(',')} hidden onChange={onFile} />
        </div>
      </section>

      <PistaDrawer
        key={drawer.key}
        open={drawer.open}
        pista={drawer.pista}
        turf={turf}
        defaultName={`Pista ${pistas.length + 1}`}
        onClose={close}
        onSave={savePista}
        onDelete={deletePista}
      />
    </>
  );
}
