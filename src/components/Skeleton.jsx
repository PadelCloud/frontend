/** Bloque de carga */
export default function Skeleton({ height = 120, className = '', style }) {
  return <div className={`skeleton ${className}`} style={{ height, ...style }} aria-hidden="true" />;
}
