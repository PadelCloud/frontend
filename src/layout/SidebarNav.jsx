import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';

/** Navegación lateral con un indicador que se desliza hasta la entrada activa */
export default function SidebarNav({ items, active }) {
  const nav = useRef(null);
  const thumb = useRef(null);
  const placed = useRef(false);

  useLayoutEffect(() => {
    const t = thumb.current;
    const link = nav.current?.querySelectorAll('a')[active];
    if (!t) return;
    if (!link) {
      t.style.opacity = 0;
      return;
    }
    if (!placed.current) t.style.transition = 'none';
    t.style.transform = `translateY(${link.offsetTop}px)`;
    t.style.opacity = 1;
    if (!placed.current) {
      void t.offsetWidth;
      t.style.transition = '';
      placed.current = true;
    }
  }, [active, items]);

  return (
    <nav className="nav" ref={nav} aria-label="Navegación principal">
      <span ref={thumb} className="nav-thumb" style={{ opacity: 0 }} />
      {items.map((item, i) => (
        <Link key={item.to} to={item.to} aria-current={i === active ? 'page' : undefined}>
          <item.icon className="ic" aria-hidden="true" />
          <span>{item.label}</span>
          <span className="dot" />
        </Link>
      ))}
    </nav>
  );
}
