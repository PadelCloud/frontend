import { useId } from 'react';

/** Etiqueta + control + error/ayuda. El control recibe id y aria-invalid. */
export default function Field({ label, error, help, children, className = '' }) {
  const id = useId();
  const control = typeof children === 'function' ? children({ id, 'aria-invalid': error ? true : undefined }) : children;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {control}
      {error ? <span className="err" role="alert">{error}</span> : help && <span className="help">{help}</span>}
    </div>
  );
}
