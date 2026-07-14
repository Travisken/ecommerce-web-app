// Server-only Firebase Admin SDK — used inside app/api/** route handlers.
// Never import this file from a "use client" component.
//
// Initialization is lazy (deferred to first use inside a request) rather than
// eager at module load. This matters for Next.js: during `next build`, route
// modules are imported to collect page data, and an eager `initializeApp()`
// would throw if build-time env vars aren't set to real credentials yet —
// even though the actual server only needs them at runtime.
import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { getAuth, type Auth } from "firebase-admin/auth";

let _app: App | null = null;
let _db: Firestore | null = null;
let _auth: Auth | null = null;

function getAdminApp(): App {
  if (_app) return _app;
  if (getApps().length) {
    _app = getApps()[0];
    return _app;
  }

  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

  _app = initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey,
    }),
  });
  return _app;
}

/** Lazily-initialized Firestore Admin instance. Call inside a request handler, not at module scope. */
export function getAdminDb(): Firestore {
  if (!_db) _db = getFirestore(getAdminApp());
  return _db;
}

/** Lazily-initialized Auth Admin instance. Call inside a request handler, not at module scope. */
export function getAdminAuth(): Auth {
  if (!_auth) _auth = getAuth(getAdminApp());
  return _auth;
}

// Convenience proxies so existing call sites (`adminDb.collection(...)`,
// `adminAuth.verifyIdToken(...)`) keep working without every call site
// switching to getAdminDb()/getAdminAuth() — the underlying app still isn't
// touched until a property is actually accessed at request time.
export const adminDb: Firestore = new Proxy({} as Firestore, {
  get(_target, prop) {
    const db = getAdminDb();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const value = (db as any)[prop];
    return typeof value === "function" ? value.bind(db) : value;
  },
});

export const adminAuth: Auth = new Proxy({} as Auth, {
  get(_target, prop) {
    const auth = getAdminAuth();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const value = (auth as any)[prop];
    return typeof value === "function" ? value.bind(auth) : value;
  },
});

/** Verifies a Firebase ID token sent from the client (Authorization: Bearer <token>). */
export async function verifyIdToken(authHeader: string | null) {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  try {
    return await getAdminAuth().verifyIdToken(token);
  } catch {
    return null;
  }
}

/**
 * Verifies the request is from a signed-in user with the `admin` custom claim.
 * Grant the claim via `scripts/setAdmin.mjs`. Returns the decoded token or null.
 */
export async function requireAdmin(authHeader: string | null) {
  const decoded = await verifyIdToken(authHeader);
  if (!decoded || decoded.admin !== true) return null;
  return decoded;
}
