import { useEffect, useState } from 'react';

// Fetches a JSON file once. Returns { data, error, loading } so callers can
// show something other than a blank page when the request fails.
export const useJson = (url) => {
  const [state, setState] = useState({ data: null, error: null, loading: true });

  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`${url}: ${r.status}`);
        return r.json();
      })
      .then(data => { if (!cancelled) setState({ data, error: null, loading: false }); })
      .catch(error => { if (!cancelled) setState({ data: null, error, loading: false }); });
    return () => { cancelled = true; };
  }, [url]);

  return state;
};
