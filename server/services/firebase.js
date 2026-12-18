import 'dotenv/config';
import { getApps, initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore as getAdminFirestore } from 'firebase-admin/firestore';

let firestoreDb = null;
let adminAuth = null;
let firebaseReady = false;

function initFirebaseAdmin() {
  if (getApps().length > 0) {
    firebaseReady = true;
    adminAuth = getAuth();
    firestoreDb = getAdminFirestore();
    return;
  }

  try {
    const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (rawJson && rawJson.trim().startsWith('{')) {
      const parsed = JSON.parse(rawJson);
      initializeApp({ credential: cert(parsed) });
      adminAuth = getAuth();
      firestoreDb = getAdminFirestore();
      firebaseReady = true;
      console.log(`Firebase Admin initialized for project: ${parsed.project_id}`);
      return;
    }

    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (projectId && clientEmail && privateKey) {
      initializeApp({
        credential: cert({ projectId, clientEmail, privateKey })
      });
      adminAuth = getAuth();
      firestoreDb = getAdminFirestore();
      firebaseReady = true;
      console.log(`Firebase Admin initialized for project: ${projectId}`);
    }
  } catch (err) {
    console.warn('[Firebase Admin] Disabled or invalid credentials, running with SQLite persistence:', err.message);
  }
}

initFirebaseAdmin();

export function isFirebaseAdminEnabled() {
  return firebaseReady;
}

export function getFirestore() {
  return firestoreDb;
}

export async function verifyFirebaseIdToken(idToken) {
  if (!firebaseReady || !adminAuth || !idToken) return null;
  return adminAuth.verifyIdToken(idToken);
}

/** Asynchronously mirror a document to Cloud Firestore when Firebase Admin is configured. */
export async function syncFirestoreDoc(collectionName, docId, payload) {
  if (!firestoreDb || !docId) return;
  try {
    await firestoreDb
      .collection(collectionName)
      .doc(String(docId))
      .set({ ...payload, syncedAt: new Date().toISOString() }, { merge: true });
  } catch (err) {
    console.warn(`[Firestore Sync] ${collectionName}/${docId}:`, err.message);
  }
}
