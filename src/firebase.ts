import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut as fbSignOut } from 'firebase/auth'
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from 'firebase/firestore'

const env = import.meta.env

/** True once the Firebase keys were put in .env.local (see docs/הקמת-Firebase.md). */
export const firebaseConfigured = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID)

// When served from Firebase Hosting, use the app's own domain for sign-in.
// This keeps Google sign-in working inside an installed iPhone PWA.
const host = typeof location !== 'undefined' ? location.hostname : ''
const onFirebaseHosting = host.endsWith('.web.app') || host.endsWith('.firebaseapp.com')

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY ?? 'missing',
  authDomain: onFirebaseHosting ? host : env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? 'missing',
  appId: env.VITE_FIREBASE_APP_ID,
})

export const auth = getAuth(app)

// Offline-first: writes apply locally at once and sync when the connection returns.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  ignoreUndefinedProperties: true,
})

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  try {
    await signInWithPopup(auth, provider)
  } catch (e) {
    const code = (e as { code?: string }).code
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
      await signInWithRedirect(auth, provider)
    } else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
      throw e
    }
  }
}

export const signOut = () => fbSignOut(auth)
