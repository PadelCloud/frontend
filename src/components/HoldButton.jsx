import { useRef, useState } from 'react';

/**
 * Botón de "mantener pulsado" para acciones destructivas (borrar, cancelar).
 * La capa roja se revela durante `ms`; si se suelta antes, se cancela.
 * Con teclado (Enter/Espacio) también hay que mantener la tecla.
 */
export default function HoldButton({ onConfirm, ms = 1400, icon: Icon, children, holdingLabel = 'Mantén pulsado…', className = '', size = 'sm', disabled }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef(null);

  const start = (e) => {
    if (disabled || timer.current) return;
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onConfirm();
    }, ms);
  };
  const stop = () => {
    clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };

  const label = (
    <>
      {Icon && <Icon className="ic" aria-hidden="true" />}
      {children}
    </>
  );
  return (
    <button
      type="button"
      className={`btn btn-danger hold ${size === 'sm' ? 'btn-sm' : ''} ${holding ? 'holding' : ''} ${className}`}
      style={{ '--hold-ms': `${ms}ms` }}
      disabled={disabled}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={start}
      onKeyUp={stop}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="lbl">{label}</span>
      <span className="hold-fill" aria-hidden="true">{holding ? holdingLabel : label}</span>
    </button>
  );
}
