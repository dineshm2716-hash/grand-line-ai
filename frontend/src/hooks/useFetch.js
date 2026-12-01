import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../services/api';

/** Loads data on mount (and whenever `deps` change). Returns { data, setData, loading, error, reload }. */
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const reqId = useRef(0);

  const reload = useCallback(() => {
    const id = ++reqId.current;
    setLoading(true);
    setError('');
    return fetcherRef
      .current()
      .then((d) => {
        if (id === reqId.current) setData(d);
      })
      .catch((e) => {
        if (id === reqId.current) setError(getErrorMessage(e));
      })
      .finally(() => {
        if (id === reqId.current) setLoading(false);
      });
  }, []);

  useEffect(() => {
    reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, setData, loading, error, reload };
}
