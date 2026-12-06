import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ejecuta una función asíncrona (normalmente una llamada a la API) y expone su estado.
 *   const { data, error, loading, reload, setData } = useAsync(() => clubesApi.get(id), [id]);
 */
export default function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true });
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  const seq = useRef(0);

  const run = useCallback(async () => {
    seq.current += 1;
    const my = seq.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fnRef.current();
      if (my === seq.current) setState({ data, error: null, loading: false });
    } catch (error) {
      if (my === seq.current) setState((s) => ({ ...s, error, loading: false }));
    }
  }, []);

  /* eslint-disable react-hooks/exhaustive-deps -- las dependencias las decide quien llama */
  useEffect(() => {
    run();
  }, deps);
  /* eslint-enable react-hooks/exhaustive-deps */

  const setData = useCallback((updater) => setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), []);
  return { ...state, reload: run, setData };
}
