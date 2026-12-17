import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch, getStoredToken, setStoredToken } from '../utils/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      if (!getStoredToken()) {
        // Still try cookie-based session check silently
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (!res.ok) {
          setUser(null);
          return null;
        }
        const data = await res.json();
        setUser(data.user);
        return data.user;
      }
      const data = await apiFetch('/api/auth/me');
      setUser(data.user);
      return data.user;
    } catch {
      setStoredToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const signUp = async (payload) => {
    const data = await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signIn = async (payload) => {
    const data = await apiFetch('/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signOut = async () => {
    try {
      await apiFetch('/api/auth/signout', { method: 'POST' });
    } catch {
      // ignore signout error
    }
    setStoredToken(null);
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const data = await apiFetch('/api/auth/me', {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    setUser(data.user);
    return data.user;
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: Boolean(user), signUp, signIn, signOut, refreshUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
