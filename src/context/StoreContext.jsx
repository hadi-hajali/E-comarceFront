import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = async () => {
    try {
      setError(null);
      const { data } = await api.get('/store');
      setStore(data.data);
    } catch (caught) {
      setError(caught);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);
  const value = useMemo(() => ({ store, loading, error, refresh }), [store, loading, error]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
