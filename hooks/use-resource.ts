'use client';
import { useEffect, useState } from 'react';
import { fetchJson } from '../lib/client-api';

export function useResource<T>(url: string, interval: number) {
  const [state, setState] = useState<{ key: string; data: T | null; error: string; loading: boolean }>({key: '', data: null, error: '', loading: true});
  const [revision, setRevision] = useState(0);
  const key = `${url}#${revision}`;
  useEffect(() => {
    const controller = new AbortController();
    let busy = false;
    async function load() {
      if (busy) return;
      busy = true;
      try {
        const data = await fetchJson<T>(url, controller.signal);
        if (!controller.signal.aborted) setState({key, data, error: '', loading: false});
      } catch (error) {
        if (!controller.signal.aborted) setState(previous => ({key, data: previous.key === key ? previous.data : null, error: error instanceof Error ? error.message : 'Request failed', loading: false}));
      } finally { busy = false; }
    }
    void load();
    const timer = setInterval(load, interval);
    return () => { controller.abort(); clearInterval(timer); };
  }, [url, interval, key]);
  const current = state.key === key ? state : { data: null, error: '', loading: true };
  return { ...current, retry: () => setRevision(value => value + 1) };
}
