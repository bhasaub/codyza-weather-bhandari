'use client';
import { useEffect, useState } from 'react';
import { fetchJson } from '../lib/client-api';
import { coordinatesFromSearch, validSearch } from '../lib/locations';
import type { Place } from '../lib/types';

export function useLocationSearch(query: string) {
  const [state, setState] = useState<{query: string; results: Place[]; error: string}>({query: '', results: [], error: ''});
  useEffect(() => {
    if (!validSearch(query) || coordinatesFromSearch(query)) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const results = await fetchJson<Place[]>('/api/search?q=' + encodeURIComponent(query), controller.signal);
        if (!controller.signal.aborted) setState({query, results, error: results.length ? '' : 'No matching locations'});
      } catch {
        if (!controller.signal.aborted) setState({query, results: [], error: 'Search unavailable'});
      }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query]);
  return query === state.query ? state : { results: [], error: '' };
}
