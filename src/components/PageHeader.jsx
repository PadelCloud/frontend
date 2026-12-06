/** Cabecera de página: título grande, descripción y acciones a la derecha */
export default function PageHeader({ title, children, actions }) {
  return (
    <header className="page-head">
      <div>
        <h1 className="display h1">{title}</h1>
        {children && <p>{children}</p>}
      </div>
      {actions && <div className="actions">{actions}</div>}
    </header>
  );
}
