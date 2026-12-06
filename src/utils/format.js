// Formato común de números, precios y fechas (es-ES, fechas en UTC del servidor → hora local).
const nf = new Intl.NumberFormat('es-ES', { useGrouping: 'always' });
const eurf = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 });

export const formatNumber = (n) => (n === Infinity ? '∞' : nf.format(n));
export const formatEur = (n) => eurf.format(n);
export const formatDate = (iso, opts = { day: 'numeric', month: 'short' }) => new Date(iso).toLocaleDateString('es-ES', opts);
export const formatTime = (iso) => new Date(iso).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
