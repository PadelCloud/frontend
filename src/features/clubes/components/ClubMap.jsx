import { Link } from 'react-router';

/** Coloca los clubes en un plano estilizado a partir de sus coordenadas (geocoding de Google Maps en el backend) */
function project(points) {
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const spanLat = Math.max(maxLat - minLat, 0.01);
  const spanLng = Math.max(maxLng - minLng, 0.01);
  return ({ lat, lng }) => ({
    x: 16 + ((lng - minLng) / spanLng) * 66,
    y: 16 + ((maxLat - lat) / spanLat) * 72,
  });
}

function Streets() {
  return (
    <svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="600" height="500" fill="#e8edf3" />
      <g fill="#dde9dd">
        <rect x="330" y="300" width="90" height="60" rx="10" />
        <rect x="60" y="120" width="70" height="90" rx="12" />
        <rect x="420" y="90" width="80" height="50" rx="10" />
      </g>
      <g stroke="#fff" strokeLinecap="round" fill="none">
        <path d="M -10 330 C 120 300, 200 280, 610 250" strokeWidth="9" />
        <path d="M 360 -10 C 380 120, 420 300, 470 510" strokeWidth="8" />
        <path d="M -10 160 C 150 170, 300 140, 610 120" strokeWidth="6" />
        <path d="M 120 -10 L 90 510" strokeWidth="5" />
        <g strokeWidth="2.6" strokeOpacity=".9">
          <path d="M 0 420 L 600 390" /><path d="M 0 60 L 600 40" /><path d="M 210 0 L 200 500" /><path d="M 520 0 L 540 500" />
          <path d="M 0 240 L 230 230" /><path d="M 300 330 L 600 470" /><path d="M 400 200 L 600 210" />
        </g>
      </g>
      <path d="M 292 -20 C 260 90, 320 160, 282 250 S 250 390, 310 520" stroke="#c4d8ee" strokeWidth="30" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const shortName = (n) => n.replace(/^(Club Pádel|Club|Pádel) /, '').split(' ').slice(0, 2).join(' ');

export default function ClubMap({ clubs, me, active, onHover }) {
  const withGeo = clubs.filter((c) => c.geo);
  if (!withGeo.length) return null;
  const at = project([...withGeo.map((c) => c.geo), ...(me ? [me] : [])]);
  return (
    <div className="map">
      <Streets />
      {me && <span className="me-dot" style={{ left: `${at(me).x}%`, top: `${at(me).y}%` }} title="Tú" />}
      {withGeo.map((c, i) => {
        const { x, y } = at(c.geo);
        return (
          <Link
            key={c.id}
            to={`/clubes/${c.id}`}
            className={`pin ${c.destacado ? 'top' : ''} ${active === c.id ? 'on' : ''}`}
            style={{ left: `${x}%`, top: `${y}%` }}
            aria-label={c.nombre}
            onMouseEnter={() => onHover?.(c.id)}
            onMouseLeave={() => onHover?.(null)}
          >
            <span className="b">
              <i>{i + 1}</i>
              {shortName(c.nombre)}
            </span>
          </Link>
        );
      })}
      <div className="map-legend">
        <span><i />Club</span>
        {clubs.some((c) => c.destacado) && <span><i className="y" />Destacado</span>}
        {me && <span><i style={{ background: 'var(--court)' }} />Tú</span>}
      </div>
    </div>
  );
}
