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

  const persistSession = useCallback((result) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
    setSession(result);
    return result;
  }, []);

  // When the account has 2FA enabled, this resolves to { twoFactorRequired: true, email }
  // instead of a session — the caller must follow up with loginWith2Fa/loginWithRecoveryCode.
  const login = useCallback(
    async (email, password, captchaToken) => {
      const result = await authApi.login(email, password, captchaToken);
      if (result.twoFactorRequired) return result;
      return persistSession(result);
    },
    [persistSession],
  );

  const loginWith2Fa = useCallback(
    async (email, code) => persistSession(await authApi.loginWith2Fa(email, code)),
    [persistSession],
  );

  const loginWithRecoveryCode = useCallback(
    async (email, recoveryCode) => persistSession(await authApi.loginWithRecoveryCode(email, recoveryCode)),
    [persistSession],
  );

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
      loginWith2Fa,
      loginWithRecoveryCode,
      register,
      logout,
    }),
    [session, login, loginWith2Fa, loginWithRecoveryCode, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
