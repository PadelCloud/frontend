// Pista de pádel vista desde arriba (SVG). La usan varias pantallas como ilustración.
export const TURF = {
  blue: ['#1c44c4', '#1739a3'],
  green: ['#1f7a52', '#196444'],
  clay: ['#b4532f', '#984426'],
  teal: ['#0f6f7a', '#0c5b64'],
};
export const TURF_KEYS = Object.keys(TURF);

/** Color de césped estable a partir de un id */
export const turfFor = (id = '') => TURF_KEYS[[...id].reduce((a, c) => a + c.charCodeAt(0), 0) % TURF_KEYS.length];

export default function CourtArt({ turf = 'blue', tipo = 'cristal', children, label = 'Pista de pádel vista desde arriba' }) {
  const [f, d] = TURF[turf] || TURF.blue;
  const wall = tipo === 'muro' ? 'rgba(238,233,222,.95)' : 'rgba(255,255,255,.92)';
  const ww = tipo === 'muro' ? 5 : 3.2;
  return (
    <svg className="court-svg" viewBox="0 0 240 130" role="img" aria-label={label}>
      <rect width="240" height="130" fill={d} />
      <rect x="20" y="15" width="200" height="100" fill={f} />
      <g stroke="rgba(255,255,255,.85)" strokeWidth="1.3" fill="none">
        <line x1="50.5" y1="15" x2="50.5" y2="115" />
        <line x1="189.5" y1="15" x2="189.5" y2="115" />
        <line x1="50.5" y1="65" x2="189.5" y2="65" />
      </g>
      <g stroke="rgba(255,255,255,.5)" strokeWidth="1.6" strokeDasharray="1.5 2.5">
        <line x1="40" y1="15" x2="200" y2="15" />
        <line x1="40" y1="115" x2="200" y2="115" />
      </g>
      <g stroke={wall} strokeWidth={ww} fill="none" strokeLinecap="square">
        <polyline points="40,15 20,15 20,115 40,115" />
        <polyline points="200,15 220,15 220,115 200,115" />
      </g>
      <line x1="120" y1="9" x2="120" y2="121" stroke="#fff" strokeWidth="2.2" />
      <circle cx="120" cy="9" r="2.6" fill="#fff" />
      <circle cx="120" cy="121" r="2.6" fill="#fff" />
      {children}
    </svg>
  );
}
