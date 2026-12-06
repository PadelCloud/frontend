import { Link } from 'react-router';

/** Barra de pestañas inferior (móvil) con indicador amarillo deslizante */
export default function TabBar({ items, active }) {
  if (!items.length) return null;
  return (
    <nav className="tabbar" aria-label="Navegación" style={{ '--tabs': items.length }}>
      <span className="tab-thumb" style={{ transform: `translateX(${Math.max(active, 0) * 100}%)`, opacity: active < 0 ? 0 : 1 }} />
      {items.map((item, i) => (
        <Link key={item.to} to={item.to} aria-current={i === active ? 'page' : undefined}>
          <item.icon className="ic" aria-hidden="true" />
          <span>{item.tabLabel || item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
