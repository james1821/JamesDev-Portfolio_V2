import { cert, getApps, initializeApp, type App } from 'firebase-admin/app'
import { getAuth, type Auth } from 'firebase-admin/auth'
import { getFirestore, type Firestore } from 'firebase-admin/firestore'

let firestore: Firestore | null = null
let auth: Auth | null = null

/** Shared admin app, or null when service-account credentials are absent. */
function adminApp(): App | null {
  const config = useRuntimeConfig()
  const projectId = config.firebaseProjectId
  const clientEmail = config.firebaseClientEmail
  // Most dashboards store the PEM with escaped newlines.
  const privateKey = config.firebasePrivateKey?.replace(/\\n/g, '\n')

  if (!projectId || !clientEmail || !privateKey) return null

  return getApps()[0] ?? initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
    projectId,
  })
}

/**
 * Returns a Firestore instance, or null when service-account credentials are
 * absent. Returning null (rather than throwing) lets the content API fall back
 * to the bundled seed data so the site still builds on a fresh clone.
 */
export function useFirestore(): Firestore | null {
  if (firestore) return firestore

  const app = adminApp()
  if (!app) return null

  firestore = getFirestore(app)
  firestore.settings({ ignoreUndefinedProperties: true })
  return firestore
}

/**
 * Admin Auth, or null without credentials. Used to verify the caller really is
 * the signed-in admin before handing out anything privileged.
 */
export function useAdminAuth(): Auth | null {
  if (auth) return auth

  const app = adminApp()
  if (!app) return null

  auth = getAuth(app)
  return auth
}
