import { forwardRef } from 'react';

/**
 * Botón base. variant: court | ball | ghost | quiet | danger | (vacío = tinta).
 * `loading` muestra un spinner y bloquea el botón sin apagarlo (no parece deshabilitado).
 */
const Button = forwardRef(function Button(
  { variant = '', size, block, loading, icon: Icon, children, className = '', type = 'button', ...rest },
  ref,
) {
  const cls = ['btn', variant && `btn-${variant}`, size === 'sm' && 'btn-sm', block && 'btn-block', loading && 'busy', className]
    .filter(Boolean)
    .join(' ');
  return (
    <button ref={ref} type={type} className={cls} aria-busy={loading || undefined} {...rest}>
      <span className="lbl" key={loading ? 'loading' : 'idle'}>
        {loading ? <span className="spin" aria-hidden="true" /> : Icon && <Icon className="ic" aria-hidden="true" />}
        {children}
      </span>
    </button>
  );
});

export default Button;
