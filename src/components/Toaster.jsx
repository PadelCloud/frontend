import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Check, CloudRain, TriangleAlert } from 'lucide-react';

const ToastContext = createContext(null);
const ICONS = { ok: Check, rain: CloudRain, bad: TriangleAlert };
const DURATION = 3800;
const MAX = 3;

function Toast({ toast, onDone }) {
  const [mounted, setMounted] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const a = requestAnimationFrame(() => requestAnimationFrame(() => setMounted(true)));
    const t1 = setTimeout(() => setLeaving(true), DURATION);
    const t2 = setTimeout(() => done.current(), DURATION + 220);
    return () => {
      cancelAnimationFrame(a);
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);
  const Icon = ICONS[toast.kind] || Check;
  return (
    <div className="toast" role="status" data-mounted={mounted} data-leaving={leaving}>
      <span className={`tic ${toast.kind}`}>
        <Icon className="ic" aria-hidden="true" />
      </span>
      <div className="grow">
        <b>{toast.title}</b>
        {toast.sub && <small>{toast.sub}</small>}
      </div>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const seq = useRef(0);
  const remove = useCallback((id) => setToasts((ts) => ts.filter((t) => t.id !== id)), []);
  /** toast('Pista publicada', 'Ya la ven los jugadores', 'ok' | 'rain' | 'bad') */
  const toast = useCallback((title, sub = '', kind = 'ok') => {
    seq.current += 1;
    const id = seq.current;
    setToasts((ts) => [{ id, title, sub, kind }, ...ts].slice(0, MAX));
  }, []);
  const value = useMemo(() => ({ toast }), [toast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toaster" aria-live="polite">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onDone={() => remove(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>');
  return ctx.toast;
}
