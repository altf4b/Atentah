import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService.js';

const AuthContext = createContext(null);

/**
 * Guarda o estado de autenticação da aplicação.
 * A sessão vive no cookie HttpOnly: o frontend nunca manipula o token.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // "loading" evita mostrar a página protegida antes de saber se há sessão
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      const data = await authService.me();
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Se qualquer requisição receber 401, a sessão cai e o usuário volta ao login
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);
    window.addEventListener('atentah:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('atentah:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, loading, isAuthenticated: Boolean(user), login, register, logout, refresh: loadSession }),
    [user, loading, login, register, logout, loadSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  return context;
}
