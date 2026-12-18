import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '../services/api';

const STORAGE_KEY = '@perpustakaan/session';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(async () => {
    setAuthToken(null);
    setToken(null);
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;

    (async () => {
      let session = null;
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        session = raw ? JSON.parse(raw) : null;
      } catch {
        await AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
      }

      if (session?.token) {
        setAuthToken(session.token);
        if (mounted) {
          setToken(session.token);
          setUser(session.user || null);
        }
      }

      if (mounted) setLoading(false);

      if (session?.token) {
        try {
          const me = await api.me();
          if (!mounted) return;
          setUser(me);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token: session.token, user: me }));
        } catch (error) {
          if (error.status === 401 && mounted) {
            await clearSession();
          }
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [clearSession]);

  const login = useCallback(async (email, password) => {
    const data = await api.login({ email, password });
    setAuthToken(data.token);
    setToken(data.token);
    setUser(data.user);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return data.user;
  }, []);

  const register = useCallback(async (payload) => api.register(payload), []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Logout lokal tetap harus berhasil saat offline.
    } finally {
      await clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (payload) => {
    const updated = await api.updateProfile(payload);
    setUser(updated);
    if (token) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user: updated }));
    }
    return updated;
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth harus dipakai di dalam AuthProvider.');
  return context;
}