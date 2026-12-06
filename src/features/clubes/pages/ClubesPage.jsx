import { useEffect, useState } from 'react';
import { LocateFixed, MapPinOff, Search } from 'lucide-react';
import PageHeader from '../../../components/PageHeader.jsx';
import Button from '../../../components/Button.jsx';
import EmptyState from '../../../components/EmptyState.jsx';
import ErrorNotice from '../../../components/ErrorNotice.jsx';
import Skeleton from '../../../components/Skeleton.jsx';
import useAsync from '../../../hooks/useAsync.js';
import { clubesApi } from '../api.js';
import ClubRow from '../components/ClubRow.jsx';
import ClubMap from '../components/ClubMap.jsx';

function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** GET /clubes?cerca=lat,lng · con ubicación, los Premium (destacadoCercania) salen primero */
export default function ClubesPage() {
  const [q, setQ] = useState('');
  const query = useDebounced(q.trim());
  const [me, setMe] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');
  const [hover, setHover] = useState(null);
  const { data, error, loading, reload } = useAsync(() => clubesApi.list({ cerca: me, q: query }), [me, query]);

  const locate = () => {
    if (!navigator.geolocation) {
      setGeoError('Tu navegador no permite saber tu ubicación.');
      return;
    }
    setLocating(true);
    setGeoError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMe({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setGeoError('No hemos podido saber dónde estás. Revisa el permiso de ubicación del navegador.');
        setLocating(false);
      },
      { timeout: 8000, maximumAge: 300000 },
    );
  };

  const clubs = data?.items ?? [];
  return (
    <>
      <PageHeader
        title={me ? 'Clubes cerca de ti' : 'Clubes'}
        actions={
          <>
            <label className="search">
              <Search className="ic" aria-hidden="true" />
              <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Busca por club o dirección" aria-label="Buscar club" />
            </label>
            {!me && (
              <Button variant="court" icon={LocateFixed} loading={locating} onClick={locate}>
                Cerca de mí
              </Button>
            )}
          </>
        }
      >
        {me ? 'Ordenados por distancia. Los clubes destacados aparecen primero.' : 'Elige club para ver sus pistas, horarios y fotos.'}
      </PageHeader>

      {geoError && <ErrorNotice error={{ message: geoError }} className="mb" />}
      <ErrorNotice error={error} onRetry={reload} className="mb" />

      {loading && !data ? (
        <div className="clubs-layout">
          <div className="clubs-list">
            {[0, 1, 2].map((i) => <Skeleton key={i} height={112} />)}
          </div>
          <Skeleton height={380} />
        </div>
      ) : clubs.length === 0 && !error ? (
        <div className="card">
          <EmptyState icon={MapPinOff} title="No hay clubes que coincidan">
            {query ? 'Prueba con otro nombre o dirección.' : 'Todavía no hay clubes dados de alta.'}
          </EmptyState>
        </div>
      ) : (
        <div className="clubs-layout" aria-busy={loading}>
          <div className="clubs-list stagger">
            {clubs.map((c, i) => (
              <ClubRow key={c.id} club={c} index={i} active={hover === c.id} onHover={setHover} />
            ))}
          </div>
          <ClubMap clubs={clubs} me={me} active={hover} onHover={setHover} />
        </div>
      )}
    </>
  );
}
