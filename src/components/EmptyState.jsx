/** Estado vacío con icono, texto y acciones opcionales */
export default function EmptyState({ icon: Icon, title, children, actions }) {
  return (
    <div className="empty-state">
      {Icon && <Icon className="ic" aria-hidden="true" />}
      <b>{title}</b>
      {children && <p className="small muted">{children}</p>}
      {actions && <div className="actions">{actions}</div>}
    </div>
  );
}
