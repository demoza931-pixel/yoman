import assert from 'node:assert/strict'
import { createECDH, createPublicKey, randomBytes, verify } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { beforeEach, test } from 'node:test'
import worker, { Timer } from './src/index.js'
import { parse, payload, validSub, VAPID_PUBLIC } from './src/lib.js'
import { vapid } from './src/push.js'
const ece = createRequire(import.meta.url)('http_ece')
const M = 60_000, KEY = 'a'.repeat(64), ORIGIN = 'https://app.test'

const phone = (id, host = 'web.push.apple.com') => {
  const dh = createECDH('prime256v1'); dh.generateKeys(); const auth = randomBytes(16)
  return { dh, auth, sub: { id, endpoint: `https://${host}/${id}`, keys: { p256dh: dh.getPublicKey('base64url'), auth: auth.toString('base64url') } } }
}
const PRIV = readFileSync(new URL('.dev.vars', import.meta.url), 'utf8').split('=')[1].trim()
const env = { ORIGIN, VAPID_PRIVATE_KEY: PRIV }
let data, alarmAt, timer, calls, status
const storage = {
  get: async (k) => structuredClone(data.get(k)), put: async (k, v) => void data.set(k, structuredClone(v)), delete: async (k) => data.delete(k),
  setAlarm: async (t) => void (alarmAt = t), deleteAlarm: async () => void (alarmAt = null),
}
const fireAlarm = async () => { const real = Date.now, t = alarmAt; alarmAt = null; Date.now = () => t; try { await timer.alarm() } finally { Date.now = real } }
beforeEach(() => {
  data = new Map(); alarmAt = null; calls = []; status = () => 201; timer = new Timer({ storage }, env)
  globalThis.fetch = async (url, o) => { calls.push([url, o]); const s = status(url); if (s === 'throw') throw new Error('net'); return new Response(null, { status: s }) }
  env.TIMER = { idFromName: (n) => n, get: () => ({ fetch: (u, o) => timer.fetch(new Request(u, o)) }) }
})
const post = (body, origin = ORIGIN) => worker.fetch(new Request('https://w/', { method: 'POST', headers: { Origin: origin }, body: JSON.stringify({ key: KEY, ...body }) }), env)

test('feed alert: right time, both phones, readable by the phone', async () => {
  const a = phone('p1'), b = phone('p2', 'fcm.googleapis.com'), t = Date.now()
  assert.equal((await post({ kind: 'feed', delay: 15 * M, feed: 1, side: 'R', subs: [a.sub, b.sub] })).status, 200)
  assert.ok(Math.abs(alarmAt - t - 15 * M) < 500)
  await fireAlarm(); assert.equal(calls.length, 2)
  for (const p of [a, b]) {
    const [, o] = calls.find((c) => c[0] === p.sub.endpoint)
    const text = ece.decrypt(Buffer.from(o.body), { version: 'aes128gcm', privateKey: p.dh, authSecret: p.auth.toString('base64url') }).toString()
    assert.equal(JSON.parse(text).body, 'ההנקה עברה 15 דקות, ימין')
  }
})
test('once per feed, new feed alerts again', async () => {
  const subs = [phone('p1').sub], j = { kind: 'feed', delay: 0, feed: 1, side: 'L', subs }
  await post(j); await fireAlarm(); await post(j); assert.equal(alarmAt, null)
  await post({ ...j, feed: 2 }); await fireAlarm(); assert.equal(calls.length, 2)
})
test('finish or pause cancels, but keeps a pending test', async () => {
  const subs = [phone('p1').sub]
  await post({ kind: 'feed', delay: 5 * M, feed: 1, subs }); await post({ kind: 'test', delay: 20_000, subs }); await post({ kind: 'feed', delay: null })
  await fireAlarm(); assert.equal(calls.length, 1); assert.equal(alarmAt, null)
})
test('test alert first, feed still scheduled', async () => {
  const subs = [phone('p1').sub]
  await post({ kind: 'feed', delay: 5 * M, feed: 1, subs }); await post({ kind: 'test', delay: 20_000, subs })
  await fireAlarm(); assert.equal(calls.length, 1); assert.ok(alarmAt > Date.now()); await fireAlarm(); assert.equal(calls.length, 2)
})
test('sleep reminder: own timer, once per feed, cancelled by sleep, no name sent', async () => {
  const subs = [phone('p1').sub], nap = { kind: 'nap', delay: 5 * M, feed: 7, subs }
  await post({ kind: 'feed', delay: 10 * M, feed: 7, subs }); await post(nap); await fireAlarm()
  assert.equal(calls.length, 1); assert.ok(data.has('feed')); assert.match(payload('nap').body, /^\{name\} נרדמה/)
  await post(nap); assert.ok(!data.has('nap')); await post({ kind: 'feed', delay: null })
  await post({ ...nap, feed: 8 }); await post({ kind: 'nap', delay: null }); assert.equal(alarmAt, null)
  assert.equal((await post({ ...nap, feed: undefined })).status, 400)
})
test('dead address is reported once', async () => {
  status = () => 410; await post({ kind: 'test', delay: 0, subs: [phone('p1').sub] }); await fireAlarm(); assert.equal(calls.length, 1)
  assert.deepEqual((await (await post({ kind: 'feed', delay: null })).json()).gone, ['p1'])
  assert.deepEqual((await (await post({ kind: 'feed', delay: null })).json()).gone, [])
})
test('retries once after a failure', async () => { let n = 0; status = () => (n++ ? 201 : 'throw'); await post({ kind: 'test', delay: 0, subs: [phone('p1').sub] }); await fireAlarm(); assert.equal(calls.length, 2) })
test('refuses other sites and bad input', async () => {
  const s = phone('p1').sub
  assert.equal((await post({ kind: 'test', delay: 0, subs: [s] }, 'https://evil.test')).status, 403)
  assert.equal((await post({ kind: 'test', delay: 0, subs: [s], key: 'x' })).status, 400)
  assert.equal((await post({ kind: 'feed', delay: 99 * M, feed: 1, subs: [s] })).status, 400)
  assert.equal(parse('x'), null); assert.equal(parse('null'), null)
  for (const endpoint of ['http://fcm.googleapis.com/x', 'https://evil.com/fcm.googleapis.com', 'https://fcm.googleapis.com.evil.com/', 'https://169.254.169.254/']) assert.ok(!validSub({ ...s, endpoint }))
})
test('the saved private key matches the public key', async () => {
  const d = createECDH('prime256v1'); d.setPrivateKey(Buffer.from(PRIV, 'base64url')); assert.ok(d.getPublicKey('base64url') === VAPID_PUBLIC, 'key mismatch')
  const jwt = (await vapid('https://web.push.apple.com/x', VAPID_PUBLIC, PRIV)).match(/t=([^,]+)/)[1], [h, p, sig] = jwt.split('.'), raw = Buffer.from(VAPID_PUBLIC, 'base64url')
  const key = createPublicKey({ format: 'jwk', key: { kty: 'EC', crv: 'P-256', x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') } })
  assert.ok(verify('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }, Buffer.from(sig, 'base64url')))
  assert.equal(JSON.parse(Buffer.from(p, 'base64url')).aud, 'https://web.push.apple.com')
})
