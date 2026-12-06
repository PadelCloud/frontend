import { formatNumber } from '../utils/format.js';

/**
 * Fila de uso de un límite del plan: etiqueta, barra y "usado / máximo".
 * max = Infinity muestra "sin límite".
 */
export default function Meter({ label, sub, used, max, warning }) {
  const inf = max === Infinity;
  const ratio = inf ? 0.16 : max > 0 ? Math.min(1, used / max) : 1;
  const cls = inf ? 'inf' : ratio >= 1 ? 'full' : ratio >= 0.85 ? 'near' : '';
  return (
    <div className="usage-row">
      <div className="lbl">
        <b>{label}</b>
        <span style={warning ? { color: 'var(--bad)' } : undefined}>{warning || sub}</span>
      </div>
      <div className={`meter ${cls}`} role="meter" aria-valuemin={0} aria-valuemax={inf ? undefined : max} aria-valuenow={used} aria-label={label}>
        <i style={{ '--v': ratio }} />
      </div>
      <div className="val num">
        {formatNumber(used)} <small>/ {inf ? 'sin límite' : formatNumber(max)}</small>
      </div>
    </div>
  );
}
