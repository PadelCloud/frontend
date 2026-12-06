import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/**
 * Panel lateral (abajo en móvil). Se cierra con Escape o pulsando fuera.
 * Monta el contenido al abrir y lo desmonta al terminar la animación de salida.
 */
export default function Drawer({ open, onClose, title, children, footer }) {
  const [rendered, setRendered] = useState(open);
  const [entered, setEntered] = useState(false);
  const panel = useRef(null);
  const lastFocus = useRef(null);

  // Se monta al abrir (estado derivado durante el render) y se desmonta al acabar la salida
  if (open && !rendered) setRendered(true);

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
      return () => cancelAnimationFrame(id);
    }
    if (!rendered) return undefined;
    lastFocus.current?.focus?.({ preventScroll: true });
    const id = setTimeout(() => {
      setRendered(false);
      setEntered(false);
    }, 280);
    return () => clearTimeout(id);
  }, [open, rendered]);

  const visible = open && entered;

  useEffect(() => {
    if (!visible) return undefined;
    const t = setTimeout(() => panel.current?.querySelector('.icon-btn')?.focus({ preventScroll: true }), 120);
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener('keydown', onKey);
    };
  }, [visible, onClose]);

  if (!rendered) return null;
  return createPortal(
    <>
      <div className={`scrim ${visible ? 'open' : ''}`} onClick={onClose} />
      <aside ref={panel} className={`drawer ${visible ? 'open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div className="drawer-head">
          <h2 className="h2" id="drawer-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
            <X className="ic" aria-hidden="true" />
          </button>
        </div>
        <div className="drawer-body">{children}</div>
        {footer && <div className="drawer-foot">{footer}</div>}
      </aside>
    </>,
    document.body,
  );
}
