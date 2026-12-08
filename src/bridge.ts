// Connects the design-v9 UI (public/app-ui.js, plain script) to the synced data layer.
// The UI reads and writes only through window.Store.
import { firebaseConfigured, signInWithGoogle, signOut } from './firebase'
import * as store from './store'

declare global {
  interface Window {
    Store: unknown
  }
}

// Ask the browser not to evict local data (important for iOS PWAs).
void navigator.storage?.persist?.()

window.Store = { ...store, firebaseConfigured, signInWithGoogle, signOut }
if (firebaseConfigured) store.initStore()
window.dispatchEvent(new Event('store-ready'))
