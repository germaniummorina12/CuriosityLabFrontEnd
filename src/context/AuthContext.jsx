import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { authApi } from '../api/auth';

const AuthContext = createContext(null);
const STORAGE_KEY = 'cl_auth';

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStored);

  const login = useCallback(async (email, password, captchaToken) => {
    const result = await authApi.login(email, password, captchaToken);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    setSession(result);
    return result;
  }, []);

  const register = useCallback((body) => authApi.register(body), []);

  const logout = useCallback(async () => {
    try {
      // Requires a token; skip the call if the session already looks gone.
      if (session) await authApi.logout();
    } finally {
      localStorage.removeItem(STORAGE_KEY);
      setSession(null);
    }
  }, [session]);

  const value = useMemo(
    () => ({
      user: session,
      isAuthenticated: !!session?.accessToken,
      isAdmin: !!session?.roles?.includes('Admin'),
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
