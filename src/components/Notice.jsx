import { Info } from 'lucide-react';

/** Aviso en línea. kind: quiet | rain | warn | bad | ok */
export default function Notice({ kind = 'quiet', icon: Icon = Info, children, className = '' }) {
  return (
    <div className={`notice notice-${kind} ${className}`} role={kind === 'bad' ? 'alert' : undefined}>
      <Icon className="ic" aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}
