// Input checks and message texts. Kept apart: Cloudflare allows only handlers as exports of index.js.
export const VAPID_PUBLIC = 'BDSIJDwjN7GdA0z2ssILXeHQ1LTq75bdQG1dQBg7JNETPxF2_bKuD5sxtTSjT8yUvZ19IOpK8lD4y1gmSngwiu0'
const SIDE = { R: 'ימין', L: 'שמאל' }
const MAX_DELAY = 16 * 60_000
// The phones supply the addresses, so only call real push services.
const HOSTS = [/^fcm\.googleapis\.com$/, /^([a-z0-9-]+\.)*push\.apple\.com$/, /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/, /^([a-z0-9-]+\.)*notify\.windows\.com$/]

export function validSub(s) {
  try {
    const u = new URL(s.endpoint)
    return u.protocol === 'https:' && !u.port && HOSTS.some((h) => h.test(u.hostname)) &&
      /^[\w-]{1,20}$/.test(s.id) && /^[\w-]{87}$/.test(s.keys.p256dh) && /^[\w-]{22}$/.test(s.keys.auth)
  } catch {
    return false
  }
}

/** { key, kind: 'feed'|'nap'|'test', delay: ms|null, feed, side, subs } → cleaned job, or null when malformed. */
export function parse(text) {
  if (text.length > 8000) return null
  let b
  try { b = JSON.parse(text) } catch { return null }
  if (!b || !/^[0-9a-f]{64}$/.test(b.key) || !['feed', 'nap', 'test'].includes(b.kind)) return null
  if (b.delay === null) return { key: b.key, kind: b.kind, delay: null }
  if (!(b.delay >= 0 && b.delay <= MAX_DELAY) || !Array.isArray(b.subs) || b.subs.length > 6 || !b.subs.every(validSub)) return null
  if (b.kind !== 'test' && !Number.isFinite(b.feed)) return null
  return { key: b.key, kind: b.kind, delay: b.delay, feed: b.feed ?? null, side: SIDE[b.side] ? b.side : null,
    subs: b.subs.map((s) => ({ id: s.id, endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } })) }
}

export const payload = (kind, side) => kind === 'test'
  ? { title: 'יומן תינוק', body: 'התראת בדיקה: זה עובד', tag: 'test' }
  : kind === 'nap'
  // {name} is filled in on the phone (public/push-sw.js); the name never reaches this server.
  ? { title: 'ההנקה הסתיימה לפני 5 דקות', body: '{name} נרדמה? עוד לא סומנה שינה', tag: 'nap5' }
  : { title: 'יומן תינוק', body: `ההנקה עברה 15 דקות${side ? `, ${SIDE[side]}` : ''}`, tag: 'feed15' }
