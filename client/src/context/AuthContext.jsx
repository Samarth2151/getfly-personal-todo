import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axios.js';

const AuthContext = createContext(null);
const TOKEN_KEY = 'getfly_todo_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY));
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const handleExpiredAuth = () => {
      if (!active) return;
      setUser(null);
      setToken(null);
      setAuthLoading(false);
    };

    window.addEventListener('getfly:auth-expired', handleExpiredAuth);

    async function hydrateUser() {
      const storedToken = window.localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        if (active) {
          setUser(null);
          setToken(null);
          setAuthLoading(false);
        }
        return;
      }

      setToken(storedToken);
      try {
        const { data } = await api.get('/auth/me');
        if (active) setUser(data.user);
      } catch {
        window.localStorage.removeItem(TOKEN_KEY);
        if (active) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (active) setAuthLoading(false);
      }
    }

    hydrateUser();
    return () => {
      active = false;
      window.removeEventListener('getfly:auth-expired', handleExpiredAuth);
    };
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    window.localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    window.localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const { data } = await api.put('/auth/profile', payload);
    setUser(data.user);
    return data.user;
  }, []);

  const changePassword = useCallback(async (payload) => {
    const { data } = await api.put('/auth/password', payload);
    return data;
  }, []);

  const value = useMemo(
    () => ({ user, token, authLoading, login, register, logout, updateProfile, changePassword }),
    [user, token, authLoading, login, register, logout, updateProfile, changePassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
}
