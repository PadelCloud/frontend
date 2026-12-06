const PALETTE = ['#1c44c4', '#1f7a52', '#b4532f', '#0f6f7a', '#6a3fb5', '#a8326e'];

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || '?';

const colorFor = (seed = '') => PALETTE[[...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

/** Avatar con iniciales. `me` lo pinta en amarillo pelota. */
export default function Avatar({ name, me, size, seed }) {
  return (
    <span className={`av ${me ? 'av-me' : ''} ${size === 'sm' ? 'av-sm' : ''}`} style={me ? undefined : { '--c': colorFor(seed || name) }} title={name}>
      {initials(name)}
    </span>
  );
}
