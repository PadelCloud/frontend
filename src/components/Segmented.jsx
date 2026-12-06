import { useLayoutEffect, useRef } from 'react';

/**
 * Control segmentado con indicador deslizante.
 * options: [{ value, label }] · value · onChange(value)
 */
export default function Segmented({ options, value, onChange, label, block, className = '' }) {
  const root = useRef(null);
  const thumb = useRef(null);
  const placed = useRef(false);

  useLayoutEffect(() => {
    const on = root.current?.querySelector('button[aria-pressed="true"]');
    const t = thumb.current;
    if (!on || !t) return;
    if (!placed.current) t.style.transition = 'none';
    t.style.width = `${on.offsetWidth}px`;
    t.style.transform = `translateX(${on.offsetLeft}px)`;
    if (!placed.current) {
      void t.offsetWidth;
      t.style.transition = '';
      placed.current = true;
    }
  });

  return (
    <div ref={root} className={`seg ${block ? 'block' : ''} ${className}`} role="group" aria-label={label}>
      <span ref={thumb} className="thumb" />
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
