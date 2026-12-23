// Web Push with WebCrypto only: payload encryption (RFC 8291, aes128gcm) and VAPID (RFC 8292).
const enc = new TextEncoder()
export const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
export const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let i = 0
  for (const p of parts) { out.set(p, i); i += p.length }
  return out
}
async function hkdf(salt, ikm, info, len) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, len * 8))
}

export async function encrypt(text, keys) {
  const theirs = unb64(keys.p256dh), ecdh = { name: 'ECDH', namedCurve: 'P-256' }
  const pair = await crypto.subtle.generateKey(ecdh, true, ['deriveBits'])
  const ours = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))
  const pub = await crypto.subtle.importKey('raw', theirs, ecdh, false, [])
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, pair.privateKey, 256))
  const ikm = await hkdf(unb64(keys.auth), shared, join(enc.encode('WebPush: info\0'), theirs, ours), 32)
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16)
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12)
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt'])
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(enc.encode(text), new Uint8Array([2]))))
  return join(salt, new Uint8Array([0, 0, 16, 0, ours.length]), ours, data) // record size 4096
}

export async function vapid(endpoint, publicKey, privateKey, now = Date.now()) {
  const p = unb64(publicKey), alg = { name: 'ECDSA', namedCurve: 'P-256' }
  const jwk = { kty: 'EC', crv: 'P-256', x: b64(p.slice(1, 33)), y: b64(p.slice(33, 65)), d: privateKey.trim() }
  const key = await crypto.subtle.importKey('jwk', jwk, alg, false, ['sign'])
  const part = (o) => b64(enc.encode(JSON.stringify(o)))
  const body = part({ typ: 'JWT', alg: 'ES256' }) + '.' +
    part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: 'https://demoza931-pixel.github.io/yoman/' })
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(body))
  return `vapid t=${body}.${b64(sig)}, k=${publicKey}`
}

/** Returns the push service's HTTP status. */
export async function sendPush(sub, payload, publicKey, privateKey) {
  const res = await fetch(sub.endpoint, {
    method: 'POST',
    redirect: 'manual',
    signal: AbortSignal.timeout(10_000),
    headers: { TTL: '600', Urgency: 'high', 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', Authorization: await vapid(sub.endpoint, publicKey, privateKey) },
    body: await encrypt(JSON.stringify(payload), sub.keys),
  })
  await res.body?.cancel()
  return res.status
}
