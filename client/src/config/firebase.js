import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

export function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.authDomain);
}

let app = null;
let auth = null;
let db = null;
let googleProvider = null;

if (isFirebaseConfigured()) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
}

export { app as firebaseApp, auth as firebaseAuth, db as firestoreDb, googleProvider };

export async function syncClientFirestoreProfile(uid, profile) {
  if (!db || !uid) return;
  try {
    await setDoc(
      doc(db, 'users', String(uid)),
      {
        uid: String(uid),
        fullName: profile.full_name,
        email: profile.email,
        phone: profile.phone || '',
        stylePreference: profile.style_preference || 'Modern Minimalist',
        tier: profile.tier || 'Atelier Bronze',
        loyaltyPoints: profile.loyalty_points ?? 250,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  } catch {
    // Firestore rule or offline tolerance; backend Admin SDK also syncs
  }
}
