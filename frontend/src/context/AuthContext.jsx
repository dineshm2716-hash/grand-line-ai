import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi, userApi } from '../services/endpoints';
import { TOKEN_KEY } from '../services/api';

const AuthContext = createContext(null);

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(readToken()));

  const clear = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
    setUser(null);
  }, []);

  // Restore session
  useEffect(() => {
    if (!readToken()) return;
    userApi
      .me()
      .then(setUser)
      .catch(() => clear())
      .finally(() => setLoading(false));
  }, [clear]);

  // Interceptor tells us the token expired
  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const finishAuth = useCallback((res) => {
    try {
      localStorage.setItem(TOKEN_KEY, res.token);
    } catch {
      /* ignore */
    }
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback((email, password) => authApi.login({ email, password }).then(finishAuth), [finishAuth]);
  const register = useCallback(
    (fullName, email, password) => authApi.register({ fullName, email, password }).then(finishAuth),
    [finishAuth]
  );

  const value = useMemo(
    () => ({ user, loading, login, register, logout: clear, setUser }),
    [user, loading, login, register, clear]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
