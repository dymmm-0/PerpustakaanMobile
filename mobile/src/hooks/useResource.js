import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export default function useResource(loader) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const loaderRef = useRef(loader);
  const hasLoaded = useRef(false);
  const active = useRef(true);
  loaderRef.current = loader;

  const run = useCallback(async (mode = 'focus') => {
    if (mode === 'refresh') setRefreshing(true);
    else if (!hasLoaded.current) setLoading(true);
    setError('');

    try {
      const result = await loaderRef.current();
      if (active.current) {
        setData(result);
        hasLoaded.current = true;
      }
    } catch (err) {
      if (active.current) setError(err.message || 'Gagal memuat data.');
    } finally {
      if (active.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      active.current = true;
      run();
      return () => {
        active.current = false;
      };
    }, [run])
  );

  return {
    data,
    loading,
    refreshing,
    error,
    reload: () => run('refresh'),
    refetch: () => run('silent'),
  };
}