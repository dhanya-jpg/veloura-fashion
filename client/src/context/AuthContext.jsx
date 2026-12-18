import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile as updateFirebaseProfile
} from 'firebase/auth';
import { apiFetch, getStoredToken, setStoredToken } from '../utils/api.js';
import {
  firebaseAuth,
  googleProvider,
  isFirebaseConfigured,
  syncClientFirestoreProfile
} from '../config/firebase.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const firebaseEnabled = isFirebaseConfigured();

  const exchangeFirebaseToken = useCallback(async (firebaseUser, extra = {}) => {
    const idToken = await firebaseUser.getIdToken();
    try {
      const data = await apiFetch('/api/auth/firebase-session', {
        method: 'POST',
        body: JSON.stringify({
          idToken,
          fullName: extra.fullName || firebaseUser.displayName || firebaseUser.email?.split('@')[0],
          phone: extra.phone || '',
          stylePreference: extra.stylePreference || 'Modern Minimalist'
        })
      });
      if (data.token) setStoredToken(data.token);
      setUser(data.user);
      await syncClientFirestoreProfile(firebaseUser.uid, data.user);
      return data.user;
    } catch (err) {
      // If server Admin SDK env isn't added yet, fall back to backend email/password auth if supplied
      if (err.status === 503 && extra.password) {
        const endpoint = extra.isSignUp ? '/api/auth/signup' : '/api/auth/signin';
        const data = await apiFetch(endpoint, {
          method: 'POST',
          body: JSON.stringify({
            fullName: extra.fullName,
            email: firebaseUser.email,
            phone: extra.phone || '',
            password: extra.password,
            stylePreference: extra.stylePreference,
            firebaseUid: firebaseUser.uid
          })
        });
        if (data.token) setStoredToken(data.token);
        setUser(data.user);
        await syncClientFirestoreProfile(firebaseUser.uid, data.user);
        return data.user;
      }
      throw err;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      if (!getStoredToken()) {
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
    if (!firebaseEnabled || !firebaseAuth) return;
    const unsub = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (fbUser && !getStoredToken()) {
        try {
          await exchangeFirebaseToken(fbUser);
        } catch {
          // ignore silent rehydration errors
        }
      }
    });
    return () => unsub();
  }, [firebaseEnabled, refreshUser, exchangeFirebaseToken]);

  const signUp = async (payload) => {
    if (firebaseEnabled && firebaseAuth) {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, payload.email, payload.password);
      if (payload.fullName) {
        await updateFirebaseProfile(cred.user, { displayName: payload.fullName });
      }
      return exchangeFirebaseToken(cred.user, { ...payload, isSignUp: true });
    }

    const data = await apiFetch('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signIn = async (payload) => {
    if (firebaseEnabled && firebaseAuth) {
      const cred = await signInWithEmailAndPassword(firebaseAuth, payload.email, payload.password);
      return exchangeFirebaseToken(cred.user, { ...payload, isSignUp: false });
    }

    const data = await apiFetch('/api/auth/signin', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data.token) setStoredToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const signInWithGoogle = async () => {
    if (!firebaseEnabled || !firebaseAuth || !googleProvider) {
      throw new Error(
        'Google Sign-In requires Firebase Web Config in client/.env (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID). Add your Firebase keys to activate live Google OAuth.'
      );
    }
    const result = await signInWithPopup(firebaseAuth, googleProvider);
    return exchangeFirebaseToken(result.user);
  };

  const sendPasswordReset = async (email) => {
    if (firebaseEnabled && firebaseAuth) {
      await sendPasswordResetEmail(firebaseAuth, email);
      return { ok: true, firebaseResetSent: true, message: 'Password reset link sent to your email via Firebase.' };
    }
    return apiFetch('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  };

  const signOut = async () => {
    try {
      if (firebaseEnabled && firebaseAuth) {
        await firebaseSignOut(firebaseAuth);
      }
    } catch {
      // ignore firebase signout errors
    }
    try {
      await apiFetch('/api/auth/signout', { method: 'POST' });
    } catch {
      // ignore backend signout error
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
    if (firebaseAuth?.currentUser) {
      await syncClientFirestoreProfile(firebaseAuth.currentUser.uid, data.user);
    }
    return data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        firebaseEnabled,
        signUp,
        signIn,
        signInWithGoogle,
        sendPasswordReset,
        signOut,
        refreshUser,
        updateProfile
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
