// יומן תינוק: the design-v9 UI, synced between both parents through window.Store (src/bridge.ts).
// A plain script on purpose: the inline onclick handlers read its top-level names.
// Top-level on purpose: inline onclick handlers read these names.
// ---------- icons (lucide-style) ----------
const P = {
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  feed: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
  bottle: '<path d="M8 2h8M9 2v2.8a4 4 0 0 1-.7 2.2L7.7 8A4 4 0 0 0 7 10.2V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.8a4 4 0 0 0-.7-2.2l-.6-1A4 4 0 0 1 15 4.8V2M7 15h10"/>',
  sleep: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  diaper: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
  solid: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  tummy: '<circle cx="6" cy="10" r="3"/><path d="M9 12.5h9.5a2.5 2.5 0 0 1 2.5 2.5v1H4M8 16v3M17 16v3"/>',
  pump: '<path d="m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  home: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  list: '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  scale: '<path d="M5 21h14a2 2 0 0 0 2-2l-2-9H5l-2 9a2 2 0 0 0 2 2z"/><path d="M12 14l2-2"/><circle cx="12" cy="14" r="1"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16M18 17V9M13 17V5M8 17v-3"/>',
  user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', circle: '<circle cx="12" cy="12" r="9"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z"/><path d="M19 3v4M17 5h4"/>',
  up: '<path d="M7 7h10v10M7 17 17 7"/>', down: '<path d="m7 7 10 10M17 7v10H7"/>',
  prev: '<path d="m9 18 6-6-6-6"/>', next: '<path d="m15 18-6-6 6-6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  undo: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5"/>', filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54Z"/>',
  doc: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v5h5M9 13h6M9 17h6"/>',
};
const ic = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${P[n]}</svg>`;

// ---------- state ----------
const KEY = 'babylog-prototype-v1';
const MIN = 60e3, HOUR = 60 * MIN, DAY = 24 * HOUR;
let S;
let tab = 'home', dayOffset = 0, period = 7, showFullNight = false, kindFilter = 'all', histDays = 14;
let lastAddedId = null, toastTimer = null;
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = n => String(n).padStart(2, '0');

// The app's day runs from 06:00 to 06:00, so a whole night belongs to the day it started.
const DAY_START_H = 6;
function startOfDay(t) { const d = new Date(t); if (d.getHours() < DAY_START_H) d.setDate(d.getDate() - 1); d.setHours(DAY_START_H, 0, 0, 0); return d.getTime(); }
function midnightOf(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
function isoDate(t) { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function blank() { return { baby: { name: 'דוגמה', birth: isoDate(Date.now() - 49 * DAY) }, parent: 'א', theme: 'auto', feeding: 'breast', goal348: 'auto', nurser: 'א', contacts: {}, handoffs: [], eveningAck: '', events: [], active: { breast: null, sleep: null } }; }
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { s.feeding ??= 'breast'; s.goal348 ??= 'auto'; s.nurser ??= 'א'; s.contacts ??= {}; s.handoffs ??= []; s.eveningAck ??= ''; return s; } } catch {}
  const s = blank(); seed(s); return s;
}
function save() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(localPrefs)); } catch {} } // only this phone's display prefs

// ---------- demo data ----------
function seed(s) {
  s.events = [];
  const today = midnightOf(Date.now());
  const at = (d, h) => today - d * DAY + h * HOUR;
  const nowH = (Date.now() - today) / HOUR;
  for (let d = 3; d >= 0; d--) {
    const p = (i) => (i + d) % 2 ? 'א' : 'ב';
    const j = (d % 2) * 0.2;
    [[-2.0 + j, 6.6], [7.4 + j, 8.9], [10.4 + j, 12.0], [14.0 + j, 15.6], [17.3, 18.0], [19.6, 20.6]].forEach(([a, b], i) => {
      if (d === 0 && b > nowH - 0.3) return;
      s.events.push({ id: uid(), kind: 'sleep', start: at(d, a), end: at(d, b), by: p(i) });
    });
    [[2.5, 'L'], [6.4, 'R'], [9.5, 'L'], [13.1, 'R'], [16.2, 'L'], [19.1, 'R'], [22.3, 'L']].forEach(([h, side], i) => {
      if (d === 0 && h > nowH - 0.6) return;
      const st = at(d, h), m1 = (6 + i % 3 * 2) * MIN, m2 = (4 + i % 2 * 3) * MIN, other = side === 'L' ? 'R' : 'L';
      s.events.push({ id: uid(), kind: 'breast', start: st, end: st + m1 + m2, segments: [{ side, start: st, end: st + m1 }, { side: other, start: st + m1, end: st + m1 + m2 }], by: p(i) });
    });
    if (d > 0 || nowH > 11.5) s.events.push({ id: uid(), kind: 'bottle', start: at(d, d === 0 ? 11 : 21), ml: 120, milk: 'breast', by: 'ב' });
    [[7.0, 'wet'], [9.7, 'both'], [12.9, 'wet'], [16.4, 'dirty'], [20.0, 'wet']].forEach(([h, type], i) => {
      if (d === 0 && h > nowH - 0.4) return;
      s.events.push({ id: uid(), kind: 'diaper', start: at(d, h), type, by: p(i + 1) });
    });
  }
  s.events.push({ id: uid(), kind: 'solid', start: at(2, 12), food: 'אבוקדו', amount: 'טעימה', reaction: 'liked', by: 'א' });
  s.events.push({ id: uid(), kind: 'solid', start: at(1, 12), food: 'בטטה', amount: 'חצי', reaction: 'liked', by: 'ב' });
  s.events.push({ id: uid(), kind: 'pump', start: at(1, 10), right: 70, left: 60, by: 'א' });
  s.events = s.events.filter(e => e.start < Date.now() && (!e.end || e.end < Date.now()));
  s.active = { breast: null, sleep: null };
}

// ---------- time helpers ----------
const hm = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const dm = t => { const d = new Date(t); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`; };
const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
function clock(ms) { const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return h ? `${h}:${pad(m)}:${pad(x)}` : `${pad(m)}:${pad(x)}`; }
const hmDur = ms => { const m = Math.round(ms / MIN); return `${Math.floor(m / 60)}:${pad(m % 60)}`; };
function dur(ms) { const m = Math.round(ms / MIN); if (m < 60) return `${m} דק׳`; return `${hmDur(ms)} שעות`; }
function ago(t) { const ms = Date.now() - t; if (ms < MIN) return 'עכשיו'; return 'לפני ' + dur(ms); }
const rng = (a, b) => `<span dir="ltr">${a}–${b}</span>`;
function ageText() {
  const days = Math.floor((Date.now() - new Date(S.baby.birth).getTime()) / DAY);
  if (days < 0) return ''; if (days < 14) return `${days} ימים`;
  if (days < 91) return `${Math.floor(days / 7)} שבועות`; return `${Math.floor(days / 30.4)} חודשים`;
}
// Sleep norms by age (PRD 1.1, D-6). Up to 4 months: "לישון כמו ניובורן" (Yuli Askal), p.6.
// From 4 months there is no professional source yet, so the PRD 1.0 values stay.
const NORMS = [
  { upTo: 1, wake: [15, 60], naps: [4, 8], total: [14, 17] },
  { upTo: 2, wake: [60, 90], naps: [4, 6], total: [14, 17] },
  { upTo: 3, wake: [90, 120], naps: [4, 5], total: [14, 17] },
  { upTo: 4, wake: [90, 150], naps: [3, 5], total: [14, 16] },
  { upTo: 7, wake: [120, 180] }, { upTo: 10, wake: [150, 210] }, { upTo: 999, wake: [180, 240] },
];
const ageDays = (t = Date.now()) => (t - new Date(S.baby.birth).getTime()) / DAY;
const ageMonths = (t = Date.now()) => ageDays(t) / 30.4;
const norms = (t) => NORMS.find(n => ageMonths(t) < n.upTo) || NORMS.at(-1);
function wakeWindow() { return norms().wake; }
// Move to bed after active sleep ends (p.4, 18): 15-20 min under 3 months, 5-10 after.
const transferWin = () => ageMonths() < 3 ? [15, 20] : [5, 10];
function transferText(start) {
  const m = (Date.now() - start) / MIN, [a, b] = transferWin();
  if (m < a) return `אפשר להעביר למיטה בעוד כ-${Math.ceil(a - m)} דק׳`;
  if (m <= b + 5) return 'זמן טוב להעביר למיטה, השרירים כבר רפויים';
  return '';
}
function rangeText(ms) {
  const t = norms().total; if (!t) return 'שעות';
  const h = ms / HOUR, span = `${rng(t[0], t[1])} ש׳`;
  return h < t[0] ? `מעט מתחת לטווח ${span}` : h > t[1] ? `מעל הטווח ${span}` : `בטווח לגיל · ${span}`;
}
function isNight() {
  if (S.theme === 'night') return true; if (S.theme === 'light') return false;
  const h = new Date().getHours(); return h >= 20 || h < 6;
}
const SIDE = { R: 'ימין', L: 'שמאל' };
const sideOf = e => e.segments[e.segments.length - 1].side;
const KIND = { breast: 'feed', bottle: 'bottle', sleep: 'sleep', diaper: 'diaper', solid: 'solid', pump: 'pump', tummy: 'solid', spit: 'solid', awake: 'solid' };
const DIAPER = { wet: 'רטוב', dirty: 'מלוכלך', both: 'שניהם' };

// ---------- queries ----------
const evs = k => S.events.filter(e => e.kind === k).sort((a, b) => b.start - a.start);
const last = k => evs(k)[0];
function dayEvents(off, upto = DAY) { const a = startOfDay(Date.now()) + off * DAY, b = a + upto; return S.events.filter(e => e.start >= a && e.start < b).sort((x, y) => y.start - x.start); }
function sleepMs(a, b) {
  let ms = 0; const list = evs('sleep').map(e => [e.start, e.end]);
  if (S.active.sleep) list.push([S.active.sleep.start, Date.now()]);
  list.forEach(([s, e]) => { ms += Math.max(0, Math.min(e, b) - Math.max(s, a)); }); return ms;
}
function counts(off, upto = DAY) {
  const d = dayEvents(off, upto), a = startOfDay(Date.now()) + off * DAY;
  return { feeds: d.filter(e => e.kind === 'breast' || e.kind === 'bottle').length, sleep: sleepMs(a, a + upto),
    diapers: d.filter(e => e.kind === 'diaper').length, pee: d.filter(e => e.kind === 'diaper' && e.type !== 'dirty').length, poop: d.filter(e => e.kind === 'diaper' && e.type !== 'wet').length, ml: d.filter(e => e.kind === 'bottle').reduce((s, e) => s + e.ml, 0) };
}
// 3-4-8 (PRD D-13, breastfeeding summary p.11-12): from milk arrival, per 24 h: 8 feeds, 4 pee, 3 poop.
function goalOn() { if (S.goal348 === 'on') return true; if (S.goal348 === 'off') return false; return S.feeding !== 'bottle' && ageDays() <= 30; }
function last24() {
  const a = Date.now() - DAY, l = S.events.filter(e => e.start >= a);
  return { feeds: l.filter(e => e.kind === 'breast').length, pee: l.filter(e => e.kind === 'diaper' && e.type !== 'dirty').length, poop: l.filter(e => e.kind === 'diaper' && e.type !== 'wet').length };
}
// The goal follows the app's day (06:00 to 06:00): rings show today so far,
// and "missing" is judged on yesterday, the last full day.
function goalCounts(off) {
  const l = dayEvents(off);
  return { feeds: l.filter(e => e.kind === 'breast').length, pee: l.filter(e => e.kind === 'diaper' && e.type !== 'dirty').length, poop: l.filter(e => e.kind === 'diaper' && e.type !== 'wet').length };
}
function goalMissing() {
  const g = goalCounts(-1);
  return [g.feeds < 8 && `${g.feeds} מתוך 8 הנקות`, g.pee < 4 && `${g.pee} מתוך 4 חיתולים עם פיפי`, g.poop < 3 && `${g.poop} מתוך 3 חיתולים עם קקי`].filter(Boolean);
}
const goalJudgeable = () => ageDays() >= 4 && S.events.some(e => e.start < startOfDay(Date.now()) - DAY + HOUR);
function nextSide() { const b = evs('breast').find(e => !e.noSide); return b ? (sideOf(b) === 'L' ? 'R' : 'L') : 'L'; }
// A short sleep at 2-4 months (woke within 15 min) is "rest", not a nap, and does not reset the wake window (p.8).
const lastRealSleep = () => evs('sleep').find(e => !e.rest);
function prediction() {
  if (S.active.sleep) return null; const s = lastRealSleep(); if (!s) return null;
  const [a, b] = myWindow().w; return [s.end + a * MIN, s.end + b * MIN];
}
// Newborns often start night sleep late, 22:00-24:00 (p.10). Under 2 months night starts at 22:00.
const isNightSleep = t => { const h = new Date(t).getHours(); return ageMonths(t) < 2 ? (h >= 22 || h < 5) : (h >= 18 || h < 5); };

// ---------- actions ----------
// Feeding, tummy time or solids mean she is awake: a running sleep timer stops at that moment.
const WAKE_KINDS = ['breast', 'bottle', 'tummy', 'solid', 'awake'];
let wokeMsg = '';
function wakeIfAsleep(at) {
  const a = S.active.sleep; if (!a || !(at > a.start)) return;
  const r = closeSleep(Math.min(at, Date.now())); if (r) wokeMsg = `טיימר השינה נעצר ב-${hm(Math.min(at, Date.now()))} · ישנה ${dur(r.ms)}`;
}
function add(e) {
  delete e.by; if (WAKE_KINDS.includes(e.kind)) wakeIfAsleep(e.start);
  const twin = e.kind !== 'sleep' && S.events.find(x => isDup(x, e));
  if (twin) dupMsg = `שימו לב: כבר נרשם ${KIND_NAME[e.kind] || 'רישום כזה'} ב-${hm(twin.start)} (הורה ${twin.by}׳). אם זה כפול, לוחצים ביטול`;
  lastAddedId = Store.addAnyEvent(e); buzz();
}
// ---------- duplicate logs: same kind at the same time, often both parents logging ----------
let dupMsg = '';
const KIND_NAME = { breast: 'הנקה', bottle: 'בקבוק', diaper: 'חיתול', tummy: 'זמן בטן', pump: 'שאיבה', solid: 'אוכל', sleep: 'שינה', spit: 'פליטה', awake: 'זמן ערות' };
function isDup(a, b) {
  if (a === b || a.kind !== b.kind || (a.id && a.id === b.id)) return false;
  if (a.kind === 'diaper' && a.type !== b.type) return false;
  if (a.kind === 'awake' && a.play !== b.play) return false;
  if (a.kind === 'spit') return a.size === b.size && Math.abs(a.start - b.start) < 2 * MIN; // several in a row are real
  if (Math.abs(a.start - b.start) < 5 * MIN) return true;
  // two sleeps or two feeds that overlap in time are the same thing logged twice
  return (a.kind === 'sleep' || a.kind === 'breast') && a.end && b.end && a.start < b.end && b.start < a.end;
}
const dupKey = (a, b) => 'dup:' + [a.id, b.id].sort().join(':');
function dupPairs(days = 14) {
  const from = Date.now() - days * DAY, list = S.events.filter(e => e.start > from).sort((a, b) => a.start - b.start), used = new Set(), out = [];
  for (let i = 0; i < list.length; i++) {
    const a = list[i]; if (used.has(a.id)) continue;
    for (let j = i + 1; j < list.length && list[j].start - a.start < 16 * HOUR; j++) {
      const b = list[j]; if (used.has(b.id) || !isDup(a, b) || dismissed(dupKey(a, b))) continue;
      // keep the one logged first, offer to delete the later one
      const [keep, drop] = (a.createdAt || 0) <= (b.createdAt || 0) ? [a, b] : [b, a];
      out.push([keep, drop]); used.add(a.id); used.add(b.id); break;
    }
  }
  return out;
}
function dupDeleteAll(btn) {
  sure(btn, () => { const dp = dupPairs(30); dp.forEach(([, d]) => Store.deleteEvent(d.id)); closeSheet(); toast(`נמחקו ${dp.length} רישומים כפולים`, false); });
}
function buzz() { try { navigator.vibrate?.(15); } catch {} }
function toast(msg, undo = true) {
  const extra = [wokeMsg, dupMsg].filter(Boolean), woke = extra.length > 0; wokeMsg = ''; dupMsg = '';
  msg = [msg, ...extra].filter(Boolean).join('. ');
  document.getElementById('toastMsg').textContent = msg;
  document.getElementById('toastUndo').style.display = undo ? '' : 'none';
  const t = document.getElementById('toast'); t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), woke ? 6000 : 5000);
}
document.getElementById('toastUndo').onclick = () => {
  if (lastAddedId) { Store.deleteEvent(lastAddedId); lastAddedId = null; }
  document.getElementById('toast').classList.remove('show');
};
// Two-tap confirm: the hosted page blocks browser dialogs.
function sure(btn, fn) {
  if (btn.dataset.armed) return fn();
  btn.dataset.armed = 1; const t = btn.textContent; btn.textContent = 'בטוח? לחיצה נוספת לאישור';
  setTimeout(() => { delete btn.dataset.armed; btn.textContent = t; }, 3000);
}
// The running breastfeed and sleep live on the shared family doc, so both phones see them.
// Alerts with the app closed: this phone's push address goes on the shared family doc,
// and the phone that starts, pauses or ends a feed tells the free server (push-server/) when to send.
const PUSH_URL = 'https://yoman-push.demoza931.workers.dev/';
const VAPID_PUBLIC = 'BDSIJDwjN7GdA0z2ssILXeHQ1LTq75bdQG1dQBg7JNETPxF2_bKuD5sxtTSjT8yUvZ19IOpK8lD4y1gmSngwiu0';
const pushOK = () => !!PUSH_URL && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isInstalled = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pushOn = () => !!localPrefs.push && pushOK() && Notification.permission === 'granted';
function urlB64(s) { return Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); }
async function pushReg() {
  const r = await Promise.race([navigator.serviceWorker.ready, new Promise(ok => setTimeout(ok, 8000))]);
  if (!r) throw new Error('no service worker'); return r;
}
// Safe to call often: writes only when the address, the parent or the stored copy changed.
async function pushSync() {
  const r = await pushReg();
  const sub = await r.pushManager.getSubscription() || await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64(VAPID_PUBLIC) });
  const j = sub.toJSON(), id = localPrefs.push || uid(), cur = Store.getState().doc?.shared?.push?.[id];
  if (!cur || cur.endpoint !== j.endpoint || cur.uid !== myUid) Store.updateFamily({ [`shared.push.${id}`]: { uid: myUid, endpoint: j.endpoint, keys: j.keys, at: Date.now() } });
  localPrefs.push = id; delete localPrefs.pushOff; save();
  for (let i = 0; i < 30 && !pushSubs().some(x => x.id === id); i++) await new Promise(ok => setTimeout(ok, 100)); // until the local copy has it
  if (S.active.breast || napBase()) feedSync(); // turned on during a feed or right after it
}
async function pushEnable() {
  if (!pushOK()) return toast(isIOS() ? 'באייפון צריך קודם להוסיף את היומן למסך הבית' : 'הדפדפן הזה לא תומך בהתראות', false);
  try {
    const perm = await Notification.requestPermission(); // first, while still inside the tap
    if (perm !== 'granted') { render(); return toast('ההתראות חסומות. מאשרים אותן בהגדרות הטלפון', false); }
    await pushSync(); render(); toast('ההתראות הופעלו בטלפון הזה', false);
  } catch (e) { console.error(e); toast('ההפעלה לא הצליחה. בדקו חיבור לאינטרנט ונסו שוב', false); }
}
async function pushForget() {
  const id = localPrefs.push; if (!id) return;
  Store.updateFamily({ [`shared.push.${id}`]: null }); delete localPrefs.push; save(); if (S) feedSync();
  try { await (await (await pushReg()).pushManager.getSubscription())?.unsubscribe(); } catch {}
}
async function pushDisable() { localPrefs.pushOff = true; await pushForget(); save(); render(); toast('ההתראות כובו בטלפון הזה', false); }
async function pushTest() {
  try {
    await pushSync();
    const s = pushSubs().filter(x => x.id === localPrefs.push); if (!s.length) throw new Error('not registered');
    await pushPost({ kind: 'test', delay: 15000, subs: s }); toast('נועלים את הטלפון. ההתראה תגיע תוך 15 שניות', false);
  }
  catch (e) { console.error(e); toast('השליחה לא הצליחה. בדקו חיבור לאינטרנט ונסו שוב', false); }
}
const pushSubs = () => Object.entries(Store.getState().doc?.shared?.push || {})
  .filter(([, s]) => s && memberUids.includes(s.uid)).sort((a, b) => b[1].at - a[1].at).slice(0, 6).map(([id, s]) => ({ id, endpoint: s.endpoint, keys: s.keys }));
async function pushPost(body) {
  // The server knows the family only by this hash.
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('yoman-push:' + Store.getState().family.id));
  const key = [...new Uint8Array(h)].map(x => x.toString(16).padStart(2, '0')).join('');
  // text/plain needs no preflight; keepalive lets it finish when the phone is locked right after the tap.
  const r = await fetch(PUSH_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ key, ...body }) });
  if (!r.ok) throw new Error('push server ' + r.status);
  const { gone = [] } = await r.json();
  gone.forEach(id => { if (Store.getState().doc?.shared?.push?.[id]) Store.updateFamily({ [`shared.push.${id}`]: null }); });
}
// What the server should do about the feed right now. delay null: nothing to send.
function feedJob() {
  const a = Store.getState().activeBreast, l = a?.segments?.at(-1), subs = pushSubs();
  if (!l || l.end != null || !subs.length) return { kind: 'feed', delay: null };
  const left = FEED_ALERT - feedMs(a); if (left < -MIN) return { kind: 'feed', delay: null };
  return { kind: 'feed', delay: Math.max(0, left), feed: a.segments[0].start, side: l.side, subs };
}
// 5 minutes after a feed ends: did she fall asleep? Only while no sleep was logged since.
const NAP_ALERT = 5 * MIN;
let napHint = null; // { end, at } or { sleep, at }: a tap from the last seconds that the local copy may not show yet
function napBase(now = Date.now()) {
  if (!S || Store.getState().activeBreast || S.active.sleep) return 0;
  const hint = napHint && now - napHint.at < 10e3 ? napHint : {}, b = last('breast');
  // The moment "finish" was tapped; for a feed typed in long after, its own end time.
  const base = b ? (b.createdAt >= b.end && b.createdAt - b.end < 30 * MIN ? b.createdAt : b.end) : 0;
  if (hint.sleep) return 0;
  if (hint.end > base) return hint.end;
  return b && !evs('sleep').some(e => e.end > b.end) ? base : 0;
}
function napJob() {
  const base = napBase(), left = base + NAP_ALERT - Date.now(), subs = pushSubs();
  return !base || left < 0 || !subs.length ? { kind: 'nap', delay: null } : { kind: 'nap', delay: Math.min(left, NAP_ALERT), feed: base, subs };
}
// One request at a time per alert, always with the latest state; when it fails, retry on reconnect or return to the app.
const pushJobs = { feed: { make: feedJob }, nap: { make: napJob } };
async function jobSync(k) {
  const j = pushJobs[k]; if (!PUSH_URL || !S) return; j.dirty = true; if (j.busy) return; j.busy = true;
  try { while (j.dirty) { j.dirty = false; await pushPost(j.make()); } } catch (e) { j.dirty = true; console.warn(e); } finally { j.busy = false; }
}
const feedSync = () => Promise.all([jobSync('feed'), jobSync('nap')]);
const feedRetry = () => Object.keys(pushJobs).forEach(k => { if (pushJobs[k].dirty) jobSync(k); });
addEventListener('online', feedRetry); document.addEventListener('visibilitychange', () => { if (!document.hidden) feedRetry(); });
setInterval(feedRetry, 20e3);
// After any change in the diary (sleep logged on either phone, a feed deleted): update the server only if the reminder changed.
let napSent = 0;
function napTouch() {
  const b = napBase(), v = b && Date.now() - b < NAP_ALERT ? b : 0;
  if (v !== napSent) { napSent = v; jobSync('nap'); }
}
const babyName = () => S?.baby?.name || 'היא';
// For the notification text: the service worker reads the name from here, so it never leaves the phone.
let nameKept = '';
function keepName() {
  const n = S?.baby?.name || ''; if (Store.isMock || n === nameKept || !window.caches) return; nameKept = n;
  caches.open('yoman-local').then(c => c.put('local/name', new Response(n))).catch(() => {});
}
async function leave() { nameKept = ''; try { await caches.delete('yoman-local'); } catch {} await pushForget(); Store.signOut(); }
function pushPanel() {
  if (!PUSH_URL) return '';
  const blocked = pushOK() && Notification.permission === 'denied', on = pushOn(), needHome = isIOS() && !isInstalled();
  const body = needHome ? '<p class="hint" style="margin-top:0">באייפון התראות עובדות רק מהמסך הבית: פותחים את היומן ב-Safari, לוחצים שיתוף ← הוספה למסך הבית, ונכנסים מהאייקון החדש.</p>'
    : blocked ? '<p class="hint" style="margin-top:0">ההתראות חסומות. מאשרים אותן ליומן בהגדרות הטלפון, וחוזרים לכאן.</p>'
    : on ? `<button class="btn wide" onclick="pushTest()">שליחת התראת בדיקה</button><button class="ghost" onclick="pushDisable()">כיבוי ההתראות בטלפון הזה</button>`
    : `<button class="btn wide" onclick="pushEnable()">הפעלת התראות</button>`;
  return `<section class="panel" data-enter style="--d:2"><header class="phead"><div><h2>התראות לטלפון</h2><p>${on ? 'פעילות בטלפון הזה' : 'כבויות · לכל טלפון בנפרד'}</p></div></header>
      ${on ? '<p class="hint" style="margin-top:0">שתי התראות, גם כשהאפליקציה סגורה: כשהנקה עוברת 15 דקות, ו-5 דקות אחרי סיום הנקה אם לא סומנה שינה.</p>' : ''}${body}</section>`;
}
// 15-minute breastfeed alert: vibrate, short chime, toast, and a system notification when allowed.
const FEED_ALERT = 15 * MIN;
let feedAlerted = +localStorage.getItem('feedAlerted') || 0, audioCtx = null;
function feedMs(a, now = Date.now()) { return a.segments.reduce((x, s) => x + Math.max(0, Math.min(s.end || now, now) - s.start), 0); }
// Called from a tap: unlock sound on iPhone and ask once for notification permission.
function feedAlertPrep() {
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch {}
  try { if (pushOK() && !localPrefs.pushOff && Notification.permission === 'default') Notification.requestPermission().then(p => p === 'granted' && pushSync()).catch(console.error); } catch {}
}
function chime() {
  try { const c = audioCtx; if (!c) return; [0, .35].forEach(d => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; o.connect(g); g.connect(c.destination);
    const t = c.currentTime + d; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.start(t); o.stop(t + .32); }); } catch {}
}
function feedAlertCheck() {
  const a = S?.active.breast; if (!a || !a.segments?.length) return;
  const key = a.segments[0].start; if (feedAlerted === key || feedMs(a) < FEED_ALERT) return;
  feedAlerted = key; localStorage.setItem('feedAlerted', key);
  const last = a.segments[a.segments.length - 1], side = last.end == null ? `, ${SIDE[last.side]}` : '';
  const msg = `ההנקה עברה 15 דקות${side}`;
  alertNow(msg, 'feed15');
}
function alertNow(msg, tag) {
  try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch {}
  chime(); toast(msg, false);
  try { if (!pushOn() && !localPrefs.pushOff && window.Notification && Notification.permission === 'granted') navigator.serviceWorker?.getRegistration().then(r => r?.showNotification('יומן תינוק', { body: msg, tag, renotify: true, vibrate: [300, 150, 300] })); } catch {}
}
let napAlerted = +localStorage.getItem('napAlerted') || 0;
function napAlertCheck() {
  const base = napBase(), late = Date.now() - base - NAP_ALERT; if (!base || late < 0 || napAlerted === base) return;
  napAlerted = base; localStorage.setItem('napAlerted', base);
  if (!sheetKind) render(); // shows the home card
  if (late < MIN) alertNow(`${babyName()} נרדמה? עוד לא סומנה שינה`, 'nap5');
}
function breastTap(side) {
  feedAlertPrep();
  if (S.active.breast) Store.tapSide(side);
  else {
    const at = whenAt(), sl = S.active.sleep;
    if (tooOld(at)) return;
    if (sl && at <= sl.start) return toast(`טיימר השינה התחיל ב-${hm(sl.start)}. בוחרים שעה מאוחרת יותר`, false);
    draft = {}; wakeIfAsleep(at); Store.tapSide(side, at); if (Date.now() - at >= FEED_ALERT) { feedAlerted = at; localStorage.setItem('feedAlerted', at); } // no alarm for time already known
  }
  feedSync(); buzz(); openSheet('breast'); if (wokeMsg) toast('', false);
}
function breastFinish(at) {
  const a = S.active.breast; if (!a) return; const now = at || Date.now();
  const total = a.segments.reduce((x, s) => x + Math.max(0, Math.min(s.end || now, now) - s.start), 0);
  napHint = { end: now, at: Date.now() }; lastAddedId = Store.finishBreast(now) || null; feedSync();
  Store.updateFamily({ handoffs: [...(S.handoffs || []).slice(-60), { at: now, done: [] }] });
  closeSheet(); toast(`נשמרה הנקה · ${dur(total)}`);
}
function sleepStart(at = Date.now()) {
  if (tooOld(at)) return;
  napHint = { sleep: true, at: Date.now() }; Store.updateFamily({ activeSleep: { start: at, by: myUid } }); jobSync('nap');
  buzz(); closeSheet(); toast(Date.now() - at < MIN ? 'לילה טוב · טיימר שינה רץ' : `טיימר שינה רץ מ-${atLabel(at)}`, false);
}
// She fell asleep at the breast: save the feed now and start the sleep timer.
function sleepFromFeed(at = Date.now()) {
  const a = S.active.breast; if (!a) return sleepStart(at);
  const cur = a.segments.at(-1);
  if (at < cur.start + 1000) return toast(`ההנקה ב${SIDE[cur.side]} התחילה ב-${hm(cur.start)}. בוחרים שעה מאוחרת יותר`, false);
  breastFinish(at); sleepStart(at);
  toast(`ההנקה נשמרה · טיימר שינה רץ מ-${hm(at)}`, false);
}
function closeSleep(end) {
  const a = S.active.sleep; if (!a) return null; Store.updateFamily({ activeSleep: null });
  const ms = end - a.start, mo = ageMonths(), rest = mo >= 2 && mo < 4 && ms < 15 * MIN;
  add({ kind: 'sleep', start: a.start, end, ...(rest ? { rest: true } : {}) });
  return { ms, rest };
}
function sleepEnd(at) {
  const r = closeSleep(typeof at === 'number' ? at : Date.now()); if (!r) return; closeSheet();
  toast(r.rest ? `נרשמה מנוחה · ${dur(r.ms)}. לא נחשבת תנומה` : `התעוררה · ישנה ${dur(r.ms)}`);
}
// ---------- family plan (PRD 1.2, D-22 to D-25) ----------
const ROLE = p => p === S.nurser ? 'אמא' : 'אבא';
const isNurser = () => S.parent === S.nurser;
function phase() {
  const w = ageDays() / 7;
  if (w < 2) return { k: 'home', name: 'שבועות 1 עד 2: שניכם בבית', roles: 'אמא: החלמה, הנקה, מנוחה. אבא: אוכל, קניות, חיתולים, גרעפס והחזרה למיטה, ושמירה על מנוחה של אמא אחרי הנקות.' };
  if (w < 4) return { k: 'wfh', name: 'שבועות 3 עד 4: אבא עובד מהבית', roles: 'בבוקר אבא מטפל ומכין מים ונשנושים. בהפסקת הצהריים לוקח את התינוקת כדי שאמא תאכל ותנוח. בסוף היום חוזר להיות שותף מלא.' };
  if (w < 9) return { k: 'office', name: 'משבוע 5: אבא במשרד', roles: 'ביום אמא מטפלת ומניקה, בלי אחריות על הבית. אחרי החזרה מהמשרד אבא לוקח את התינוקת לפרק זמן משמעותי ודואג לארוחת הערב.' };
  return null;
}
const lastHandoff = () => (S.handoffs || []).at(-1);
const TASKS = [['burp', 'גרעפס'], ['diaper', 'החלפת חיתול'], ['back', 'החזרה למקום השינה הבטוח']];
function toggleTask(k) {
  const hs = (S.handoffs || []).map(h => ({ at: h.at, done: [...h.done] })), h = hs.at(-1); if (!h) return;
  const i = h.done.indexOf(k); if (i < 0) h.done.push(k); else h.done.splice(i, 1);
  Store.updateFamily({ handoffs: hs });
  if (k === 'diaper' && i < 0) openSheet('diaper');
}
function handoffCard() {
  const h = lastHandoff(); if (!h) return '';
  const age = Date.now() - h.at;
  if (isNurser()) {
    if (age > 20 * MIN) return '';
    return `<section class="panel tint" data-k="sleep" data-enter><div class="row"><span class="licon">${ic('sleep')}</span><div><strong>זמן מנוחה</strong><small>אבא לוקח מכאן: גרעפס, החלפה והחזרה למיטה. לשתות מים ולחזור לישון.</small></div></div><p class="src">מתוך: התוכנית המשפחתית</p></section>`;
  }
  if (age > 45 * MIN || TASKS.every(([k]) => h.done.includes(k))) return '';
  return `<section class="panel tint" data-k="feed" data-enter><header class="phead"><div><h2>אחרי ההנקה, תורך</h2><p>ההנקה הסתיימה ב-${hm(h.at)}. אמא חוזרת לנוח.</p></div></header>
    <div class="checks">${TASKS.map(([k, l]) => `<button class="check" aria-pressed="${h.done.includes(k)}" onclick="toggleTask('${k}')">${ic(h.done.includes(k) ? 'check' : 'circle')}${l}</button>`).join('')}</div>
    <p class="src">מתוך: התוכנית המשפחתית לחודשיים הראשונים</p></section>`;
}
const CONTACTS = [['nurse', 'יועצת הנקה'], ['tipa', 'טיפת חלב'], ['sleep', 'יועצת שינה']];
const contactChip = k => { const c = (S.contacts || {})[k], l = (CONTACTS.find(x => x[0] === k) || [])[1]; return c ? `<p class="contact">${ic('user')}<span>${l}: ${c}</span></p>` : ''; };
function weeklyCard() {
  const a = Date.now() - 7 * DAY, nightEv = S.events.filter(e => e.start > a && (new Date(e.start).getHours() >= 23 || new Date(e.start).getHours() < 6));
  const byA = nightEv.filter(e => e.by === 'א').length, byB = nightEv.length - byA;
  const hs = (S.handoffs || []).filter(x => x.at > a), done = hs.filter(x => TASKS.every(([k]) => x.done.includes(k))).length;
  const qs = ['מה היה לך הכי קשה השבוע?', 'מה אני יכול/ה לעשות השבוע כדי להקל עליך?', 'מה כדאי לשנות בחלוקת התפקידים?', 'האם כל אחד מאיתנו מקבל מספיק מנוחה?', 'האם אנחנו צריכים לבקש עזרה ממישהו?'];
  return `<section class="panel tint" data-k="feed" data-enter><header class="phead"><div><h2>שיחה שבועית</h2><p>15 דקות, בזמן רגוע</p></div><span class="unit">7 ימים</span></header>
    <p class="evidence">${ic('chart')}<span>בלילות (23:00 עד 06:00): ${byA} רישומים של הורה א׳ (${ROLE('א')}), ${byB} של הורה ב׳ (${ROLE('ב')}). מסירות אחרי הנקה שהושלמו: ${done} מתוך ${hs.length}.</span></p>
    <ol class="qs">${qs.map(q => `<li>${q}</li>`).join('')}</ol><p class="src">מתוך: התוכנית המשפחתית</p></section>`;
}

// ---------- tummy time (PRD ד-31, NOEL Newborn Guide 0-4 months) ----------
// The guide asks for frequency, not duration: many short times a day. So we count, with no goal.
const TUMMY_BY_MONTH = [
  'אפשר פשוט לשכב איתה על השטיח, או שהיא על הבטן על החזה שלכם. העיקר: הרבה פעמים ביום.',
  'פרקים קצרים לאורך היום, בערך 3 עד 5 פעמים, כשאתם לידה. היא מתחילה להחזיק את הראש לזמן קצר.',
  'היא יכולה להיות על הרצפה זמן ארוך יותר. הולכים אחרי ההובלה שלה.',
  'כדאי לשים לב שהיא זזה באופן שווה לשני הצדדים.',
];
const tummyText = () => TUMMY_BY_MONTH[Math.min(3, Math.floor(ageMonths()))];
const TUMMY_SAFE = 'רק כשהיא ערה ומישהו לידה. לישון תמיד על הגב.';
const tummyToday = (off = 0) => dayEvents(off).filter(e => e.kind === 'tummy').length;
// ---------- weight (PRD: nursing summary p.12) ----------
const fmtG = g => `${Math.round(g).toLocaleString('he-IL')} גרם`;
const birthT = () => new Date(S.baby.birth).getTime();
function weightStats() {
  const w = S.weights; if (!w.length) return null;
  const lw = w[w.length - 1], b = w[0].at <= birthT() + 2 * DAY ? w[0] : null, prev = w.length > 1 ? w[w.length - 2] : null;
  const day = ageDays(lw.at), loss = b && lw !== b ? (b.g - lw.g) / b.g * 100 : null;
  const span = prev ? (lw.at - prev.at) / DAY : 0, perDay = prev && span >= 1 ? (lw.g - prev.g) / span : null;
  let tone = 'normal', note = '';
  if (b && day <= 14 && loss > 10) { tone = 'attention'; note = `ירידה של ${Math.round(loss)}% ממשקל הלידה, יותר מ-10%. כדאי לפנות לטיפת חלב או ליועצת הנקה.`; }
  else if (b && day > 14 && lw.g < b.g) { tone = 'attention'; note = 'עדיין מתחת למשקל הלידה אחרי יום 14. כדאי לפנות לטיפת חלב.'; }
  else if (day > 14 && perDay != null && span >= 3 && perDay < 20) { tone = 'attention'; note = `עלייה של ${Math.round(perDay)} גרם ביום מהשקילה הקודמת. מגיל שבועיים מצפים לפחות ל-20 גרם ביום.`; }
  else if (b && day <= 14) note = loss > 0 ? `ירידה של ${Math.round(loss * 10) / 10}% ממשקל הלידה. עד 10% תקין, והחזרה למשקל הלידה עד יום 14.` : 'מעל משקל הלידה.';
  else if (perDay != null) note = `${perDay >= 0 ? 'עלייה' : 'ירידה'} של ${Math.abs(Math.round(perDay))} גרם ביום מהשקילה הקודמת.${day > 14 ? ' מגיל שבועיים מצפים לפחות ל-20 גרם ביום.' : ''}`;
  return { lw, b, prev, loss, perDay, tone, note };
}
function weightChart() {
  const w = S.weights; if (w.length < 2) return '';
  const W = 300, H = 110, x0 = w[0].at, x1 = Math.max(w[w.length - 1].at, x0 + 7 * DAY);
  const gs = w.map(p => p.g), lo = Math.min(...gs) - 80, hi = Math.max(...gs) + 80;
  const X = t => W - 12 - (t - x0) / (x1 - x0) * (W - 24), Y = g => H - 14 - (g - lo) / (hi - lo) * (H - 28);
  const pts = w.map(p => `${X(p.at).toFixed(1)},${Y(p.g).toFixed(1)}`).join(' ');
  const b = weightStats().b, base = b ? `<line x1="12" x2="${W - 12}" y1="${Y(b.g)}" y2="${Y(b.g)}" stroke="var(--line)" stroke-dasharray="4 4"/>` : '';
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block;margin-top:6px" role="img" aria-label="גרף משקל">${base}
    <polyline points="${pts}" fill="none" stroke="var(--feed)" stroke-width="2.5" stroke-linejoin="round"/>
    ${w.map(p => `<circle cx="${X(p.at)}" cy="${Y(p.g)}" r="3.5" fill="var(--feed)"/>`).join('')}
    <text x="${X(w[0].at)}" y="${H - 1}" font-size="10" fill="var(--muted)" text-anchor="end" direction="ltr">${dm(w[0].at)}</text>
    <text x="${X(w[w.length - 1].at)}" y="${H - 1}" font-size="10" fill="var(--muted)" text-anchor="start" direction="ltr">${dm(w[w.length - 1].at)}</text></svg>`;
}
function weightPanel() {
  const st = weightStats();
  return `<section class="panel${st && st.tone === 'attention' ? ' tint' : ''}" data-k="feed" data-enter style="--d:6"><header class="phead"><div><h2>משקל</h2><p>${st ? `אחרונה: ${fmtG(st.lw.g)} · ${dm(st.lw.at)}` : 'עוד אין שקילות'}</p></div><span class="micon">${ic('scale')}</span></header>
    ${st && st.note ? `<p class="hint" style="margin-top:0">${st.note}</p>` : ''}${weightChart()}
    <button class="btn2 wide" style="margin-top:8px" onclick="openSheet('weight')">${ic('plus')}הוספת שקילה</button>
    <p class="src">מתוך: ${SRC.nurse}, עמ׳ 12</p></section>`;
}
function weightSave() {
  const g = Math.round(+draft.g), d = draft.wd;
  if (!(g >= 1000 && g <= 25000)) return toast('כותבים משקל בגרם, למשל 3250', false);
  const at = new Date(d + 'T12:00').getTime(); if (!d || isNaN(at) || at > Date.now() + DAY) return toast('בודקים את התאריך', false);
  Store.updateFamily({ [`shared.weights.${uid()}`]: { at, g, by: myUid } }); closeSheet(); toast(`נשמרה שקילה · ${fmtG(g)}`, false);
}
function weightDel(btn, id) { sure(btn, () => { Store.updateFamily({ [`shared.weights.${id}`]: null }); toast('השקילה נמחקה', false); }); }

// ---------- Face ID / fingerprint lock (this phone only, WebAuthn) ----------
// A local gate: the data itself is protected by the Google account and the Firestore rules.
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = str => Uint8Array.from(atob(str), c => c.charCodeAt(0));
let unlocked = false, hiddenAt = 0;
async function lockEnable() {
  if (!window.PublicKeyCredential || !navigator.credentials) return toast('הדפדפן הזה לא תומך בנעילה בזיהוי פנים', false);
  try {
    if (PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable && !(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())) return toast('לא נמצא בטלפון זיהוי פנים או טביעת אצבע פעילים', false);
    const c = await navigator.credentials.create({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rp: { name: 'יומן תינוק' },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'yoman-lock', displayName: 'נעילת יומן תינוק' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' }, timeout: 60000, attestation: 'none' } });
    localPrefs.lock = { id: b64(c.rawId), at: Date.now() }; save(); unlocked = true; render(); toast('הנעילה הופעלה בטלפון הזה', false);
  } catch (_) { toast('ההפעלה בוטלה או לא הצליחה', false); }
}
function lockDisable(btn) { sure(btn, () => { delete localPrefs.lock; save(); render(); toast('הנעילה כובתה', false); }); }
async function unlock(silent) {
  if (!localPrefs.lock) return showLock(false);
  try {
    await navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), allowCredentials: [{ type: 'public-key', id: unb64(localPrefs.lock.id) }], userVerification: 'required', timeout: 60000 } });
    unlocked = true; showLock(false);
  } catch (_) { if (!silent) { const m = document.getElementById('lockMsg'); if (m) m.textContent = 'הזיהוי לא הצליח. נסו שוב.'; } }
}
function lockReset() { delete localPrefs.lock; save(); unlocked = false; showLock(false); leave(); }
function showLock(on) {
  let el = document.getElementById('lock');
  if (!on) { if (el) el.remove(); return; }
  if (el) return;
  el = document.createElement('div'); el.id = 'lock';
  el.setAttribute('style', 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:var(--surface);color:var(--ink);padding:24px;text-align:center');
  el.innerHTML = `<div style="max-width:320px"><div style="font-size:0;margin-bottom:10px"><span class="licon" style="display:inline-grid;width:64px;height:64px">${ic('lock')}</span></div>
    <h2 style="margin:0 0 6px">היומן נעול</h2><p class="hint" style="margin:0 0 16px">פותחים עם זיהוי פנים או טביעת אצבע.</p>
    <button class="btn wide" onclick="unlock(false)">פתיחה</button><p id="lockMsg" class="hint" style="color:var(--coral);min-height:1.4em"></p>
    <button class="ghost" onclick="lockReset()">לא מצליחים? התחברות מחדש עם Google</button></div>`;
  document.body.appendChild(el);
  unlock(true);
}
function lockCheck() { if (localPrefs.lock && !unlocked && S) showLock(true); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (localPrefs.lock && hiddenAt && Date.now() - hiddenAt > 60e3) { unlocked = false; lockCheck(); }
});

// Awake time: deep touch and face to face are kind 'awake'; tummy time stays its own kind, so its counts and trends hold.
const PLAY = { touch: ['feed', 'מגע עמוק'], tummy: ['tummy', 'זמן בטן'], face: ['user', 'פנים מול פנים'] };
function awakeLog(play) {
  if (play === 'tummy') return tummyLog(whenAt());
  add({ kind: 'awake', start: whenAt(), play }); closeSheet(); toast(`נרשם: ${PLAY[play][1]}`);
}
function tummyLog(at = Date.now()) {
  add({ kind: 'tummy', start: at }); closeSheet();
  toast(`נרשם זמן בטן · ${tummyToday() + 1} היום`);
}
function tummyDue() {
  if (ageMonths() >= 6 || S.active.sleep || S.active.breast) return false;
  const s = lastRealSleep(), tm = last('tummy');
  // Only early in the wake window: later on she is getting tired and sleep comes first.
  if (s && (Date.now() - s.end < 10 * MIN || Date.now() - s.end > wakeWindow()[0] * 0.9 * MIN)) return false;
  return !(tm && Date.now() - tm.start < HOUR);
}

// ---------- the agent learns her (PRD ד-33): her own rhythm from the last 7 days ----------
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), i = Math.floor(s.length / 2); return s.length % 2 ? s[i] : (s[i - 1] + s[i]) / 2; };
const minsTxt = m => m < 60 ? `${Math.round(m)} דק׳` : `${hmDur(m * MIN)} ש׳`;
function herPattern(off = 0) {
  const now = off ? startOfDay(Date.now()) - off * DAY : Date.now(), from = now - 7 * DAY;
  const sl = evs('sleep').filter(e => !e.rest && e.start > from && e.start < now).sort((a, b) => a.start - b.start);
  const gaps = []; // awake time before a good nap (30 min or more), day time only
  for (let i = 0; i < sl.length - 1; i++) {
    const nx = sl[i + 1], g = (nx.start - sl[i].end) / MIN, h = new Date(nx.start).getHours();
    if (g > 0 && g < 360 && h >= 7 && h < 21 && nx.end - nx.start >= 30 * MIN) gaps.push(g);
  }
  const fd = S.events.filter(e => (e.kind === 'breast' || e.kind === 'bottle') && e.start > from && e.start < now).sort((a, b) => a.start - b.start), fg = [];
  for (let i = 0; i < fd.length - 1; i++) { const g = (fd[i + 1].start - fd[i].start) / MIN; if (g > 20 && g < 360) fg.push(g); }
  const nights = {};
  sl.filter(e => isNightSleep(e.start)).forEach(e => { const k = isoDate(e.start - 6 * HOUR); nights[k] = Math.max(nights[k] || 0, e.end - e.start); });
  const nv = Object.values(nights);
  const daily = Array.from({ length: 7 }, (_, i) => counts(-(i + 1 + off))).filter(c => c.feeds + c.diapers > 0).map(c => c.feeds);
  return { wake: gaps.length >= 5 ? median(gaps) : null, wakeN: gaps.length, feedGap: fg.length >= 5 ? median(fg) : null,
    nightAvg: nv.length >= 3 ? nv.reduce((a, b) => a + b, 0) / nv.length : null, nightMax: nv.length ? Math.max(...nv) : null, nightN: nv.length,
    dailyFeeds: daily.length >= 4 ? median(daily) : null, days: daily.length };
}
// The window used for predictions: hers when there is enough data, kept within 25% of the age table.
function myWindow() {
  const [w0, w1] = wakeWindow(), p = herPattern();
  if (!p.wake) return { w: [w0, w1], mine: false };
  const c = x => Math.round(Math.min(w1 * 1.25, Math.max(w0 * 0.75, x)));
  return { w: [c(p.wake * 0.85), c(p.wake * 1.1)], mine: true, med: p.wake, n: p.wakeN };
}
function patternPanel() {
  const p = herPattern();
  if (!p.wake && !p.feedGap && !p.nightAvg) return '';
  // Two short lines: the title with the wake window, then feeds and the night.
  const l1 = p.wake ? `ערות לפני תנומה ${minsTxt(p.wake)}` : '';
  const l2 = [p.feedGap && `בין האכלות ${minsTxt(p.feedGap)}`, p.nightAvg && `לילה ${hmDur(p.nightAvg)} (שיא ${hmDur(p.nightMax)})`].filter(Boolean).join(' · ');
  return `<section class="panel" data-enter style="padding-block:10px;font-size:12.5px;line-height:1.6"><div class="pline"><b>הקצב שלה</b> · ${l1 || l2}</div>${l1 && l2 ? `<div class="pline">${l2}</div>` : ''}</section>`;
}

// ---------- the data guard (PRD ד-34): forgotten timers and missing logs come first ----------
const lastFeed = () => S.events.filter(e => e.kind === 'breast' || e.kind === 'bottle').sort((a, b) => b.start - a.start)[0];
function guardCards(timersOnly = false) {
  const now = Date.now(), h = new Date().getHours(), day = h >= 7 && h < 21, out = [], s = S.active.sleep, b = S.active.breast;
  if (s && now - s.start > (day ? 4 : 7) * HOUR) out.push({ key: 'g:sleep' + s.start, snooze: HOUR, no: 'עדיין ישנה', k: 'sleep', icon: 'sleep', title: `טיימר השינה רץ ${hmDur(now - s.start)}`,
    text: 'נשכח לעצור? בוחרים מתי היא התעוררה.', act: ['מתי התעוררה', "openSheet('fixSleep')"],
    why: why([whyData(`נרדמה ב-${hm(s.start)}.`), whyText('טיימר שנשכח משבש את סך השינה, את חיזוי התנומה ואת מה שהסוכן לומד על הקצב שלה.')]) });
  if (b) {
    const cur = b.segments.at(-1), paused = cur.end && now - cur.end > 20 * MIN, long = now - b.segments[0].start > HOUR;
    if (paused || long) { const t = cur.end || Math.min(now, cur.start + 20 * MIN);
      out.push({ key: 'g:breast' + b.segments[0].start, snooze: 30 * MIN, no: 'עדיין מניקה', k: 'feed', icon: 'feed', title: paused ? `ההנקה מושהית ${hmDur(now - cur.end)}` : `טיימר ההנקה פתוח ${hmDur(now - b.segments[0].start)}`,
        text: 'נשכח לסיים? אפשר לסיים בשעה שבה כנראה הסתיימה.', act: [`לסיים ב-${hm(t)}`, `breastFinish(${t})`],
        why: why([whyData(`התחילה ב-${hm(b.segments[0].start)}, הצד האחרון: ${SIDE[cur.side]}.`), whyText(paused ? 'השעה המוצעת היא תחילת ההשהיה.' : 'השעה המוצעת היא 20 דקות אחרי תחילת הצד האחרון.')]) }); }
  }
  if (!s && !b) { const nb = napBase(now);
    if (nb && now - nb >= NAP_ALERT && now - nb < HOUR) out.push({ key: 'g:nap' + nb, snooze: 2 * HOUR, no: 'עדיין ערה', k: 'sleep', icon: 'sleep', title: `${babyName()} נרדמה אחרי ההנקה?`,
      text: 'עוד לא סומנה שינה. אם נרדמה, בוחרים לפני כמה זמן.', act: ['נרדמה', "openSheet('sleep')"],
      why: why([whyData(`ההנקה הסתיימה ב-${hm(nb)}, ומאז לא נרשמה שינה.`), whyText('שינה שלא נרשמה משבשת את סך השינה ואת חיזוי התנומה.')]) }); }
  if (!timersOnly) { const dp = dupPairs();
    if (dp.length) out.push({ key: 'g:dup' + dp.map(([, d]) => d.id).join(''), snooze: 6 * HOUR, k: 'feed', icon: 'list', title: dp.length === 1 ? 'נראה שיש רישום כפול' : `נראה שיש ${dp.length} רישומים כפולים`,
      text: 'שני רישומים מאותו סוג באותה שעה. בודקים ומוחקים את הכפול.', act: ['לבדיקה', "openSheet('dups')"],
      why: why([whyText('קורה כששני ההורים רושמים את אותו הדבר. רישום כפול מנפח את הספירה ביעד 3-4-8, במגמות ובתובנות.')]) }); }
  if (!timersOnly && day && !s && !b) {
    const d = last('diaper'), f = lastFeed();
    if (d && now - d.start > 6 * HOUR && S.events.some(e => (e.kind === 'breast' || e.kind === 'bottle') && e.start > d.start)) out.push({ key: 'g:diaper' + d.start, snooze: 2 * HOUR, k: 'diaper', icon: 'diaper', title: `לא נרשם חיתול מאז ${hm(d.start)}`,
      text: 'שכחנו לרשום? אפשר להוסיף עכשיו, גם בדיעבד.', act: ['רישום חיתול', "openSheet('diaper')"],
      why: why([whyText('חיתולים הם הסימן הכי פשוט לכך שהיא אוכלת מספיק. רישום חסר יכול להציג פער שלא קיים.'), whySrc(SRC.nurse + ', עמ׳ 11 עד 12')]) });
    const fe = f && (f.end || f.start);
    if (ageMonths() < 2 && f && now - fe > 4 * HOUR) out.push({ key: 'g:feed' + f.start, snooze: 2 * HOUR, k: 'feed', icon: 'feed', title: `לא נרשמה האכלה מאז ${hm(fe)}`,
      text: 'אם שכחתם לרשום, אפשר להוסיף עכשיו. אם היא באמת לא אכלה, כדאי להציע הנקה.', act: ['הוספה בדיעבד', S.feeding === 'bottle' ? "openSheet('bottle')" : "openSheet('manualBreast')"],
      why: why([whyText('בשבועות הראשונים 8 עד 12 האכלות ביממה הן טווח רגיל, ומאכילים לפי סימני רעב.'), whySrc(SRC.nurse)]) });
  }
  return out.filter(c => !dismissed(c.key));
}
// A time typed as HH:MM, placed on the day closest to the old time (so 23:50 can mean last night).
function nearTime(v, ref) {
  const [h, m] = v.split(':').map(Number); const d = new Date(ref); d.setHours(h, m, 0, 0); const t = d.getTime();
  return [t - DAY, t, t + DAY].reduce((a, b) => Math.abs(b - ref) < Math.abs(a - ref) ? b : a);
}
function editTimes(id) {
  const e = S.events.find(x => x.id === id); if (!e) return;
  const sv = (document.getElementById('ed-s') || {}).value, ev = (document.getElementById('ed-e') || {}).value;
  if (!sv) return;
  const start = nearTime(sv, e.start); let end = e.end ? nearTime(ev || hm(e.end), e.end) : null;
  if (end != null) { while (end <= start) end += DAY; while (end - start > DAY) end -= DAY; }
  if (start > Date.now() + MIN || (end != null && end > Date.now() + MIN)) return toast('השעה עוד לא הגיעה. בודקים את השעות', false);
  if (end != null && end - start > 14 * HOUR) return toast('משך ארוך מדי. בודקים את השעות', false);
  const f = { start, t: start }; if (end != null) f.end = end;
  if (e.kind === 'breast' && e.segments && e.segments.length) {
    if (e.segments.length === 1) f.segments = [{ side: e.segments[0].side, start, end }];
    else {
      const d = start - e.start, segs = e.segments.map(g => ({ side: g.side, start: g.start + d, end: g.end + d })).filter(g => g.start < end);
      segs[segs.length - 1].end = end; f.segments = segs;
    }
  }
  Store.updateEvent(id, f); closeSheet(); toast(`השעה עודכנה · ${end != null ? hm(start) + '–' + hm(end) : hm(start)}`, false);
}
function wokeAt(at) {
  const a = S.active.sleep; if (!a) return;
  if (at <= a.start) return toast(`היא נרדמה ב-${hm(a.start)}. בוחרים שעה מאוחרת יותר`, false);
  sleepEnd(at);
}
// ---------- "when": now, a few minutes ago, or an exact time. Kept in draft: at (ms) or ago (minutes) ----------
const whenAt = () => draft.at ?? Date.now() - (draft.ago || 0) * MIN;
// HH:MM → the last time the clock showed it (so 23:50 typed at 00:10 is last night).
function clockAt(v) { const [h, m] = v.split(':').map(Number), d = new Date(); d.setHours(h, m, 0, 0); if (d.getTime() > Date.now()) d.setDate(d.getDate() - 1); return d.getTime(); }
const atLabel = at => (new Date(at).toDateString() === new Date().toDateString() ? '' : 'אתמול ') + hm(at);
function tooOld(at) { if (Date.now() - at <= 14 * HOUR) return false; toast('השעה עוד לא הגיעה, או שעברו יותר מ-14 שעות', false); return true; }
function whenPick(m) { draft.ago = m; delete draft.at; refreshSheet(); }
// The clock pill updates in place: redrawing the sheet would close the phone's time wheel while it turns.
function whenTime(inp) {
  if (!inp.value) return; draft.at = clockAt(inp.value); const l = atLabel(draft.at);
  inp.previousElementSibling.textContent = l; inp.parentElement.classList.add('on');
  inp.closest('.pills').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
  $sheet.querySelectorAll('[data-when]').forEach(e => { e.textContent = `${e.dataset.when} ב-${l}`; });
}
const clockPill = () => `<label class="tpill ${draft.at ? 'on' : ''}">${ic('clock')}<span>${draft.at ? atLabel(draft.at) : 'שעה אחרת'}</span><input type="time" aria-label="שעה אחרת" value="${draft.at ? hm(draft.at) : ''}" oninput="whenTime(this)" onclick="try{this.showPicker()}catch{}"></label>`;
// opts: [minutes, label]. tap: run this right away instead of only choosing.
const AGO = [[0, 'עכשיו'], [5, 'לפני 5 דק׳'], [10, 'לפני 10 דק׳'], [20, 'לפני 20 דק׳']];
const whenRow = (opts = AGO, tap) => `<div class="pills when">${opts.map(([m, l]) => tap ? `<button onclick="${tap}(Date.now()-${m}*MIN)">${l}</button>` : `<button aria-pressed="${!draft.at && (draft.ago || 0) === m}" onclick="whenPick(${m})">${l}</button>`).join('')}${clockPill()}</div>`;
// Main button text: "נרדמה עכשיו", or "נרדמה ב-21:40" once an exact time is chosen.
const whenText = (verb, now) => `<span data-when="${verb}">${draft.at ? `${verb} ב-${atLabel(draft.at)}` : now}</span>`;

// ---------- visit summary (PRD ד-35) ----------
let visitSpan = 7;
const ASKS = [
  ['פחות שינה', 'היא ישנה פחות מהטווח לגיל. האם זה תקין אצלה, ומה אפשר לשנות?'],
  ['חלונות הערות ארוכים', 'חלונות הערות שלה ארוכים מהטבלה. האם לנסות להרדים מוקדם יותר?'],
  ['השינה ירדה', 'השינה שלה ירדה בימים האחרונים. ממה זה יכול לנבוע?'],
  ['רוב ההנקות מתחילות', 'רוב ההנקות מתחילות באותו צד. האם זה משפיע על ההנקה או על צורת הראש?'],
  ['לא הגענו ליעד 3-4-8', 'לא הגענו ליעד 3-4-8. האם היא אוכלת מספיק?'],
  ['פחות האכלות מהרגיל שלה', 'היא אכלה פחות מהרגיל שלה. האם צריך לבדוק משהו?'],
];
const askFor = f => (ASKS.find(([p]) => f.title.startsWith(p)) || [])[1] || `${f.title}. האם זה תקין בגילה?`;
function visitData() {
  const n = visitSpan, to = startOfDay(Date.now()), from = to - n * DAY, inR = e => e.start >= from && e.start < to;
  const days = Array.from({ length: n }, (_, i) => counts(-(i + 1))).filter(c => c.feeds + c.diapers > 0), k = days.length || 1;
  const m = key => days.reduce((s, c) => s + c[key], 0) / k;
  const ev = S.events.filter(inR), br = ev.filter(e => e.kind === 'breast'), bo = ev.filter(e => e.kind === 'bottle');
  const nights = {}; ev.filter(e => e.kind === 'sleep' && !e.rest && isNightSleep(e.start)).forEach(e => { const d = isoDate(e.start - 6 * HOUR); nights[d] = Math.max(nights[d] || 0, e.end - e.start); });
  const nv = Object.values(nights), brs = br.filter(e => !e.noSide), r = brs.length ? brs.filter(e => e.segments[0].side === 'R').length / brs.length : null;
  const sig = new Set(); for (let i = 1; i <= n; i++) signalsOn(Date.now() - i * DAY).forEach(x => sig.add(SIGNALS.find(s => s[0] === x)?.[1]));
  const att = analyze().items.filter(x => x.tone === 'attention');
  return { n, days: days.length, feeds: m('feeds'), breast: br.length / k, bottle: bo.length / k, ml: m('ml'), brDur: br.length ? br.reduce((s, e) => s + e.end - e.start, 0) / br.length : 0,
    pee: m('pee'), poop: m('poop'), sleep: m('sleep'), naps: ev.filter(e => e.kind === 'sleep' && !e.rest && !isNightSleep(e.start)).length / k,
    nightAvg: nv.length ? nv.reduce((a, b) => a + b, 0) / nv.length : 0, nightMax: nv.length ? Math.max(...nv) : 0, right: r,
    goalDays: goalOn() || ageDays() <= 30 + n ? days.filter(c => c.feeds >= 8 && c.pee >= 4 && c.poop >= 3).length : null,
    spit: ['small', 'big'].map(x => ev.filter(e => (e.kind === 'breast' ? e.spit : e.kind === 'spit' && e.size) === x).length),
    tummy: ev.filter(e => e.kind === 'tummy').length / k, signals: [...sig].filter(Boolean), moments: moments().filter(x => x.at >= from),
    att, asks: att.map(askFor) };
}
const r1 = x => (Math.round(x * 10) / 10).toString();
function visitRows(v) {
  return [
    ['גיל', ageText()], ['האכלות ביום', r1(v.feeds)],
    v.breast && ['הנקות ביום', `${r1(v.breast)} · ממוצע ${dur(v.brDur)}`], v.bottle && ['בקבוקים ביום', `${r1(v.bottle)} · ${Math.round(v.ml)} מ״ל`],
    v.spit[0] + v.spit[1] > 0 && ['פליטות', `${v.spit[0]} קטנות · ${v.spit[1]} גדולות`],
    ['חיתולי פיפי ביום', r1(v.pee)], ['חיתולי קקי ביום', r1(v.poop)],
    ['שינה ביממה', `${hmDur(v.sleep)} ש׳`], ['תנומות ביום', r1(v.naps)],
    v.nightMax && ['הרצף הארוך בלילה', `${hmDur(v.nightAvg)} · שיא ${hmDur(v.nightMax)}`],
    v.right != null && ['התחלה בימין / שמאל', `${Math.round(v.right * 100)}% / ${Math.round((1 - v.right) * 100)}%`],
    v.goalDays != null && S.feeding !== 'bottle' && ['ימים ביעד 3-4-8', `${v.goalDays} מתוך ${v.days}`],
    ageMonths() < 6 && ['זמן בטן ביום', r1(v.tummy)],
    S.weights.length && ['שקילה אחרונה', `${fmtG(S.weights[S.weights.length - 1].g)} · ${dm(S.weights[S.weights.length - 1].at)}`],
  ].filter(Boolean);
}
function visitText() {
  const v = visitData();
  return [`סיכום ${v.n} הימים האחרונים (${v.days} ימי רישום)`, ...visitRows(v).map(([a, b]) => `${a}: ${b}`),
    v.signals.length ? `סימנים שסימנו: ${v.signals.join(', ')}` : '', v.moments.length ? `רגעים ראשונים: ${v.moments.map(x => x.l).join(', ')}` : '',
    v.asks.length || S.visitNotes ? '\nשאלות:' : '', ...v.asks.map(q => '• ' + q), ...(S.visitNotes || '').split('\n').filter(x => x.trim()).map(q => '• ' + q.trim())].filter(Boolean).join('\n');
}
function shareVisit() {
  const t = visitText();
  if (navigator.share) navigator.share({ title: 'סיכום לביקור', text: t }).catch(() => {}); else copyText(t);
}
function visit() {
  const v = visitData();
  return `<header class="vhead"><div><h1>סיכום לביקור</h1><p>לטיפת חלב או לרופאה · ${v.days} ימי רישום</p></div><button class="btn2 noprint" onclick="go('today')">${ic('next')}חזרה</button></header>
    <div class="grid"><div class="seg full noprint" role="group" aria-label="תקופה" data-enter>${[7, 14].map(d => `<button aria-pressed="${visitSpan === d}" onclick="visitSpan=${d};render()">${d} ימים</button>`).join('')}</div>
    <section class="panel" data-enter><header class="phead"><div><h2>בקצרה</h2><p>ממוצע ליום, בלי היום הנוכחי</p></div></header>
      <dl class="facts">${visitRows(v).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
      ${v.signals.length ? `<p class="evidence">${ic('spark')}<span>סימנים שסימנתם: ${v.signals.join(', ')}</span></p>` : ''}
      ${v.moments.length ? `<p class="evidence">${ic('check')}<span>רגעים ראשונים: ${v.moments.map(x => `${x.l} (${dm(x.at)})`).join(', ')}</span></p>` : ''}</section>
    <section class="panel tint" data-k="feed" data-enter><header class="phead"><div><h2>שאלות לשאול</h2><p>${v.asks.length ? 'מתוך מה שהסוכן שם לב אליו' : 'הסוכן לא מצא פערים מהחומר המקצועי'}</p></div></header>
      ${v.asks.length ? `<ol class="asks">${v.asks.map(q => `<li>${q}</li>`).join('')}</ol>` : ''}
      <div class="field"><label for="vn">שאלות שלנו (משותף לשני ההורים)</label><textarea id="vn" class="input area" rows="4" placeholder="שאלה בכל שורה" onchange="setS('visitNotes', this.value)">${(S.visitNotes || '').replace(/</g, '&lt;')}</textarea></div></section>
    <div class="pair noprint" data-enter><button class="btn" onclick="shareVisit()">${ic('doc')}שיתוף</button><button class="btn2" onclick="window.print()">הדפסה</button></div>
    <p class="src">הסיכום נוצר בטלפון, ויוצא ממנו רק כשלוחצים "שיתוף". משקל וגובה נמדדים בביקור עצמו.</p></div>`;
}

// ---------- her week (PRD ד-36): all the professional material, distilled into blocks by age ----------
// Rewritten in our own words, with the source page. Days are counted from birth.
const S_SL = 'מצגת השינה', S_NU = 'סיכום ההנקה', S_PL = 'התוכנית המשפחתית', S_NO = 'NOEL', S_HY = 'היגיינת שינה', S_OT = 'On-Track';
const WEEKS = [
  { from: 0, to: 7, title: 'השבוע הראשון: היכרות',
    see: [['בשעתיים הראשונות היא ערנית ומחפשת את השד, ואחר כך ישנה הרבה, בערך 20 שעות ביממה.', S_NU + ', עמ׳ 4 עד 5'],
      ['הקיבה קטנה כמו אגרוף: בערך 5 עד 7 מ״ל לארוחה ביום הראשון, 15 עד 20 ביום השני וכ-30 ביום השלישי. הקולוסטרום מספיק לה.', S_NU + ', עמ׳ 6 עד 7'],
      ['הלילה השני הוא בדרך כלל לילה ער עם רצון לינוק בלי הפסקה. זה צפוי, ולא סימן שחסר חלב.', S_NU + ', עמ׳ 9'],
      ['החלב מגיע בערך ביום 3 עד 5. ירידה של עד 10% ממשקל הלידה תקינה, והעלייה מתחילה ביום 4 עד 5.', S_NU + ', עמ׳ 9 ו-12']],
    do: [['הרבה עור לעור, ובמיוחד בשעות הראשונות אחרי הלידה: זה מאזן לה דופק, חום ונשימה, ועוזר להנקה.', S_NU + ', עמ׳ 4; ' + S_OT + ', עמ׳ 5'],
      ['מניקים לפי סימני רעב ולא לפי השעון: ליקוק שפתיים, ידיים לפה, חיפוש עם הראש. בכי הוא סימן מאוחר.', S_NU + ', עמ׳ 8'],
      ['אם כואב יותר מ-20 שניות אחרי החיבור, מנתקים בעדינות ומחברים מחדש.', S_NU + ', עמ׳ 14']],
    us: ['אמא: החלמה, הנקה, אוכל, שתייה ומנוחה, לפי כלל 5-5-5: 5 ימים במיטה, 5 על המיטה ו-5 ליד המיטה. אבא: אוכל, חיתולים, גרעפס, החזרה למיטה והגבלת ביקורים.', S_PL + ', שלב 1; ' + S_OT + ', עמ׳ 6'],
    call: ['כאב חזק, פצעים, קושי בהצמדה או חשש שהיא לא מקבלת מספיק: יועצת הנקה וטיפת חלב, מוקדם ולא מאוחר.', S_PL] },
  { from: 7, to: 14, title: 'שבוע 2: החלב כאן',
    see: [['הגוף מייצר בהתחלה יותר חלב ממה שצריך, ולומד מהדרישה שלה כמה לייצר.', S_NU + ', עמ׳ 10'],
      ['היא עשויה להיות ערה יותר בלילה וישנונית ביום, כמו בבטן. זה מסתדר עם הזמן.', S_NU + ', עמ׳ 10'],
      ['היעד ביממה: לפחות 8 הנקות, 4 חיתולים עם פיפי ו-3 עם קקי צהוב.', S_NU + ', עמ׳ 12'],
      ['עד יום 14 היא אמורה לחזור למשקל הלידה.', S_NU + ', עמ׳ 12'],
      ['הנקות צפופות בערב הן רגילות, ועוזרות לבנות את כמות החלב.', S_OT + ', עמ׳ 5']],
    do: [['מניקים מצד אחד עד שהיא משחררת לבד, ואז מציעים את הצד השני.', S_NU + ', עמ׳ 13'],
      ['בגודש: להניק הרבה, ולשים קומפרס קר כ-20 דקות.', S_NU + ', עמ׳ 15'],
      ['חלון הערות קצר, 15 דקות עד שעה. מחפשים סימני עייפות: פיהוק, הסטת מבט, בהייה.', S_SL + ', עמ׳ 6 עד 7']],
    us: ['ממשיכים בחלוקה של השבועיים הראשונים. כל אחד מקבל זמן מנוחה רצוף ביום.', S_PL + ', שלב 1'],
    call: ['אם חסר ביעד 3-4-8 יומיים ברצף, או שהיא לא חזרה למשקל הלידה: טיפת חלב.', S_NU + ', עמ׳ 12'] },
  { from: 14, to: 21, title: 'שבוע 3: עולים במשקל',
    see: [['מעכשיו העלייה במשקל היא לפחות 20 גרם ביום, בערך 150 גרם בשבוע.', S_NU + ', עמ׳ 12'],
      ['רפלקס הבהלה חזק, ודפוס השינה עדיין לא קבוע.', S_NO + ', חודש 1'],
      ['היא מעדיפה לישון עליכם. שינה על ההורים או במנשא היא שינה רגילה.', S_NO + ', חודש 1; ' + S_SL + ', עמ׳ 18'],
      ['גזים נפוצים מעכשיו ועד בערך 3 חודשים.', S_SL + ', עמ׳ 3'],
      ['מה רואים בחודש הראשון: נבהלת מרעש ותנועה, מסובבת ראש לקול, קשר עין קצר, הרבה תנועות ידיים ורגליים, והרמת ראש קצרה על הבטן.', S_OT + ', עמ׳ 8']],
    do: [['שינה קצרה היא שינה: מחזור שינה של תינוק הוא 15 עד 30 דקות, ו"תחזוקה" (ידיים, מנשא) מאריכה אותה.', S_SL + ', עמ׳ 4'],
      ['מעבירים למיטה רק אחרי השינה הפעילה, בערך 15 עד 20 דקות אחרי ההירדמות.', S_SL + ', עמ׳ 4 ו-18'],
      ['זמן בטן: הרבה פעמים קצרות, גם על החזה שלכם.', S_NO + ', חודש 1'],
      ['פחות זמן חגורה בסלקל ובכיסאות, ויותר זמן חופשי על משטח רך ויציב.', S_OT + ', עמ׳ 10']],
    call: ['אם היא מחזיקה את הראש תמיד לאותו צד, או זזה בצד אחד יותר מהשני: מספרים בטיפת חלב.', S_OT + ', עמ׳ 10'],
    us: ['אבא עובד מהבית: קובעים מראש שעת התחלה, הפסקת צהריים שבה הוא לוקח את התינוקת, ושעת סיום.', S_PL + ', שלב 2'] },
  { from: 21, to: 28, title: 'שבוע 4: יותר בכי',
    see: [['הבכי מתגבר בהדרגה לקראת שיא בשבועות 6 עד 8. זה שלב מוכר וזמני.', S_SL + ', עמ׳ 3'],
      ['היא מתחילה להתעניין יותר באנשים ובפנים.', S_SL + ', עמ׳ 3'],
      ['האכלות ארוכות ולפי דרישה הן עדיין הרגיל.', S_NO + ', חודש 1'],
      ['הבכי עולה מבערך שבוע 2, השיא סביב שבוע 6, ולרוב אחר הצהריים ובערב.', S_OT + ', עמ׳ 16']],
    do: [['אם היא לא מסמנת עייפות אחרי שעה עד שעה וחצי, יוצרים בעדינות תנאים לשינה.', S_SL + ', עמ׳ 7'],
      ['כשהיא מתנגדת להרדמה: מורידים גירויים, מרגיעים, ובודקים צורך אחר: רעב, גזים, חום, אור.', S_SL + ', עמ׳ 11'],
      ['מציצה של אצבע נקייה מרגיעה מאוד ברגעים קשים.', S_NU + ', עמ׳ 19'],
      ['בשעות הקשות: להחזיק קרוב, להציע שד, נדנוד או הליכה, רעש לבן ואור עמום. ולהוריד ציפיות מעצמכם.', S_OT + ', עמ׳ 16']],
    us: ['השבוע האחרון לפני שאבא חוזר למשרד: מתכננים יחד את מסירת הערב ואת חלוקת הלילה.', S_PL + ', שלב 3'],
    call: ['עצב, חרדה או הצפה משמעותיים אצל אחד מכם: לשתף אדם קרוב ולפנות לאחות טיפת חלב.', S_PL + ', תזכורות'] },
  { from: 28, to: 35, title: 'שבוע 5: חודש ראשון מאחוריכם',
    see: [['סביב שבוע 5 (מהתאריך הצפוי) מגיעה תקופת התפתחות: היצמדות, מצבי רוח ושיבושים בשינה ובאכילה.', S_SL + ', עמ׳ 3'],
      ['חלון הערות מתארך לשעה עד שעה וחצי, ו-4 עד 6 תנומות ביום.', S_SL + ', עמ׳ 6'],
      ['בכי עם דמעות מתחיל להופיע.', S_SL + ', עמ׳ 3']],
    do: [['בתקופת התפתחות: פחות גירויים, הרבה מגע, והרדמה בדרך הכי קלה.', S_SL + ', עמ׳ 3 ו-11'],
      ['זמן אבא: עור לעור, מנשא, מקלחת. כמה שיותר חוויות טובות אחד על אחד.', S_SL + ', עמ׳ 15'],
      ['יעד 3-4-8 נועד לחודש הראשון. ממשיכים להניק לפי דרישה.', S_NU + ', עמ׳ 11']],
    us: ['אבא חוזר למשרד. אחרי העבודה הוא לוקח את התינוקת לזמן משמעותי, ואמא מקבלת זמן לעצמה.', S_PL + ', שלב 3'] },
  { from: 35, to: 42, title: 'שבוע 6: מחפשת אתכם',
    see: [['היא מתעוררת הרבה כדי למצוא אתכם, ורוצה לישון עליכם.', S_NO + ', חודש 2'],
      ['היא מתחזקת, ומחזיקה את הראש לזמן קצר כשהיא על הרצפה.', S_NO + ', חודש 2'],
      ['שבועות 6 עד 8 הם שיא הבכי.', S_SL + ', עמ׳ 3'],
      ['חיוך חברתי מופיע בממוצע סביב שבוע 6, אצל חלק כבר בשבוע 4.', S_OT + ', עמ׳ 16']],
    do: [['זמן בטן 3 עד 5 פעמים ביום, קצר ונעים, כשאתם מולה.', S_OT + ', עמ׳ 16; ' + S_NO + ', חודש 2'],
      ['כשקשה, מתחלפים: מנוחה על אבא, עור לעור או טיול במנשא.', S_SL + ', עמ׳ 15'],
      ['בבקבוק, מחליפים צד בין האכלות, כמו בהנקה.', S_NO + ', חודש 2']],
    us: ['השיחה השבועית: מה היה הכי קשה, ומה כל אחד צריך השבוע.', S_PL + ', שיחה שבועית'] },
  { from: 42, to: 56, title: 'שבועות 7 ו-8: חיוך ראשון',
    see: [['חיוך רצוני, והחושים מתחדדים.', S_SL + ', עמ׳ 3'],
      ['סביב שבוע 8 (מהתאריך הצפוי) מגיעה עוד תקופת התפתחות.', S_SL + ', עמ׳ 3'],
      ['שיא הבכי עדיין כאן.', S_SL + ', עמ׳ 3'],
      ['קולות ראשונים כמו "אה" ו"או", ובשבועות 6 עד 8 היא מביאה את הידיים לאמצע הגוף.', S_OT + ', עמ׳ 16']],
    do: [['מתחילים לתמוך בשעון הביולוגי: אור טבעי כשהיא מתעוררת, ועמעום אורות בערב.', S_SL + ', עמ׳ 5 ו-10'],
      ['פחות ביקורים ויציאות אחר הצהריים ובערב.', S_SL + ', עמ׳ 10'],
      ['אמא הולכת לישון יחד עם התינוקת בתחילת הלילה, כדי לקבל רצף שינה.', S_SL + ', עמ׳ 16'],
      ['עונים לקולות שלה ומחכים לתור שלה. חפץ בניגודיות חזקה מזיזים לאט מצד לצד, והיא עוקבת.', S_OT + ', עמ׳ 16']],
    us: ['בלילה: אמא מניקה, ואבא מביא, מחליף, עושה גרעפס ומחזיר למיטה.', S_PL + ', לילות'] },
  { from: 56, to: 70, title: 'שבועות 9 ו-10: חודשיים',
    see: [['חלון ערות של שעה וחצי עד שעתיים, ו-4 עד 5 תנומות ביום.', S_SL + ', עמ׳ 6'],
      ['יותר ערנות ופחות שינה ביום.', S_SL + ', עמ׳ 3'],
      ['אם נרדמה והתעוררה אחרי 10 עד 15 דקות, זו מנוחה ולא תנומה, וחלון הערות ממשיך.', S_SL + ', עמ׳ 8']],
    do: [['טיול בוקר ואור שמש. ויטמין D בבוקר.', S_SL + ', עמ׳ 5'],
      ['בחלון הערות: פעילות, ותשומת לב לסימני מנוחה והחלפת פעילות.', S_SL + ', עמ׳ 5'],
      ['לפני הלילה: אורות נמוכים, גם באמבטיה, ושינה בחושך.', S_SL + ', עמ׳ 10'],
      ['לצאת החוצה כל יום, גם לעשר דקות: אור, אוויר ומרקמים חדשים מרגיעים.', S_OT + ', עמ׳ 11']],
    us: ['ממשיכים את מסירת הערב. גם לאבא מגיע זמן לאכול, להתקלח ולנוח.', S_PL + ', עקרונות'] },
  { from: 70, to: 84, title: 'שבועות 11 ו-12: גילוי הגוף',
    see: [['ידיים לפה וגילוי הגוף.', S_SL + ', עמ׳ 3'],
      ['שליטה טובה בראש, על הרצפה ובידיים.', S_NO + ', חודש 3'],
      ['סביב שבוע 12 (מהתאריך הצפוי) תקופת התפתחות.', S_SL + ', עמ׳ 3'],
      ['אולי שגרה רופפת, וחלק מהתנומות קצרות כשהיא לבד.', S_NO + ', חודש 3'],
      ['נשענת על האמות, מושיטה יד לצעצוע, צוחקת בקול ומזהה פנים מוכרות. חלק מהתינוקות מתהפכים מהבטן לגב.', S_OT + ', עמ׳ 17']],
    do: [['זמן ארוך יותר על הרצפה, לפי ההובלה שלה.', S_NO + ', חודש 3'],
      ['בלי גרביים, ופחות זמן בכיסאות ובסלקלים.', S_NO + ' Method'],
      ['מגיל 3 חודשים מעבירים למיטה 5 עד 10 דקות אחרי ההירדמות.', S_SL + ', עמ׳ 18']],
    us: ['פעם בשבוע בודקים יחד: האם כל אחד מקבל מספיק מנוחה, והאם צריך לבקש עזרה.', S_PL + ', שיחה שבועית'] },
  { from: 84, to: 119, title: 'שבועות 13 עד 17: לקראת 4 חודשים',
    see: [['חלון ערות של שעה וחצי עד שעתיים וחצי, ו-3 עד 5 תנומות ביום.', S_SL + ', עמ׳ 6'],
      ['הראש עגול מכל הצדדים, והיא זזה באופן שווה לשני הצדדים.', S_NO + ', חודש 4'],
      ['היא יונקת ביעילות, ואולי מתחילה להסתכל על האוכל שלכם.', S_NO + ', חודש 4']],
    do: [['לקראת "משבר 4 החודשים" שלבי השינה מתהפכים, ולכן כדאי להשכיב מוקדם יותר.', S_SL + ', עמ׳ 3'],
      ['תנאי שינה: חושך, רעש לבן להרדמה (לא כל הלילה), 20 עד 23 מעלות ולחות 40 עד 60.', S_SL + ', עמ׳ 18; ' + S_HY],
      ['תיאום ציפיות: התפתחות השינה לא ליניארית. יש עליות וירידות.', S_SL + ', עמ׳ 19']],
    us: ['זמן זוגי קצר כל יום, גם 15 עד 20 דקות.', S_PL + ', זוגיות ותמיכה'] },
  { from: 119, to: 150, title: 'שבועות 18 עד 21: משבר 4 החודשים',
    see: [['זה הזמן הנפוץ של "רגרסיית שינה": קפיצה גדולה במוח, וסביב שבוע 17 תקופת התפתחות.', S_NO + ', חודש 4; ' + S_SL + ', עמ׳ 3'],
      ['יותר התעוררויות בלילה. אכילה בלילה היא צורך, לא הרגל.', S_SL + ', עמ׳ 13 ו-19'],
      ['קצב קבוע יותר לתנומות, ולפעמים עדיין מעדיפה תנומות במגע.', S_NO + ', חודש 4']],
    do: [['תנאי שינה עקביים: חושך, רעש לבן ומיסוך גירויים.', S_SL + ', עמ׳ 18'],
      ['לא משווים לתינוקות אחרים. כל תינוק מתפתח בקצב שלו.', S_SL + ', עמ׳ 19'],
      ['הרדמות של יותר מחצי שעה, חלונות ערות בלילה או התעוררויות רבות במיוחד: אפשר להיעזר ביועצת שינה.', S_SL + ', עמ׳ 20']],
    us: ['מבקשים עזרה כשקשה, ולא מחכים לקריסה.', S_PL + ', הסכמות'] },
  { from: 150, to: 99999, title: 'מגיל 5 חודשים',
    see: [['השנה הראשונה מלאה בקפיצות, שיניים ומוצקים. רכבת הרים, וזה רגיל.', S_SL + ', עמ׳ 19'],
      ['ישנים בחדר ההורים לפחות עד חצי שנה, ובעדיפות עד שנה.', S_SL + ', עמ׳ 17']],
    do: [['סביב חצי שנה: מתעדכנים בהנחיות למזונות משלימים, וממשיכים להניק.', S_PL + ', חופשת לידה'],
      ['ממשיכים בזמן על הרצפה, בחוץ ועור לעור.', S_NO + ' Method'],
      ['נשארים קשובים לבכי, ביום ובלילה.', S_NO + ' Method']],
    us: ['מתכננים בהדרגה את החזרה לעבודה ואת המסגרת, בלי לחץ.', S_PL + ', חופשת לידה'] },
];
const IDEAS = [['לשים לב מה מרגיע אותה היום, ולכתוב את זה בהערה.', 13], ['פנים מול פנים כמה דקות: לדבר, לשיר ולחכות לתגובה שלה.', 14],
  ['לצאת החוצה, גם לעשר דקות: אור, אוויר ומרקמים חדשים.', 11], ['פחות צעצועים ורעש, יותר זמן שקט יחד.', 15],
  ['לנשום עמוק לפני שמגיבים. הרוגע שלכם עובר אליה.', 12], ['זמן חופשי על הרצפה, בלי כיסא ובלי חגורה.', 10],
  ['ללמוד אצלה את ההבדל בין "עייפה" ל"מוצפת".', 13], ['להוריד ציפיות להיום, ולבקש עזרה בלי אשמה.', 12]];
const ideaToday = () => IDEAS[Math.floor(startOfDay(Date.now()) / DAY) % IDEAS.length];
let weekOff = 0;
const blockIdx = (d = ageDays()) => Math.max(0, WEEKS.findIndex(b => d >= b.from && d < b.to));
const weekNo = () => Math.floor(ageDays() / 7) + 1;
const srcLine = arr => [...new Set(arr.filter(Boolean))].join(' · ');

// ---------- weekly assessment (PRD ד-37): her last 7 days against the material, and against last week ----------
function weekMetrics(off = 0) {
  const days = Array.from({ length: 7 }, (_, i) => counts(-(i + 1 + off))).filter(c => c.feeds + c.diapers + c.sleep > 0), k = days.length || 1;
  const m = key => days.reduce((s, c) => s + c[key], 0) / k, to = startOfDay(Date.now()) - off * DAY, from = to - 7 * DAY;
  const ev = S.events.filter(e => e.start >= from && e.start < to), p = herPattern(off);
  return { days: days.length, sleep: m('sleep') / HOUR, feeds: m('feeds'), pee: m('pee'), poop: m('poop'),
    naps: ev.filter(e => e.kind === 'sleep' && !e.rest && !isNightSleep(e.start)).length / k, tummy: ev.filter(e => e.kind === 'tummy').length / k,
    wake: p.wake, night: p.nightAvg };
}
function assess() {
  const n = norms(), m = weekMetrics(), d = ageDays(), rows = [], ok = m.days >= 3, recs = [];
  const row = (label, v, fmt, range, rangeTxt, low, high, lowTxt) => {
    if (!ok || v == null) { rows.push({ label, val: 'עוד אין מספיק נתונים', state: 'none' }); return; }
    const state = !range ? 'info' : v < range[0] ? 'low' : v > range[1] ? 'high' : 'in';
    rows.push({ label, val: fmt(v), range: rangeTxt, state, stTxt: state === 'low' && lowTxt ? lowTxt : STATE[state] });
    if (state === 'low' && low) recs.push(low); if (state === 'high' && high) recs.push(high);
  };
  if (n.total) row('שינה ביממה', m.sleep, v => `${hmDur(v * HOUR)} ש׳`, n.total, `${n.total[0]} עד ${n.total[1]} ש׳`,
    ['להתחיל לחפש סימני עייפות מוקדם יותר, ולהרדים בדרך הכי קלה.', S_SL + ', עמ׳ 7 ו-11'], null);
  if (n.naps) row('תנומות ביום', m.naps, r1, n.naps, `${n.naps[0]} עד ${n.naps[1]}`,
    ['אם היא עייפה ובוכה לקראת ערב, לנסות תנומה קצרה נוספת.', S_SL + ', עמ׳ 6'], null);
  row('ערה לפני תנומה טובה', m.wake, minsTxt, n.wake, `${minsTxt(n.wake[0])} עד ${minsTxt(n.wake[1])}`,
    ['חלונות קצרים יכולים להיות בסדר. אם יש התנגדות להרדמה, אולי היא לא עייפה מספיק: פעילות שקטה ולחכות לסימנים.', S_SL + ', עמ׳ 11'],
    [`להתחיל לחפש סימני עייפות כבר אחרי ${minsTxt(n.wake[0])} של ערות.`, S_SL + ', עמ׳ 6 ו-7']);
  if (d < 42 && S.feeding !== 'bottle') row('האכלות ביום', m.feeds, r1, [8, 12], '8 עד 12, לפעמים יותר',
    ['להציע הנקה בכל סימן רעב, גם כשלא עבר הרבה זמן.', S_NU + ', עמ׳ 8'], null);
  if (d >= 4 && d < 35 && S.feeding !== 'bottle') {
    row('חיתולי פיפי ביום', m.pee, r1, [4, 99], 'לפחות 4', ['פחות חיתולים מהיעד: להציע יותר הנקות, ולהתייעץ עם טיפת חלב אם זה נמשך.', S_NU + ', עמ׳ 12'], null);
    row('חיתולי קקי ביום', m.poop, r1, [3, 99], 'לפחות 3', null, null);
  }
  if (d >= 28 && ageMonths() < 4) row('זמן בטן ביום', m.tummy, r1, [3, 99], '3 עד 5 פעמים ביום', ['זמן בטן 3 עד 5 פעמים ביום, קצר ונעים, כשאתם מולה.', S_OT + ', עמ׳ 16'], null, 'כדאי להוסיף');
  else if (ageMonths() < 6) row('זמן בטן ביום', m.tummy, r1, [0.5, 99], 'אין יעד, רק תדירות', ['זמן בטן: ' + tummyText(), S_NO], null, 'כדאי להוסיף');
  // growth: this week against the one before
  const pm = weekMetrics(7), trend = [];
  if (ok && pm.days >= 3) {
    const per = periodNow(), cmp = (label, a, b, fmt, dir, eps) => {
      if (a == null || b == null || Math.abs(a - b) < eps) return;
      const up = a > b, good = dir === 0 || (dir > 0) === up;
      trend.push({ label, txt: `${up ? 'עלייה' : 'ירידה'}, מ-${fmt(b)} ל-${fmt(a)}`, good });
    };
    cmp('חלון ערות', m.wake, pm.wake, minsTxt, 1, 5);
    cmp('תנומות ביום', m.naps, pm.naps, r1, -1, 0.5);
    cmp('שינה ביממה', m.sleep, pm.sleep, v => `${hmDur(v * HOUR)} ש׳`, 0, 0.5);
    cmp('הרצף הארוך בלילה', m.night, pm.night, v => hmDur(v), 1, 20 * MIN);
    trend.note = trend.some(t => !t.good) ? (per ? `חלק מהשינויים הפוכים מהכיוון הצפוי. זה מתאים לתקופת ההתפתחות של סביב שבוע ${per.w}, וזה זמני.` : 'חלק מהשינויים הפוכים מהכיוון הצפוי. שינויים משבוע לשבוע רגילים. אם זה נמשך, שווה לבדוק.')
      : trend.length ? 'השינויים בכיוון הצפוי עם הגיל: חלונות ארוכים יותר, פחות תנומות ורצף לילה ארוך יותר.' : 'שבוע יציב, בלי שינויים גדולים.';
  }
  const b = WEEKS[blockIdx()];
  return { m, rows, trend, recs: [...recs, ...b.do].slice(0, 3), days: m.days };
}
const STATE = { in: 'בטווח', low: 'מתחת לטווח', high: 'מעל הטווח', info: '', none: '' };
function weekCard() {
  const i = Math.min(WEEKS.length - 1, Math.max(0, blockIdx() + weekOff)), b = WEEKS[i], cur = weekOff === 0;
  const a = cur ? assess() : null, recs = cur ? a.recs : b.do;
  const li = arr => `<ul class="wk">${arr.map(([t]) => `<li>${t}</li>`).join('')}</ul>`;
  return `<section class="panel tint" data-k="feed" data-enter><header class="phead"><div><h2>${cur ? 'השבוע שלה' : b.title}</h2><p>${cur ? `שבוע ${weekNo()} · ${b.title}` : (i > blockIdx() ? 'מה מחכה בהמשך' : 'מה היה')}</p></div>
      <div class="wnav"><button class="ibtn" aria-label="הבלוק הקודם" ${i === 0 ? 'disabled' : ''} onclick="weekOff--;render()">${ic('next')}</button><button class="ibtn flip" aria-label="הבלוק הבא" ${i === WEEKS.length - 1 ? 'disabled' : ''} onclick="weekOff++;render()">${ic('next')}</button></div></header>
    <h3 class="subh">מה צפוי</h3>${li(b.see)}
    <h3 class="subh">${cur ? 'מה כדאי לעשות השבוע' : 'מה כדאי לעשות'}</h3>${li(recs)}
    <p class="evidence">${ic('user')}<span><strong>בשבילכם:</strong> ${b.us[0]}</span></p>
    ${cur ? `<p class="evidence">${ic('spark')}<span><strong>רעיון קטן להיום:</strong> ${ideaToday()[0]}</span></p>` : ''}
    ${why([b.call ? whyText('<strong>מתי לפנות:</strong> ' + b.call[0]) : '', cur && a.recs.length && a.recs[0] !== b.do[0] ? whyText('ההמלצה הראשונה נבחרה לפי הנתונים שלה השבוע.') : '', whySrc(srcLine([...b.see, ...recs, b.us, b.call, cur && [0, S_OT + ', עמ׳ ' + ideaToday()[1]]].map(x => x && x[1])))])}
    ${cur ? '' : `<button class="link" onclick="weekOff=0;render()">חזרה לשבוע הנוכחי</button>`}</section>`;
}
function assessCard() {
  const a = assess();
  return `<section class="panel" data-enter><header class="phead"><div><h2>איפה היא ביחס לחומר</h2><p>${a.days ? `ממוצע של ${a.days} ימים אחרונים, בלי היום` : 'צריך כמה ימים של רישום'}</p></div></header>
    <dl class="assess">${a.rows.map(r => `<div data-s="${r.state}"><dt>${r.label}</dt><dd><b>${r.val}</b>${r.range ? `<small>${r.stTxt ? r.stTxt + ' · ' : ''}${r.range}</small>` : ''}</dd></div>`).join('')}</dl>
    ${a.trend.note ? `<h3 class="subh">מול השבוע הקודם</h3><ul class="wk">${a.trend.map(t => `<li>${t.label}: ${t.txt}</li>`).join('')}</ul><p class="hint">${a.trend.note}</p>` : `<p class="hint">ההשוואה לשבוע הקודם תופיע אחרי שבועיים של רישום.</p>`}
    ${why([whyText('הטווחים לפי טבלת השינה לגיל (חלון ערות, תנומות וסך שינה), יעד 3-4-8 בחודש הראשון, ו-8 עד 12 האכלות בשבועות הראשונים. כל תינוק שונה, והטבלה היא נקודת התחלה.'), whySrc(srcLine([S_SL + ', עמ׳ 6 ו-19', S_NU + ', עמ׳ 12', S_PL, S_NO, S_OT + ', עמ׳ 16']))])}</section>`;
}

// ---------- one "now" card (PRD ד-32): the app answers one question, "what do we do now?" ----------
const endOfToday = () => startOfDay(Date.now()) + DAY;
const dismissed = k => (localPrefs.dismiss || {})[k] > Date.now();
function notNow(k, until = endOfToday()) { localPrefs.dismiss = { ...(localPrefs.dismiss || {}), [k]: until }; save(); render(); }
const firstSentence = s => { const m = String(s).match(/^.+?[.!?](\s|$)/); return m ? m[0].trim() : s; };
const restAfterFirst = s => String(s).slice(firstSentence(s).length).trim();
// A "why?" block, closed by default: the full explanation, the data, contacts and the source.
function why(parts) {
  const body = parts.filter(Boolean).join('');
  return body ? `<details class="why"><summary>למה?</summary>${body}</details>` : '';
}
const whyText = t => t ? `<p class="hint">${t}</p>` : '';
const whyData = t => t ? `<p class="evidence">${ic('chart')}<span>${t}</span></p>` : '';
const whySrc = t => t ? `<p class="src">מתוך: ${t}</p>` : '';
// Candidates in priority order. Each: { key, k, icon, title, text, act:[label, onclick], why, snooze }
function nowCandidates() {
  const out = [...guardCards()], now = Date.now(), s = lastRealSleep();
  // 0. the data guard (ד-34) comes first: it fixes the base for everything else
  // 1. after a feed (custom card with its own checklist)
  const hc = handoffCard(); if (hc) out.push({ key: 'handoff', html: hc });
  // 2. 3-4-8 missing
  if (goalOn() && goalJudgeable() && ageDays() >= 4 && goalMissing().length) out.push({ key: 'goal348', k: 'feed', icon: 'feed', title: 'חסר ביעד 3-4-8',
    text: 'להציע הנקה בכל סימן רעב.', act: ['ליעד המלא', "go('today')"],
    why: why([whyData(`אתמול (06:00 עד 06:00): ${goalMissing().join(', ')}.`), whyText('היעד מהרגע שהחלב מגיע: לפחות 8 הנקות, 4 חיתולים עם פיפי ו-3 עם קקי ביממה. אם זה חוזר, כדאי לפנות ליועצת הנקה או לאחות טיפת חלב.'), contactChip('nurse'), contactChip('tipa'), whySrc(SRC.nurse + ', עמ׳ 11 עד 12')]) });
  // 3. the agent's top "worth a look" (3-4-8 is already above)
  const top = analyze().items.find(x => x.tone === 'attention' && x.title !== 'לא הגענו ליעד 3-4-8');
  if (top) out.push({ key: 'agent:' + top.title, k: 'sleep', icon: 'spark', title: top.title, text: firstSentence(top.body), act: ['לכל התובנות', "insightTab='agent';go('insights')"],
    why: why([whyText(restAfterFirst(top.body)), whyData(top.evidence), ...(top.contact || []).map(contactChip), whySrc(top.src)]) });
  // 4. awake a long time (newborns, p.7)
  if (ageMonths() < 2 && s && !S.active.sleep && !S.active.breast && now - s.end >= 60 * MIN) out.push({ key: 'awake', snooze: 30 * MIN, k: 'sleep', icon: 'sleep', title: `ערה כבר ${hmDur(now - s.end)}`,
    text: 'זמן לנסות להירדם: הנקה, תנועה, ידיים או מנשא.', act: ['נרדמה', "openSheet('sleep')"],
    why: why([whyText('עד גיל חודשיים כדאי לייצר תנאים לשינה אחרי שעה עד שעה וחצי של ערות, גם בלי סימני עייפות. סימנים לחפש: פיהוק, הסטת מבט, שפשוף עיניים, בהייה.'), whySrc(SRC.sleep + ', עמ׳ 7')]) });
  // 5. tummy time, early in the wake window
  if (tummyDue()) out.push({ key: 'tummy', k: 'solid', icon: 'tummy', title: 'זמן טוב לזמן בטן',
    text: tummyText(), act: ['עשינו עכשיו', 'tummyLog()'],
    why: why([whyText(`${TUMMY_SAFE} כדאי לחכות קצת אחרי האכלה (ידע כללי). הרבה פעמים קצרות עדיף על פעם אחת ארוכה.`), whyData(tummyToday() ? `היום: ${tummyToday() === 1 ? 'פעם אחת' : tummyToday() + ' פעמים'}.` : 'היום עוד לא היה זמן בטן.'), whySrc(SRC.noel)]) });
  // 6. evening handoff
  const ph = phase(), hr = new Date().getHours();
  if (ph && ph.k === 'office' && hr >= 17 && hr < 21 && S.eveningAck !== isoDate(now)) out.push({ key: 'evening', k: 'sleep', icon: 'home', title: 'אבא בבית: זמן מסירה',
    text: 'אבא לוקח את התינוקת, ואמא מקבלת זמן לעצמה.', act: ['קיבלנו', "setS('eveningAck', isoDate(Date.now()))"],
    why: why([eveningGame(), whyText('אבא לוקח את התינוקת לפרק זמן משמעותי ודואג לארוחת הערב. אמא: מקלחת, אוכל, מנוחה או הליכה קצרה.'), whySrc(SRC.plan)]) });
  // 7. a development period has started
  const per = periodNow();
  if (per) out.push({ key: 'period' + per.w, k: 'feed', icon: 'spark', title: `תקופת התפתחות: סביב שבוע ${per.w}`,
    text: 'כמה ימים של היצמדות ושינה משובשת הם צפויים, וזה זמני.', act: ['סימנים ומשחקים', "insightTab='dev';go('insights')"],
    why: why([whyText(per.know.join(' ')), whySrc(SRC.sleep + ', עמ׳ 3')]) });
  // 7b. a new block of "her week" (ד-36), first two days
  const bi = blockIdx(), bl = WEEKS[bi];
  if (bi > 0 && ageDays() - bl.from < 2) out.push({ key: 'block' + bi, k: 'feed', icon: 'bulb', title: `שבוע חדש: ${bl.title}`,
    text: bl.see[0][0], act: ['מה מחכה השבוע', "insightTab='agent';weekOff=0;go('insights')"], why: why([whyText(bl.do[0][0]), whySrc(bl.see[0][1])]) });
  // 8. weekly talk, on its day, in the evening
  if (isWeeklyDay() && hr >= 19 && hr < 23) out.push({ key: 'weekly', k: 'feed', icon: 'user', title: 'הערב: שיחה שבועית',
    text: '15 דקות בזמן רגוע, חמש שאלות.', act: ['לשאלות', "insightTab='agent';go('insights')"], why: why([whySrc(SRC.plan)]) });
  return out.filter(c => !dismissed(c.key));
}
function cardHtml(c) {
  return `<section class="panel tint nowcard" data-k="${c.k}" data-enter><div class="row"><span class="licon">${ic(c.icon)}</span><div><strong>${c.title}</strong><small>${c.text}</small></div></div>
    <div class="pair"><button class="btn" onclick="${c.act[1]}">${c.act[0]}</button><button class="btn2" onclick="notNow('${c.key.replace(/'/g, '')}'${c.snooze ? `, Date.now() + ${c.snooze}` : ''})">${c.no || 'לא עכשיו'}</button></div>${c.why || ''}</section>`;
}
function nowCard() {
  const c = nowCandidates()[0];
  if (!c) return `<section class="panel nowcard calm" data-enter><div class="row"><span class="licon">${ic('check')}</span><div><strong>הכול בסדר כרגע</strong><small>אין משהו שצריך לעשות. רושמים כשקורה משהו.</small></div></div></section>`;
  return c.html || cardHtml(c);
}
function statusLine() {
  const b = last('breast'), s = lastRealSleep(), parts = [];
  if (!S.active.sleep && s) parts.push(`ערה ${dur(Date.now() - s.end)}`);
  if (b && !S.active.breast) parts.push(`הנקה אחרונה ${hm(b.end)}`, `הבא: ${SIDE[nextSide()]}`);
  return parts.length ? parts.join(' · ') : 'עוד אין רישומים';
}
function homeActions() {
  const main = S.feeding === 'bottle' ? ['bottle', 'sleep', 'diaper'] : S.feeding === 'breast' ? ['breast', 'sleep', 'diaper', 'bottle'] : ['breast', 'bottle', 'sleep', 'diaper'];
  return [...main, 'tummy', 'pump', ...(ageMonths() >= 5 ? ['solid'] : []), 'awake', 'weight'];
}
const WEEKDAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const isWeeklyDay = () => new Date().getDay() === Number(S.weeklyDay ?? 5);

// ---------- development periods (PRD ד-27 to ד-30) ----------
// Timing from the sleep presentation (weeks 5, 8, 12, 17). Structure inspired by Wonder Weeks;
// every text here is our own wording, not theirs.
const devBase = () => new Date(S.baby.due || S.baby.birth).getTime();
const devWeek = (t = Date.now()) => Math.floor((t - devBase()) / DAY / 7);
const dayKey = (t = Date.now()) => 'd' + isoDate(t).replace(/-/g, '');
const SIGNALS = [['cry', 'בוכה יותר מהרגיל'], ['feed', 'רוצה לינוק יותר'], ['sleep', 'ישנה פחות או קצר יותר'], ['cling', 'רוצה להיות רק על הידיים'], ['eat', 'מתפזרת בהנקה או אוכלת פחות']];
const PERIODS = [
  { w: 5, title: 'תקופה ראשונה · סביב שבוע 5', know: ['החושים מתחדדים, והיא ערה ומתעניינת יותר בסביבה. זה יכול להציף.', 'שיא הבכי מגיע בשבועות 6 עד 8. בכי הוא דרך לבקש קרבה, לא הרגל שנוצר.'],
    tip: ['פחות זה יותר: הפנים, הקול והמגע שלכם הם הגירוי הכי טוב בשבילה. לא צריך עוד צעצועים.', S_OT + ', עמ׳ 15'],
    skills: [['smile', 'חיוך חברתי ראשון'], ['tears', 'דמעות ראשונות'], ['alert', 'נשארת ערה ומתבוננת זמן ארוך יותר'], ['voice', 'נרגעת או מסתובבת לקול שלכם']],
    games: [['face', 'פנים קרובות', 'להחזיק אותה במרחק 20 עד 30 ס״מ מהפנים, לדבר לאט ולחייך. דקה או שתיים מספיקות.', 'smile'], ['skin', 'עור לעור', 'לשכב איתה על החזה, בלי חולצה, ולנשום לאט. מרגיע את שניכם.'], ['rattle', 'רשרוש לאט', 'להזיז צעצוע מרשרש לאט מצד לצד ולראות אם היא מחפשת את הקול.', 'voice']] },
  { w: 8, title: 'תקופה שנייה · סביב שבוע 8', know: ['יותר ערנות, יותר קולות ויותר עניין בפנים. השינה יכולה להשתבש לכמה ימים.', 'שיא הבכי עדיין כאן. זה חולף, ואין צורך "לתקן" אותו.'],
    tip: ['מתכוננים מראש לשעות הקשות של אחר הצהריים והערב: אוכל מוכן, פחות תוכניות, ומי שנח יותר לוקח אותה.', S_OT + ', עמ׳ 16'],
    skills: [['coo', 'משמיעה קולות כמו "אה" ו"או"'], ['hands', 'מגלה את הידיים ומסתכלת עליהן'], ['midline', 'מביאה את הידיים לאמצע הגוף'], ['track', 'עוקבת בעיניים אחרי פנים או חפץ'], ['head', 'מרימה ראש לרגע בזמן בטן']],
    games: [['turns', 'שיחה בתורות', 'לחכות שהיא תשמיע קול, לענות לה, ולחכות שוב. היא לומדת שהקול שלה עושה משהו.', 'coo'], ['contrast', 'שחור-לבן', 'להראות ספר או כרטיס עם ניגודיות חזקה, קרוב לפנים, ולתת לה להסתכל כמה שהיא רוצה.', 'track'], ['tummy', 'בטן על החזה', 'זמן בטן קצר כשהיא שוכבת על החזה שלכם וקרובה לפנים שלכם.', 'head']] },
  { w: 12, title: 'תקופה שלישית · סביב שבוע 12', know: ['התנועות נעשות רכות ומכוונות יותר, והקולות מגוונים יותר.', 'בזמן הנקה היא עשויה להתעניין בסביבה יותר מבאוכל. אם זה קורה, להניק במקום שקט ומעומעם.'],
    tip: ['זמן חופשי על הרצפה, ופחות זמן בכיסאות ובסלקלים. כך היא מתחזקת בקצב שלה.', S_OT + ', עמ׳ 10'],
    skills: [['follow', 'עוקבת בתנועה חלקה מצד לצד'], ['laugh', 'צוחקת בקול'], ['mouth', 'מביאה ידיים לפה ומשחקת בהן'], ['arms', 'נשענת על האמות בזמן בטן']],
    games: [['slow', 'מעקב איטי', 'להזיז צעצוע לאט מצד לצד, ולתת לה לעקוב בעיניים ובראש.', 'follow'], ['songs', 'שירים עם ידיים', 'שירי ילדים עם תנועות ידיים, מול הפנים שלה.', 'laugh'], ['mirror', 'מראה בטוחה', 'מראה לתינוקות ליד המזרן בזמן בטן.', 'arms']] },
  { w: 17, title: 'תקופה רביעית · סביב שבוע 17', know: ['קרוב למשבר 4 חודשים: השינה נעשית קלה יותר ויש יותר יקיצות. זה חלק מההתבגרות של השינה.', 'כדאי להשכיב לישון מוקדם יותר, ולהוריד גירויים בערב.'],
    tip: ['לצאת החוצה כל יום, גם לעשר דקות. אור ואוויר מרגיעים אותה ואתכם, ועוזרים לשעון הביולוגי.', S_OT + ', עמ׳ 11'],
    skills: [['reach', 'מושיטה יד ותופסת חפץ'], ['roll', 'מתהפכת מהבטן לגב'], ['play', 'משחקת בקול: צווחות, צחוק ו"שיחות"'], ['shy', 'מזהה פנים מוכרות, ומתביישת מזרים']],
    games: [['reachgame', 'קרוב להישג יד', 'להניח צעצוע קרוב אליה ולתת לה זמן להושיט יד ולתפוס.', 'reach'], ['peek', 'איפה אבא?', 'להסתיר את הפנים בידיים או בחיתול ולהופיע שוב.', 'play'], ['rollhelp', 'התהפכות בעזרה', 'לעזור לה בעדינות להתגלגל מצד לצד על המזרן.', 'roll']] },
  { w: 26, gen: true, title: 'תקופה חמישית · סביב חצי שנה', know: ['היא מתחילה להבין מרחק: שאתם יכולים להתרחק ממנה. לכן היא עלולה לבכות כשאתם יוצאים מהחדר.', 'התיאבון והשינה יכולים להשתנות לכמה ימים. זה זמני.'],
    tip: ['כשיוצאים מהחדר, אומרים לה "אני כאן, תכף חוזר", וחוזרים. כך היא לומדת שהמרחק נגמר.', ''],
    skills: [['sit', 'יושבת עם תמיכה קלה'], ['pass', 'מעבירה חפץ מיד ליד'], ['babble', 'ממלמלת הברות כמו "בא-בא"'], ['protest', 'מוחה כשאתם מתרחקים']],
    games: [['inout', 'פנימה והחוצה', 'קופסה וכמה חפצים גדולים ובטוחים: מכניסים, מוציאים, ושוב מההתחלה.', 'pass'], ['door', 'הנה אני', 'יוצאים לרגע מאחורי הדלת וחוזרים עם חיוך, ואומרים לה מה קורה.', 'protest'], ['echo', 'הד הברות', 'חוזרים על ההברות שלה, ומחכים שתענה.', 'babble']] },
  { w: 39, gen: true, title: 'תקופה שישית · סביב 9 חודשים', know: ['היא מתחילה לסדר את העולם לקבוצות: רך וקשה, מוכר וזר. החשש מזרים יכול להתחזק.', 'היא זזה יותר: מתקדמת על הרצפה בדרך שלה, ונעמדת בעזרה.'],
    tip: ['נותנים שם לדברים: "זה רך", "זה קר". המילים עוזרות לה לסדר את מה שהיא מרגישה.', ''],
    skills: [['crawl', 'מתקדמת על הרצפה (זחילה או בדרך שלה)'], ['pull', 'נעמדת בעזרת רהיט'], ['pincer', 'אוספת חפץ קטן באגודל ובאצבע'], ['wave', 'מנופפת "ביי" או מוחאת כפיים']],
    games: [['textures', 'סלסלת מרקמים', 'כמה חפצים בטוחים ממרקמים שונים: ספוג, עץ, בד. היא נוגעת, ואתם אומרים את השם.', 'pincer'], ['reachfar', 'אל הצעצוע', 'מניחים צעצוע במרחק קצר, ומעודדים אותה להגיע אליו.', 'crawl'], ['clap', 'שירים עם תנועות', 'שירים עם מחיאות כפיים ונפנוף, שוב ושוב.', 'wave']] },
  { w: 52, gen: true, title: 'תקופה שביעית · סביב שנה', know: ['היא מבינה שדברים קורים בסדר מסוים, ומתחילה לחקות את מה שאתם עושים.', 'צעדים ראשונים יכולים להגיע עכשיו או בחודשים הבאים. הטווח רחב.'],
    tip: ['מספרים לה מה יקרה עכשיו: "קודם אמבטיה, אחר כך פיג׳מה". סדר קבוע נותן לה ביטחון.', ''],
    skills: [['steps', 'צעדים עם תמיכה או לבד'], ['word', 'מילה ראשונה עם משמעות'], ['point', 'מצביעה על מה שהיא רוצה'], ['imitate', 'מחקה פעולה: מסרקת, מדברת בטלפון, מנגבת']],
    games: [['tower', 'מגדל', 'כוסות או קוביות: בונים, היא מפילה, ובונים שוב.', 'imitate'], ['walkhold', 'הליכה בידיים', 'אוחזים בשתי הידיים שלה ונותנים לה להוביל.', 'steps'], ['whereis', 'איפה ה...?', 'שואלים "איפה הכלב?" בספר תמונות, ומחכים שתצביע.', 'point']] },
];
const GEN_SRC = 'מחצי שנה: אבני דרך כלליות לגיל, לא מהחומר המקצועי';
function periodState(p, wk = devWeek()) { return wk < p.w - 1 ? 'future' : wk <= p.w ? 'now' : 'past'; }
const periodNow = (wk = devWeek()) => PERIODS.find(p => periodState(p, wk) === 'now');
const periodNext = (wk = devWeek()) => periodNow(wk) || PERIODS.find(p => periodState(p, wk) === 'future');
const periodStart = p => devBase() + (p.w - 1) * 7 * DAY;
const signalsOn = (t = Date.now()) => (S.dev.signals || {})[dayKey(t)] || [];
function recentSignals(days = 3) { const s = new Set(); for (let i = 0; i < days; i++) signalsOn(Date.now() - i * DAY).forEach(k => s.add(k)); return [...s]; }
function toggleSignal(k) {
  const cur = [...signalsOn()], i = cur.indexOf(k); if (i < 0) cur.push(k); else cur.splice(i, 1);
  S.dev.signals[dayKey()] = cur; Store.updateFamily({ [`shared.dev.signals.${dayKey()}`]: cur }); buzz(); render();
}
function toggleSkill(k) {
  const on = (S.dev.skills || {})[k]?.at, v = on ? null : { at: Date.now() };
  S.dev.skills[k] = v; Store.updateFamily({ [`shared.dev.skills.${k}`]: v }); buzz();
  if (!on) toast('נשמר ברגעים הראשונים', false);
  render();
}
const gamesToday = () => (S.dev.games || {})[dayKey()] || [];
function toggleGame(k) {
  const cur = [...gamesToday()], i = cur.indexOf(k); if (i < 0) cur.push(k); else cur.splice(i, 1);
  S.dev.games[dayKey()] = cur; Store.updateFamily({ [`shared.dev.games.${dayKey()}`]: cur }); buzz(); render();
}
const skillLabel = k => (allSkills().find(s => s.k === k) || {}).l || '';
const allSkills = () => PERIODS.flatMap(p => p.skills.map(([k, l]) => ({ k, l, p })));
function moments() { return allSkills().filter(s => S.dev.skills?.[s.k]?.at).map(s => ({ ...s, at: S.dev.skills[s.k].at })).sort((a, b) => b.at - a.at); }
function timeline() {
  const nx = periodNext(), max = Math.max(20, (nx ? nx.w : PERIODS[PERIODS.length - 1].w) + 4), pos = w => `${Math.max(0, Math.min(100, w / max * 100))}%`, now = (Date.now() - devBase()) / DAY / 7;
  return `<div class="tl" aria-hidden="true"><div class="tl-bar">${PERIODS.map(p => `<span class="tl-p ${periodState(p)}" style="inset-inline-start:${pos(p.w - 1)};width:${pos(2)}"></span>`).join('')}
    <span class="tl-now" style="inset-inline-start:${pos(Math.min(Math.max(now, 0), max))}"></span></div>
    <div class="tl-lbl">${[0, ...PERIODS.map(p => p.w).filter(w => w <= max), ...(max === 20 ? [20] : [])].map(w => `<span style="inset-inline-start:${pos(w)}">${w}</span>`).join('')}</div></div>`;
}
function periodStatus(p) {
  const st = periodState(p), d = Math.ceil((periodStart(p) - Date.now()) / DAY);
  if (st === 'future') return d <= 1 ? 'מתחילה בימים הקרובים' : `בעוד כ-${d} ימים (מ-${dm(periodStart(p))} בערך)`;
  if (st === 'now') return `עכשיו, בערך יום ${Math.max(1, Math.floor((Date.now() - periodStart(p)) / DAY) + 1)} מתוך כ-14`;
  return 'מאחוריכם';
}
const skillBtn = ([k, l]) => { const on = S.dev.skills?.[k]?.at; return `<button class="check mark" aria-pressed="${!!on}" onclick="toggleSkill('${k}')">${ic(on ? 'check' : 'circle')}<span>${l}${on ? ` <small>· ${dm(on)}</small>` : ''}</span></button>`; };
function devView() {
  const wk = devWeek(), cur = periodNext(wk);
  let h = `<section class="panel tint" data-k="sleep" data-enter><header class="phead"><div><h2>${cur ? cur.title : 'סיימתם את כל התקופות'}</h2><p>${cur ? periodStatus(cur) : 'התקופות באפליקציה מכסות את השנה הראשונה'}</p></div><span class="unit">שבוע ${wk + 1}</span></header>
    ${timeline()}
    ${cur ? `<ul class="know">${cur.know.map(k => `<li>${k}</li>`).join('')}<li>זה זמני, בדרך כלל כמה ימים עד שבוע, ויש מרווח של בערך שבוע לכל כיוון.</li></ul>
      <p class="evidence">${ic('user')}<span><strong>בשבילכם:</strong> ${cur.tip[0]}</span></p>` : ''}
    <p class="src">${cur && cur.gen ? GEN_SRC + '.' : `התזמון מתוך: ${SRC.sleep}, עמ׳ 3.${cur && cur.tip[1] ? ` הטיפ: ${cur.tip[1]}.` : ''}`} ${S.baby.due ? 'מחושב לפי תאריך הלידה הצפוי.' : 'מחושב לפי תאריך הלידה. אפשר להוסיף תאריך לידה צפוי בפרופיל.'}</p></section>`;
  if (cur && periodState(cur, wk) === 'now') {
    const on = signalsOn();
    h += `<section class="panel tint" data-k="feed" data-enter style="--d:1"><header class="phead"><div><h2>מה רואים היום?</h2><p>מסמנים, והסוכן משווה את זה לנתונים</p></div><span class="unit">${on.length ? on.length + ' סומנו' : 'היום'}</span></header>
      <div class="checks">${SIGNALS.map(([k, l]) => `<button class="check mark" aria-pressed="${on.includes(k)}" onclick="toggleSignal('${k}')">${ic(on.includes(k) ? 'check' : 'circle')}${l}</button>`).join('')}</div>
      <p class="src">אם יש חום, פחות חיתולים רטובים, או שהיא לא מתעוררת לאכול, זו לא "תקופה": פונים לרופא או לטיפת חלב.</p></section>`;
  }
  if (cur) {
    const g = gamesToday(), n = g.filter(k => cur.games.some(x => x[0] === k)).length;
    h += `<section class="panel" data-enter style="--d:2"><header class="phead"><div><h2>משחקים קצרים</h2><p>לחלון ערות קצר, כמה דקות כל אחד</p></div><span class="unit">שיחקנו היום: ${n}</span></header>
      <div class="checks">${cur.games.map(([k, l, d, sk]) => `<button class="check mark game" aria-pressed="${g.includes(k)}" onclick="toggleGame('${k}')">${ic(g.includes(k) ? 'check' : 'circle')}<span><strong>${l}</strong><small>${d}${sk ? `<br>מפתח: ${skillLabel(sk)}` : ''}</small></span></button>`).join('')}</div></section>`;
  }
  h += `<section class="panel" data-enter style="--d:3"><header class="phead"><div><h2>מיומנויות ורגעים ראשונים</h2><p>מסמנים כשזה קורה, ונשמר עם תאריך</p></div></header>
    ${PERIODS.map(p => `<p class="subh">${p.title}${periodState(p, wk) === 'now' ? ' · עכשיו' : ''}</p><div class="checks">${p.skills.map(skillBtn).join('')}</div>`).join('')}
    <p class="src">חלק מאבני הדרך לחודשים 1 עד 3 מתוך ${SRC.ot}, עמ׳ 8, 16 ו-17. ${GEN_SRC}. אבני דרך כלליות לגיל: יש תינוקות שמגיעים אליהן מוקדם ויש שמאוחר יותר, ומה שלא סומן לא אומר שמשהו חסר.</p></section>`;
  return h;
}
function eveningGame() {
  if (S.active.sleep) return '';
  if (ageMonths() < 6 && !tummyToday()) return `<p class="evidence">${ic('tummy')}<span><strong>רעיון לזמן של אבא: זמן בטן על החזה.</strong> היום עוד לא היה זמן בטן. ${TUMMY_SAFE}</span></p>`;
  const p = periodNext(); if (!p) return '';
  const [, l, d] = p.games[new Date().getDate() % p.games.length];
  return `<p class="evidence">${ic('spark')}<span><strong>רעיון לזמן של אבא: ${l}.</strong> ${d}</span></p>`;
}

// ---------- sync with the shared diary (window.Store, see src/bridge.ts) ----------
const LOCAL_KEY = 'babylog-local-v1';
const localPrefs = (() => { try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) || {}; } catch { return {}; } })();
let myUid = null, memberUids = [];
const SHARED = ['feeding', 'goal348', 'nurser', 'eveningAck', 'weeklyDay', 'visitNotes'];
// The parent who created the diary is א׳, the one who joined is ב׳.
function letterOf(u) { return memberUids.indexOf(u) === 1 ? 'ב' : 'א'; }
function nameOf(letter) { const st = Store.getState(), u = memberUids[letter === 'ב' ? 1 : 0]; return (u && st.family?.memberNames?.[u]?.split(' ')[0]) || ''; }
function fromStore() {
  const st = Store.getState(), d = st.doc || {}, sh = d.shared || {};
  myUid = st.user?.uid || null; memberUids = st.family?.members || [];
  S = {
    baby: { name: st.baby?.name || '', birth: st.baby?.birthDate || isoDate(Date.now()), due: st.baby?.dueDate || '' },
    dev: { signals: { ...(sh.dev?.signals || {}) }, skills: { ...(sh.dev?.skills || {}) }, games: { ...(sh.dev?.games || {}) } },
    parent: letterOf(myUid), theme: localPrefs.theme || 'auto',
    feeding: sh.feeding || 'breast', goal348: sh.goal348 || 'auto', nurser: sh.nurser || 'א', eveningAck: sh.eveningAck || '', weeklyDay: sh.weeklyDay ?? 5, visitNotes: sh.visitNotes || '',
    contacts: { ...(sh.contacts || {}) },
    vitd: { ...(sh.vitd || {}) }, biogaia: { ...(sh.biogaia || {}) },
    weights: Object.entries(sh.weights || {}).filter(([, v]) => v && v.g).map(([id, v]) => ({ id, at: v.at, g: v.g, by: letterOf(v.by) })).sort((a, b) => a.at - b.at),
    handoffs: (d.handoffs || []).map(h => ({ at: h.at, done: [...(h.done || [])] })),
    events: (st.events || []).map(e => ({ ...e, start: e.start ?? e.time, by: letterOf(e.by) })),
    active: {
      breast: st.activeBreast ? { ...st.activeBreast, by: letterOf(st.activeBreast.by) } : null,
      sleep: d.activeSleep ? { ...d.activeSleep, by: letterOf(d.activeSleep.by) } : null,
    },
  };
}
function setS(k, v) {
  if (k === 'theme') { localPrefs.theme = v; save(); S.theme = v; render(); return; }
  if (SHARED.includes(k)) { S[k] = v; Store.updateFamily({ [`shared.${k}`]: v }); render(); }
}
function setContact(k, v) { S.contacts[k] = v; Store.updateFamily({ [`shared.contacts.${k}`]: v }); }
function setBabyField(k, v) { const b = { name: S.baby.name, birthDate: S.baby.birth, dueDate: S.baby.due || '' }; b[k] = v; if (b.name && b.birthDate) Store.setBaby(b); }
function copyText(t) { navigator.clipboard?.writeText(t).then(() => toast('הועתק', false), () => toast(t, false)); }
async function importData(input) {
  const f = input.files && input.files[0]; input.value = ''; if (!f) return;
  let list;
  try { const j = JSON.parse(await f.text()); list = Array.isArray(j) ? j : j.events; } catch (_) { list = null; }
  if (!Array.isArray(list) || !list.length) return toast('הקובץ לא נקרא. בוחרים קובץ ייבוא של היומן.', false);
  if (!confirm(`בקובץ ${list.length} רישומים. רישום שכבר קיים לא ייכנס פעמיים. להמשיך?`)) return;
  try { const n = await Store.importEvents(list); toast(n ? `נוספו ${n} רישומים` : 'כל הרישומים כבר היו ביומן', false); }
  catch (_) { toast('הייבוא נכשל. בודקים חיבור לאינטרנט ומנסים שוב.', false); }
}
function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([Store.exportJson()], { type: 'application/json' }));
  a.download = `yoman-tinok-${isoDate(Date.now())}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function inviteBlock() {
  const code = Store.getState().family?.inviteCode; if (!code) return '';
  const msg = `הצטרפ/י ליומן התינוק שלנו: ${location.origin + location.pathname}\nמתחברים עם Google, בוחרים "יש לי קוד הזמנה" ומקלידים: ${code}`;
  return `<div class="invite"><span class="code">${code}</span><button class="btn2" onclick="copyText('${code}')">העתקה</button></div>
    <a class="btn wide" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">שליחת ההזמנה בוואטסאפ</a>`;
}

// ---------- before the diary is ready: sign in, create or join ----------
function gate(kind) {
  document.documentElement.dataset.theme = 'light';
  ['top', 'dock', 'fab'].forEach(id => { document.getElementById(id).hidden = true; });
  document.querySelector('.foot').hidden = true;
  const shell = body => `<header class="vhead"><div><h1>יומן תינוק</h1><p>מעקב שינה ואוכל, משותף לשני ההורים</p></div></header><div class="grid">${body}<p id="g-msg" class="hint" style="color:var(--coral)"></p></div>`;
  const st = document.getElementById('stage');
  if (kind === 'config') st.innerHTML = shell(`<section class="panel"><p class="hint" style="margin:0">חסרים פרטי החיבור ל-Firebase. צריך ליצור קובץ .env.local לפי המדריך docs/הקמת-Firebase.md. לתצוגת הדגמה מוסיפים לכתובת ?demo</p></section>`);
  else if (kind === 'signedOut') st.innerHTML = shell(`<section class="panel tint" data-k="sleep"><p class="hint" style="margin-top:0">כל אחד מההורים מתחבר עם חשבון Google משלו, ושניכם רואים את אותו יומן.</p><button class="btn wide" onclick="signIn(this)">התחברות עם Google</button></section>`);
  else if (kind === 'noFamily') st.innerHTML = shell(`
    <section class="panel tint" data-k="feed"><header class="phead"><div><h2>יומן חדש</h2><p>ההורה הראשון יוצר את היומן</p></div></header>
      <div class="field"><label for="g-name">שם התינוק/ת</label><input id="g-name" class="input"></div>
      <div class="field"><label for="g-birth">תאריך לידה</label><input id="g-birth" type="date" class="input"></div>
      <button class="btn wide" onclick="createDiary(this)">יצירת היומן</button></section>
    <section class="panel tint" data-k="sleep"><header class="phead"><div><h2>יש לי קוד הזמנה</h2><p>ההורה השני מצטרף עם הקוד של ההורה הראשון</p></div></header>
      <div class="field"><label for="g-code">קוד בן 6 תווים</label><input id="g-code" class="input" dir="ltr" autocapitalize="characters" maxlength="6" style="text-align:center;letter-spacing:.2em;font-weight:400"></div>
      <button class="btn2 wide" onclick="joinDiary(this)">הצטרפות ליומן</button></section>
    <button class="ghost" onclick="Store.signOut()">יציאה מהחשבון</button>`);
  else st.innerHTML = shell(`<section class="panel"><p class="hint" style="margin:0">טוען...</p></section>`);
}
const gateMsg = m => { const el = document.getElementById('g-msg'); if (el) el.textContent = m; };
const gval = id => (document.getElementById(id)?.value || '').trim();
async function signIn(btn) {
  btn.disabled = true; btn.textContent = 'מתחבר...';
  try { await Store.signInWithGoogle(); } catch { gateMsg('ההתחברות נכשלה. נסו שוב.'); }
  btn.disabled = false; btn.textContent = 'התחברות עם Google';
}
async function createDiary(btn) {
  const name = gval('g-name'), birthDate = gval('g-birth');
  if (!name || !birthDate) return gateMsg('צריך שם ותאריך לידה.');
  btn.disabled = true;
  try { await Store.createFamily({ name, birthDate }); } catch { gateMsg('היצירה נכשלה. בודקים את החיבור לאינטרנט ומנסים שוב.'); btn.disabled = false; }
}
async function joinDiary(btn) {
  const code = gval('g-code'); if (code.length !== 6) return gateMsg('הקוד הוא 6 תווים.');
  btn.disabled = true;
  const r = await Store.joinFamily(code);
  if (r === 'not-found') gateMsg('הקוד לא נמצא. בודקים שוב את 6 התווים.');
  else if (r === 'error') gateMsg('משהו השתבש. בודקים את החיבור ומנסים שוב.');
  btn.disabled = false;
}

// ---------- demo mode (?demo): an in-memory diary with sample data, for testing ----------
function makeMockStore() {
  const ls = new Set(), emit = () => ls.forEach(l => l()), nid = () => Math.random().toString(36).slice(2, 10);
  const tmp = { baby: { name: 'דוגמה', birth: isoDate(Date.now() - 49 * DAY) } }; seed(tmp);
  const toUid = l => l === 'ב' ? 'uB' : 'uA';
  const st = { phase: 'ready', user: { uid: 'uA', name: 'הורה א' },
    family: { id: 'demo', members: ['uA', 'uB'], memberNames: { uA: 'הורה א', uB: 'הורה ב' }, inviteCode: 'DEMO42' },
    baby: { name: tmp.baby.name, birthDate: tmp.baby.birth }, events: tmp.events.map(e => ({ ...e, by: toUid(e.by) })),
    activeBreast: null, doc: { shared: {}, handoffs: [] } };
  const setPath = (path, v) => { const k = path.split('.'); let o = st.doc = { ...st.doc }; while (k.length > 1) { const x = k.shift(); o = o[x] = { ...(o[x] || {}) }; } o[k[0]] = v; };
  return {
    isMock: true, firebaseConfigured: true, getState: () => st,
    subscribe: l => { ls.add(l); return () => ls.delete(l); },
    updateFamily: f => { Object.entries(f).forEach(([k, v]) => setPath(k, v)); emit(); },
    addAnyEvent: e => { const i = nid(); st.events = [{ ...e, id: i, by: st.user.uid, createdAt: Date.now() }, ...st.events]; emit(); return i; },
    importEvents: async list => { const fresh = list.filter(e => e.id && typeof e.start === 'number' && !st.events.some(x => x.kind === e.kind && Math.abs(x.start - e.start) < 5 * MIN)); st.events = [...fresh.map(e => ({ ...e, by: st.user.uid, createdAt: Date.now() })), ...st.events].sort((a, b) => b.start - a.start); emit(); return fresh.length; },
    updateEvent: (i, f) => { st.events = st.events.map(e => e.id === i ? { ...e, ...f } : e); emit(); },
    deleteEvent: i => { st.events = st.events.filter(e => e.id !== i); emit(); },
    tapSide: (side, now = Date.now()) => {
      const a = st.activeBreast;
      if (!a) st.activeBreast = { segments: [{ side, start: now }], by: st.user.uid };
      else { const segs = a.segments.map(s => ({ ...s })), cur = segs.at(-1);
        if (cur.end == null && cur.side === side) cur.end = now; else { if (cur.end == null) cur.end = now; segs.push({ side, start: now }); }
        st.activeBreast = { ...a, segments: segs }; }
      emit();
    },
    finishBreast: (now = Date.now()) => {
      const a = st.activeBreast; if (!a) return null; const segs = a.segments.map(s => ({ side: s.side, start: s.start, end: s.end ?? now }));
      st.activeBreast = null; const i = nid();
      st.events = [{ kind: 'breast', id: i, by: a.by, createdAt: now, start: segs[0].start, end: segs.at(-1).end, segments: segs, ...(a.spit ? { spit: a.spit } : {}) }, ...st.events]; emit(); return i;
    },
    cancelBreast: () => { st.activeBreast = null; emit(); },
    setActiveSpit: spit => { st.activeBreast = { ...st.activeBreast, spit }; emit(); },
    setBaby: b => { st.baby = b; emit(); },
    exportJson: () => JSON.stringify({ baby: st.baby, events: st.events }, null, 2),
    switchUser: () => { st.user = st.user.uid === 'uA' ? { uid: 'uB', name: 'הורה ב' } : { uid: 'uA', name: 'הורה א' }; emit(); },
    signOut: () => {}, signInWithGoogle: async () => {}, createFamily: async () => {}, joinFamily: async () => 'ok',
  };
}

let wasReady = false;
function onStore() {
  const st = Store.getState();
  if (st.phase !== 'ready') { wasReady = false; S = null; closeSheet(); return gate(st.phase); }
  fromStore();
  if (['breast', 'sleep', 'event', 'dups', 'weight'].includes(sheetKind) && !$sheet.contains(document.activeElement?.closest('input'))) refreshSheet();
  const first = !wasReady; render(first); wasReady = true; lockCheck(); keepName(); napTouch();
  if (first && !Store.isMock && !localPrefs.pushOff && pushOK() && Notification.permission === 'granted') pushSync().catch(console.error);
}
function boot() {
  if (!Store.firebaseConfigured) {
    if (!/demo/.test(location.search)) return gate('config');
    window.Store = makeMockStore();
  }
  Store.subscribe(onStore); onStore();
}
let draft = {};

// ---------- shared pieces ----------
function metric({ title, icon, k, value, fmt = v => v, delta, detail, d = 0 }) {
  const dl = delta == null || !isFinite(delta) || delta === 0 ? '' :
    `<span class="delta" ${delta < 0 ? 'data-down' : ''}>${ic(delta < 0 ? 'down' : 'up')}${delta > 0 ? '+' : '−'}${fmt(Math.abs(delta))}</span>`;
  return `<article class="metric" data-k="${k}" data-enter style="--d:${d}"><div class="mhead"><span>${title}</span><span class="micon">${ic(icon)}</span></div>
    <strong class="mval" data-count="${value}" data-fmt="${fmt === hmDur ? 'dur' : 'n'}">${fmt(value)}</strong>
    <div class="mcap">${dl}<span>${detail}</span></div></article>`;
}
function stack(items, labels, kinds, title) {
  const max = Math.max(1, ...items.map(i => i.a + i.b)) * 1.12;
  return `<div class="legend">${labels.map((l, n) => `<span data-k="${kinds[n]}"><i></i>${l}</span>`).join('')}</div>
    <div class="stack" style="--n:${items.length}" role="img" aria-label="${title}">${items.map(it => `<div class="col" title="${it.label}: ${it.a} ${labels[0]}${labels[1] ? `, ${it.b} ${labels[1]}` : ''}">
      <span class="cval">${it.a + it.b || ''}</span>
      <div class="ctrack"><div class="cbar" style="height:${(it.a + it.b) / max * 100}%"><i data-k="${kinds[1]}" style="flex-grow:${it.b}"></i><i data-k="${kinds[0]}" style="flex-grow:${it.a}"></i></div></div>
      <span class="clbl">${it.label}</span></div>`).join('')}</div>`;
}
function describe(e) {
  if (e.kind === 'breast' && e.noSide) return `הנקה · ${Math.round((e.end - e.start) / MIN)} דק׳${e.approxEnd ? ' (משוער)' : ''}`;
  if (e.kind === 'breast') { const t = { R: 0, L: 0 }; e.segments.forEach(s => t[s.side] += s.end - s.start);
    const sides = e.segments.map(s => s.side).filter((x, i, a) => a.indexOf(x) === i);
    return 'הנקה · ' + (sides.length === 1 ? `${SIDE[sides[0]]} · ${Math.round(t[sides[0]] / MIN)} דק׳` : sides.map(x => `${SIDE[x]} ${Math.round(t[x] / MIN)} דק׳`).join(' · ')); }
  if (e.kind === 'bottle') return `בקבוק · ${e.ml} מ״ל ${e.milk === 'formula' ? 'תמ״ל' : 'חלב אם'}`;
  if (e.kind === 'sleep') return `${e.rest ? 'מנוחה' : isNightSleep(e.start) ? 'שינת לילה' : 'תנומה'} · ${dur(e.end - e.start)}`;
  if (e.kind === 'diaper') return `חיתול · ${DIAPER[e.type]}`;
  if (e.kind === 'solid') return `אוכל · ${e.food} (${e.amount})${e.reaction === 'allergy' ? ' · תגובה!' : ''}`;
  if (e.kind === 'pump') return `שאיבה · ${e.right + e.left} מ״ל`;
  if (e.kind === 'tummy') return 'זמן בטן';
  if (e.kind === 'awake') return PLAY[e.play][1];
  if (e.kind === 'spit') return `פליטה ${SPIT[e.size][1]}`;
}
const QUICK = () => ({
  breast: ['feed', 'feed', 'הנקה', "openSheet('breast')"],
  bottle: ['bottle', 'bottle', 'בקבוק', "openSheet('bottle')"],
  sleep: ['sleep', 'sleep', S.active.sleep ? 'התעוררה' : 'שינה', S.active.sleep ? 'sleepEnd()' : "openSheet('sleep')"],
  diaper: ['diaper', 'diaper', 'חיתול', "openSheet('diaper')"],
  tummy: ['solid', 'tummy', 'זמן בטן', "openSheet('tummy')"],
  pump: ['pump', 'pump', 'שאיבה', "openSheet('pump')"],
  solid: ['solid', 'solid', 'אוכל מוצק', "openSheet('solid')"],
  awake: ['solid', 'sun', 'זמן ערות', "openSheet('awake')"],
  weight: ['feed', 'scale', 'שקילה', "openSheet('weight')"],
});
function quickActions(list, d = 0, big = false) {
  const q = QUICK();
  return `<div class="actions${big ? ' big' : ''}" data-enter style="--d:${d};grid-template-columns:repeat(${list.length === 9 ? 3 : Math.min(list.length, 4)},minmax(0,1fr))">${list.map(k => { const [kind, icon, label, on] = q[k];
    return `<button class="act" data-k="${kind}" onclick="${on}"><span class="dot">${ic(icon)}</span>${label}</button>`; }).join('')}</div>`;
}

// ---------- top + dock ----------
function renderTop() {
  const p = prediction(), night = isNight();
  const prompt = S.active.sleep ? `ישנה כבר ${hmDur(Date.now() - S.active.sleep.start)} · נרדמה ב-${hm(S.active.sleep.start)}`
    : S.active.breast ? 'הנקה פעילה · לחיצה לגיליון'
    : p ? `התנומה הבאה בערך ${rng(hm(p[0]), hm(p[1]))}` : 'מה רוצים לרשום?';
  document.getElementById('top').innerHTML = `
    <div class="brand"><span class="logo" aria-hidden="true">${S.baby.name.slice(0, 1)}</span><div><strong>${S.baby.name}</strong><small>${ageText()} · ${DAYS[new Date().getDay()]} ${dm(Date.now())}</small></div></div>
    <div class="top-actions">
      <button class="ibtn parentbtn ${tab === 'profile' ? 'on' : ''}" aria-label="פרופיל והגדרות · רושם עכשיו: הורה ${S.parent}׳" onclick="go('profile')"><span>${S.parent}׳</span>${ic('user')}</button>
      <button class="ibtn" aria-label="${night ? 'מעבר למצב יום' : 'מעבר למצב לילה'}" onclick="setS('theme', ${night} ? 'light' : 'night')">${ic(night ? 'sun' : 'sleep')}</button>
    </div>
    <button class="ask" onclick="openSheet('quick')" aria-label="רישום מהיר"><span class="orb" aria-hidden="true"></span><span class="prompt">${prompt}</span>${ic('search')}</button>`;
}
let indPos = 'width:0';
document.getElementById('fab').innerHTML = ic('plus');
function renderDock() {
  const items = [['home', 'home', 'בית'], ['today', 'list', 'היום'], ['trends', 'chart', 'מגמות'], ['insights', 'bulb', 'תובנות']];
  const dock = document.getElementById('dock');
  dock.innerHTML = `<span class="indicator" id="ind" style="${indPos}"></span>` + items.map(([k, i, l]) => `<button ${tab === k ? 'aria-current="page"' : ''} onclick="go('${k}')">${ic(i)}${l}</button>`).join('');
  requestAnimationFrame(() => {
    const cur = dock.querySelector('[aria-current]'), ind = document.getElementById('ind'); if (!ind) return; if (!cur) { ind.style.width = '0px'; indPos = ind.getAttribute('style'); return; } // profile has no dock tab
    ind.style.width = cur.offsetWidth + 'px'; ind.style.height = cur.offsetHeight + 'px';
    ind.style.transform = `translate(${cur.offsetLeft}px, ${cur.offsetTop}px)`;
    indPos = ind.getAttribute('style'); // start the next render where this one ended, so it only slides on a tab change
    if (!dock.classList.contains('ready')) setTimeout(() => dock.classList.add('ready'), 50); // no slide on first paint
  });
}

// ---------- views ----------
function timers() {
  const b = S.active.breast, s = S.active.sleep; let h = '';
  if (b) {
    const cur = b.segments[b.segments.length - 1], base = b.segments.filter(g => g.end).reduce((x, g) => x + g.end - g.start, 0);
    h += `<div class="timer hero feedhero" data-enter onclick="openSheet('breast')" role="button" tabindex="0">
      <div class="what"><b>${cur.end ? 'הנקה בהפסקה' : 'מניקה עכשיו · ' + SIDE[cur.side]}</b><span>התחילה ${hm(b.segments[0].start)} · הורה ${b.by}׳</span></div>
      <div class="clock" ${cur.end ? '' : `data-from="${cur.start}"`} data-base="${base}">${clock(base + (cur.end ? 0 : Date.now() - cur.start))}</div>
      <button class="stopbtn" aria-label="סיום הנקה" onclick="event.stopPropagation();breastFinish()">${ic('stop')}</button></div>`;
  }
  if (s) {
    h += `<div class="timer hero" data-enter onclick="openSheet('sleep')" role="button" tabindex="0">
      <div class="what"><b>ישנה עכשיו</b><span>נרדמה ב-${hm(s.start)} · הורה ${s.by}׳</span><span class="transfer" data-transfer="${s.start}">${transferText(s.start)}</span></div>
      <div class="clock" data-from="${s.start}" data-base="0">${clock(Date.now() - s.start)}</div>
      <button class="stopbtn" aria-label="התעוררה" onclick="event.stopPropagation();sleepEnd()">${ic('stop')}</button></div>`;
  }
  return h;
}
function ring(v, goal, label, k) {
  return `<div class="ring" data-k="${k}" style="--p:${Math.min(1, v / goal) * 100}%"><div><b>${v}<small>/${goal}</small></b></div><span>${label}</span></div>`;
}
// Was the 3-4-8 goal relevant on that day? From day 4 (milk arrival) to day 30, unless set by hand.
function goalDay(off) {
  if (S.goal348 === 'off' || S.feeding === 'bottle') return false;
  const age = ageDays(startOfDay(Date.now()) + off * DAY + DAY);
  return age >= 4 && (S.goal348 === 'on' || age <= 31);
}
function goalMissOn(off) {
  const g = goalCounts(off);
  return [g.feeds < 8 && `${g.feeds} מתוך 8 הנקות`, g.pee < 4 && `${g.pee} מתוך 4 חיתולים עם פיפי`, g.poop < 3 && `${g.poop} מתוך 3 חיתולים עם קקי`].filter(Boolean);
}
function goalPastPanel(off, d) {
  if (!goalDay(off)) return '';
  const g = goalCounts(off), miss = goalMissOn(off);
  const note = miss.length ? `ביום הזה: ${miss.join(', ')}.` : 'ביום הזה עמדתם ביעד.';
  return `<section class="panel tint" data-k="feed" data-enter style="--d:${d}"><header class="phead"><div><h2>יעד 3-4-8</h2><p>${dayLabel(off)}, מ-06:00 עד 06:00</p></div><span class="unit">${miss.length ? 'חסר' : 'עמדתם ביעד'}</span></header>
    <div class="rings">${ring(g.feeds, 8, 'הנקות', 'feed')}${ring(g.pee, 4, 'חיתולי פיפי', 'diaper')}${ring(g.poop, 3, 'חיתולי קקי', 'diaper')}</div>
    ${why([whyText(note), whySrc(SRC.nurse + ', עמ׳ 11 עד 12')])}</section>`;
}
function goalPanel(d) {
  if (!goalOn()) return '';
  const g = goalCounts(0), miss = goalMissing(), day = Math.floor(ageDays());
  const metToday = g.feeds >= 8 && g.pee >= 4 && g.poop >= 3;
  const todayTxt = metToday ? 'היום כבר עמדתם ביעד.' : 'הספירה של היום מתחילה ב-06:00 ונסגרת ב-06:00 מחר.';
  const ydTxt = !goalJudgeable() ? '' : miss.length ? ` אתמול: ${miss.join(', ')}. אם זה חוזר, כדאי להתייעץ עם יועצת הנקה או אחות טיפת חלב.` : ' אתמול עמדתם ביעד. 8 עד 12 הנקות ביממה הן טווח רגיל בשבועות הראשונים, ולפעמים יותר.';
  const note = day < 4 ? 'היעד מתחיל כשהחלב מגיע, בערך ביום 3 עד 5.' : todayTxt + ydTxt;
  return `<section class="panel tint" data-k="feed" data-enter style="--d:${d}"><header class="phead"><div><h2>יעד 3-4-8</h2><p>היום מ-06:00, עד עכשיו</p></div><span class="unit">${S.goal348 === 'auto' ? `יום ${day} מתוך 30` : 'פעיל ידנית'}</span></header>
    <div class="rings">${ring(g.feeds, 8, 'הנקות', 'feed')}${ring(g.pee, 4, 'חיתולי פיפי', 'diaper')}${ring(g.poop, 3, 'חיתולי קקי', 'diaper')}</div>
    ${why([whyText(note), miss.length && goalJudgeable() && day >= 4 ? contactChip('nurse') + contactChip('tipa') : '', whySrc(SRC.nurse + ', עמ׳ 11 עד 12')])}</section>`;
}
function home() {
  let h = `<header class="vhead"><div><h1>מה עכשיו</h1><p class="status">${statusLine()}</p></div></header>`;
  h += timers();
  h += `<div class="grid">${nowCard()}${remindCard()}`;
  h += quickActions(homeActions(), 2, true);
  return h + `</div>`;
}
// ---------- daily reminders: one tap marks as given, for both parents; tapping again clears ----------
const DAILY = [['vitd', 'ויטמין D'], ['biogaia', 'ביוגאיה']];
const dailyKey = () => dayKey(startOfDay(Date.now()));
function remindCard() {
  return `<section class="panel" data-k="solid" data-enter><header class="phead"><div><h2>תזכורות</h2></div></header>
    ${DAILY.map(([k, l]) => { const v = S[k][dailyKey()];
      return `<button class="rem" role="checkbox" aria-checked="${!!v}" onclick="dailySet('${k}')"><span>${l}</span>${v ? `<small>${hm(v.at)} · הורה ${v.by}׳</small>` : ''}<i class="tick">${v ? ic('check') : ''}</i></button>`; }).join('')}</section>`;
}
function dailySet(k) {
  const d = dailyKey(), v = S[k][d] ? null : { at: Date.now(), by: S.parent };
  if (v) S[k][d] = v; else delete S[k][d];
  Store.updateFamily({ [`shared.${k}.${d}`]: v }); buzz(); render();
  if (v) toast(`נרשם: ${DAILY.find(x => x[0] === k)[1]} ניתן היום`, false);
}
function nightHome() {
  const b = last('breast');
  const g = guardCards(true)[0];
  let h = timers() + (g ? cardHtml(g) : '') + handoffCard() + `<div class="night" data-enter>`;
  if (b && !S.active.breast) h += `<div class="lead">הנקה אחרונה · ${ago(b.end)}</div><div class="big">${SIDE[sideOf(b)]}</div><span class="unit">הבא: ${SIDE[nextSide()]}</span>`;
  else if (!b) h += `<div class="lead">עוד אין הנקות</div>`;
  h += quickActions(homeActions());
  return h + `<button class="link" onclick="showFullNight=true;render()">הצגת המסך המלא</button></div>`;
}
function napPanel() {
  const p = prediction(), s = lastRealSleep(), young = ageMonths() < 2;
  if (!p || !s || S.active.sleep) return '';
  const mw = myWindow(), [w1, w2] = mw.w, [a0, a1] = wakeWindow(), awake = Date.now() - s.end, pct = Math.min(100, awake / (w2 * MIN) * 100), open = Date.now() > p[0];
  return `<section class="panel tint" data-k="sleep" data-enter><header class="phead"><div><h2>${open ? 'חלון התנומה פתוח' : 'התנומה הבאה'}</h2><p>${mw.mine ? 'לפי הקצב שלה' : 'הערכה לפי גיל'}${young ? ' · רמז בלבד, לא שעה' : ''}</p></div><span class="unit">חלון ${rng(w1, w2)} דק׳</span></header>
    <div class="range ${young ? 'soft' : ''}">${young ? 'בערך ' : ''}${rng(hm(p[0]), hm(p[1]))}</div>
    <span class="track" role="meter" aria-label="זמן ערות מתוך החלון" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><b style="width:${pct}%"></b></span>
    <div class="tlabel"><span>ערה <strong>${hmDur(awake)}</strong></span><span>התעוררה ב-${hm(s.end)}</span></div>
    ${why([mw.mine ? whyData(`מהנתונים שלה: ${minsTxt(mw.med)} ערות לפני תנומה טובה, ${mw.n} פעמים ב-7 הימים האחרונים. לגיל: ${a0} עד ${a1} דק׳.`) : '', young ? whyText('לניובורן אין עדיין שעון ביולוגי. שימו לב לסימני עייפות: פיהוק, הסטת מבט, שפשוף עיניים, בהייה.') : '', whySrc(SRC.sleep + ', עמ׳ 5 עד 7')])}</section>`;
}
function today() {
  const a = startOfDay(Date.now()) + dayOffset * DAY;
  let list = dayEvents(dayOffset); if (kindFilter !== 'all') list = list.filter(e => e.kind === kindFilter);
  const title = dayOffset === 0 ? 'היום' : dayOffset === -1 ? 'אתמול' : `יום ${DAYS[new Date(a).getDay()]}`;
  return `<header class="vhead"><div><h1>${title}</h1><p>${dm(a)} · ${list.length} רישומים · היום מתחיל ב-06:00</p></div>
    <div class="seg" role="group" aria-label="בחירת יום"><button aria-pressed="false" aria-label="יום קודם" onclick="dayOffset--;render(true)">${ic('prev')}</button><button aria-pressed="${dayOffset === 0}" onclick="dayOffset=0;render(true)">היום</button><button aria-pressed="false" aria-label="יום הבא" ${dayOffset === 0 ? 'disabled style="opacity:.35"' : ''} onclick="dayOffset++;render(true)">${ic('next')}</button></div></header>
    <div class="grid">
    ${dayOffset === 0 ? goalPanel(0) + patternPanel() : goalPastPanel(dayOffset, 0)}
    ${ageMonths() < 6 ? `<section class="panel tint" data-k="solid" data-enter style="--d:5"><div class="row"><span class="licon">${ic('tummy')}</span><div><strong>זמן בטן: ${tummyToday(dayOffset) === 1 ? 'פעם אחת' : tummyToday(dayOffset) + ' פעמים'}</strong><small>הרבה פעמים קצרות עדיף על פעם אחת ארוכה</small></div>${dayOffset === 0 ? `<button class="ibtn" aria-label="רישום זמן בטן" onclick="tummyLog()">${ic('plus')}</button>` : ''}</div></section>` : ''}
    <section class="panel" data-enter style="--d:6"><header class="phead"><div><h2>ציר זמן</h2><p>לחיצה על רישום לפרטים ולמחיקה</p></div>
      <div class="tools">${kindSelect()}<button class="btn2" onclick="go('visit')">${ic('doc')}לביקור</button></div></header>
      ${dayGroup(dayOffset)}
      <details class="why week"><summary>השבוע האחרון</summary>${[1, 2, 3, 4, 5, 6].map(i => dayGroup(dayOffset - i, true)).join('')}</details>
      <button class="btn2 wide" style="margin-top:10px" onclick="histDays=14;go('history')">${ic('list')}היסטוריה מלאה</button>
    </section></div>`;
}
// ---------- timeline rows ----------
const KIND_FILTERS = [['all', 'הכול'], ['breast', 'הנקה'], ['bottle', 'בקבוק'], ['sleep', 'שינה'], ['diaper', 'חיתול'], ['solid', 'אוכל'], ['tummy', 'זמן בטן'], ['awake', 'זמן ערות'], ['pump', 'שאיבה'], ['spit', 'פליטה']];
function kindSelect() {
  return `<label class="filter">${ic('filter')}<select aria-label="סינון לפי סוג" onchange="kindFilter=this.value;render()">${KIND_FILTERS.map(([k, l]) => `<option value="${k}" ${kindFilter === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
}
// ---------- spit-up mark on a breastfeed: * small, ** big ----------
const SPIT = { small: ['*', 'קטנה'], big: ['**', 'גדולה'] };
const spitStar = e => { const z = SPIT[e.spit || e.size]; return z ? `<b class="spit" role="img" aria-label="פליטה ${z[1]}" title="פליטה ${z[1]}">${z[0]}</b>` : ''; };
function spitLog(size) { add({ kind: 'spit', start: whenAt(), size }); closeSheet(); toast(`נרשמה פליטה ${SPIT[size][1]}`); }
// id: a saved feed, or 'active' for the running one. Tapping the chosen size again clears it.
function spitSet(id, v) {
  const cur = id === 'active' ? S.active.breast : S.events.find(e => e.id === id); if (!cur) return;
  const next = cur.spit === v ? null : v;
  if (id === 'active') Store.setActiveSpit(next); else Store.updateEvent(id, { spit: next });
  buzz(); refreshSheet();
}
const spitRow = (id, cur, label = 'פליטה') => `<div class="spitrow"><span>${label}</span><div class="pills">${Object.entries(SPIT).map(([k, [star, l]]) => `<button aria-pressed="${cur === k}" onclick="spitSet('${id}','${k}')"><b class="spit">${star}</b> ${l}</button>`).join('')}</div></div>`;
function evRow(e) {
  const t = e.end && e.end - e.start >= MIN ? `${hm(e.start)}–${hm(e.end)}` : hm(e.start);
  return `<button class="ev" onclick="openSheet('event','${e.id}')"><span class="t">${t}</span><span class="badge" data-k="${KIND[e.kind]}"><i></i><span>${describe(e)}</span>${spitStar(e)}</span><span class="who">${e.by}׳</span></button>`;
}
function dayLabel(off) {
  const a = startOfDay(Date.now()) + off * DAY;
  return off === 0 ? `היום · ${dm(a)}` : off === -1 ? `אתמול · ${dm(a)}` : `יום ${DAYS[new Date(a).getDay()]} · ${dm(a)}`;
}
function dayGroup(off, hideEmpty = false) {
  let l = dayEvents(off); if (kindFilter !== 'all') l = l.filter(e => e.kind === kindFilter);
  if (!l.length && hideEmpty) return '';
  const gl = off < 0 && goalDay(off) ? (goalMissOn(off).length ? ' · <span class="gmiss">3-4-8 חסר</span>' : ' · <span class="gok">3-4-8 ✓</span>') : '';
  return `<h3 class="dayh"><span>${dayLabel(off)}${gl}</span><span>${l.length === 1 ? 'רישום אחד' : l.length + ' רישומים'}</span></h3>` + (l.map(evRow).join('') || '<p class="empty">אין רישומים ביום הזה</p>');
}
function historyView() {
  const first = S.events.reduce((m, e) => Math.min(m, e.start), Date.now());
  const total = Math.floor((startOfDay(Date.now()) - startOfDay(first)) / DAY) + 1, n = Math.min(histDays, total);
  return `<header class="vhead"><div><h1>היסטוריה</h1><p>כל הרישומים, מהחדש לישן · ${total} ימים</p></div><button class="btn2" onclick="go('today')">${ic('next')}חזרה</button></header>
    <div class="grid"><section class="panel" data-enter><header class="phead"><div><h2>לפי ימים</h2><p>לחיצה על רישום לפרטים ולמחיקה</p></div><div class="tools">${kindSelect()}</div></header>
      ${Array.from({ length: n }, (_, i) => dayGroup(-i, true)).join('') || '<p class="empty">אין רישומים</p>'}
      ${total > n ? `<button class="btn2 wide" style="margin-top:10px" onclick="histDays+=14;render()">עוד שבועיים אחורה</button>` : ''}
    </section></div>`;
}
function trends() {
  const now = Date.now(), t0 = startOfDay(now), p = prediction();
  const days = Array.from({ length: period }, (_, i) => -i);
  const cur = days.slice(1).map(o => counts(o)), prev = days.map(o => counts(o - period + 1));
  const mean = (arr, k) => arr.length ? arr.reduce((s, c) => s + c[k], 0) / arr.length : 0;
  const pv = (k) => mean(prev.filter(c => c.feeds + c.diapers > 0), k);
  const dl = (k) => { const a = pv(k); return a ? mean(cur, k) - a : null; };
  const one = v => (Math.round(v * 10) / 10).toString();
  const sleeps = evs('sleep').map(e => [e.start, e.end]); if (S.active.sleep) sleeps.push([S.active.sleep.start, now]);
  let rows = '';
  for (let d = 0; d > -period; d--) {
    const a = t0 + d * DAY, b = a + DAY; let marks = '';
    sleeps.forEach(([s, e]) => { const x = Math.max(s, a), y = Math.min(e, b); if (y > x) marks += `<i class="${isNightSleep(s) ? '' : 'nap'}" style="right:${(x - a) / DAY * 100}%;width:${(y - x) / DAY * 100}%"></i>`; });
    evs('breast').concat(evs('bottle')).forEach(e => { if (e.start >= a && e.start < b) marks += `<i class="fd" style="right:${(e.start - a) / DAY * 100}%"></i>`; });
    if (d === 0) { if (p) marks += `<i class="pred" style="right:${(p[0] - a) / DAY * 100}%;width:${(p[1] - p[0]) / DAY * 100}%"></i>`; marks += `<span class="now" style="right:${(now - a) / DAY * 100}%"></span>`; }
    rows += `<div class="mrow"><span class="lbl" style="${d === 0 ? 'font-weight:400' : 'color:var(--muted)'}">${d === 0 ? 'היום' : dm(a)}</span><div class="bar">${marks}</div></div>`;
  }
  const feedDays = days.slice().reverse().map(o => { const l = dayEvents(o); return { label: o === 0 ? 'היום' : dm(t0 + o * DAY), a: l.filter(e => e.kind === 'breast').length, b: 0 }; });
  const diaperDays = days.slice().reverse().map(o => { const l = dayEvents(o).filter(e => e.kind === 'diaper'); return { label: o === 0 ? 'היום' : dm(t0 + o * DAY), a: l.filter(e => e.type === 'wet').length, b: l.filter(e => e.type !== 'wet').length }; });
  return `<header class="vhead"><div><h1>מגמות</h1><p>ממוצע יומי, בלי היום שעוד לא נגמר</p></div>
    <div class="seg" role="group" aria-label="תקופה">${[7, 14].map(n => `<button aria-pressed="${period === n}" onclick="period=${n};render(true)">${n} ימים</button>`).join('')}</div></header>
    <div class="grid"><div class="summary" data-enter style="grid-template-columns:repeat(3,minmax(0,1fr))">
      ${metric({ title: 'האכלות ביום', icon: 'feed', k: 'feed', value: one(mean(cur, 'feeds')), fmt: v => one(+v), delta: dl('feeds'), detail: 'ממוצע', d: 1 })}
      ${metric({ title: 'שינה ביום', icon: 'sleep', k: 'sleep', value: mean(cur, 'sleep'), fmt: hmDur, delta: dl('sleep'), detail: rangeText(mean(cur, 'sleep')), d: 2 })}
      ${metric({ title: 'חיתולים ביום', icon: 'diaper', k: 'diaper', value: one(mean(cur, 'diapers')), fmt: v => one(+v), delta: dl('diapers'), detail: 'ממוצע', d: 3 })}</div>
    <section class="panel tint" data-k="sleep" data-enter style="--d:5"><header class="phead"><div><h2>מפת השינה</h2><p>כל יום פס אחד, חצות עד חצות</p></div></header>
      <div class="axis"><span>06</span><span>12</span><span>18</span><span>24</span><span>06</span></div>${rows}
      <div class="mlegend"><span><i></i>לילה</span><span><i style="opacity:.5"></i>תנומה</span><span><i style="background:none;border:2px dashed var(--sleep)"></i>צפויה</span><span><i style="width:6px;height:6px;background:var(--feed)"></i>האכלה</span></div></section>
    ${weightPanel()}
    <section class="panel" data-enter style="--d:6"><header class="phead"><div><h2>האכלות ליום</h2><p>הנקה</p></div></header>${stack(feedDays, ['הנקה'], ['feed'], 'האכלות ליום')}</section>
    <section class="panel" data-enter style="--d:7"><header class="phead"><div><h2>חיתולים ליום</h2><p>רטוב בלבד, ועם יציאה</p></div></header>${stack(diaperDays, ['רטוב', 'עם יציאה'], ['diaper', 'solid'], 'חיתולים ליום')}</section></div>`;
}
// ---------- insights: tips library + data agent (PRD 1.2, D-20/D-21) ----------
// Tips are short paraphrases of the family's professional material, never verbatim copies.
const SRC = { sleep: 'לישון כמו ניובורן (יולי אסקל)', nurse: 'סיכום הכנה להנקה (עומר מלי הנגבי)', noel: 'NOEL Newborn Guide', ot: 'On-Track Baby Milestone Tracker', hyg: 'היגיינת שינה', plan: 'התוכנית המשפחתית לחודשיים הראשונים' };
const TIP_CATS = [['all', 'הכול'], ['sleep', 'שינה'], ['cues', 'סימנים'], ['nurse', 'הנקה'], ['night', 'לילה וזוגיות'], ['safe', 'בטיחות'], ['dev', 'התפתחות'], ['parents', 'הורים']];
const TIPS = [
  { cat: 'sleep', ages: [0, 4], title: 'שינה קצרה היא שינה', body: 'מחזור שינה של תינוק נמשך 15 עד 30 דקות. גם שינה עם יניקה, שינה תזזיתית או שינה בעיניים חצי פקוחות נחשבות שינה. שינה עם "תחזוקה" (על הידיים, במנשא) מאריכה אותה.', src: SRC.sleep + ', עמ׳ 4' },
  { cat: 'sleep', ages: [0, 99], title: 'מתי להעביר למיטה', body: 'קודם יש שינה פעילה ורק אחריה שינה עמוקה. מעבירים כשהשרירים רפויים: עד גיל 3 חודשים בערך 15 עד 20 דקות אחרי ההירדמות, ואחר כך 5 עד 10 דקות. טיימר השינה מראה מתי.', src: SRC.sleep + ', עמ׳ 4 ו-18' },
  { cat: 'sleep', ages: [0, 2], title: 'לניובורן אין עדיין שעון ביולוגי', body: 'חלון ערות יכול להיות 15 דקות ויכול להיות שעה וחצי. שינה ביום באור, ולשים לב לסימני מנוחה. החיזוי באפליקציה הוא רמז בלבד.', src: SRC.sleep + ', עמ׳ 5' },
  { cat: 'sleep', ages: [0, 99], title: 'לעזור לשעון הביולוגי להתגבש', body: 'בבוקר לפתוח חלונות ולהכניס אור טבעי, ואחרי גיל חודשיים לצאת לטיול בוקר. ויטמין D לתת בבוקר.', src: SRC.sleep + ', עמ׳ 5' },
  { cat: 'sleep', ages: [0, 99], title: 'שגרת ערב', body: 'לעמעם אורות בערב, אמבטיה באור נמוך, ופחות גירויים אחר הצהריים (ביקורים, יציאות). אצל ניובורן כניסה לשינת לילה בין 22:00 ל-24:00 היא נורמלית.', src: SRC.sleep + ', עמ׳ 10' },
  { cat: 'sleep', ages: [0, 99], title: 'לא נרדמת? שלוש אפשרויות', body: 'עייפה מדי: להוריד גירויים, להרגיע קודם ולהרדים בדרך הכי קלה. לא עייפה מספיק: פעילות שקטה בחוץ ולחכות לסימני העייפות הבאים. צורך אחר: רעב, גזים, התרוקנות, חם מדי, מואר מדי או צורך בדמות המטפלת.', src: SRC.sleep + ', עמ׳ 11' },
  { cat: 'sleep', ages: [2, 4], title: 'מנוחה או שינה?', body: 'בגיל חודשיים עד 4 חודשים, אם נרדמה והתעוררה אחרי 10 עד 15 דקות, זו כנראה מנוחה ולא תנומה. האפליקציה מסמנת אותה כ"מנוחה", והחיזוי לא מתאפס.', src: SRC.sleep + ', עמ׳ 8' },
  { cat: 'cues', ages: [0, 99], title: 'סימני עייפות', body: 'שפשוף עיניים ופנים, משיכה באוזניים, פיהוק, הסטת מבט מצד לצד, בהייה ועיניים מבריקות, גבות אדומות, קולות גבוהים. כדאי ליצור תנאים לשינה לפני שמגיע בכי.', src: SRC.sleep + ', עמ׳ 7' },
  { cat: 'cues', ages: [0, 99], title: 'סימני רעב', body: 'ידיים לפה, ריור, תנועות מציצה, ליקוק שפתיים, חיפוש עם הראש. בכי הוא סימן מאוחר לרעב.', src: SRC.nurse + ', עמ׳ 8; ' + SRC.sleep + ', עמ׳ 9' },
  { cat: 'cues', ages: [0, 99], title: 'סימני רעב: מוקדם, באמצע, מאוחר', body: 'מוקדם: מחפשת עם הראש, פותחת פה, מלקקת שפתיים. באמצע: מתפתלת, ידיים לפה, קולות חזקים יותר. מאוחר: בוכה, מאדימה, מקשתת גב. כשמגיעים למאוחר, קודם מרגיעים ואז מאכילים.', src: SRC.ot + ', עמ׳ 7' },
  { cat: 'cues', ages: [0, 99], title: 'סימני עייפות: מוקדם, באמצע, מאוחר', body: 'מוקדם: משפשפת עיניים, מפהקת, מסיטה מבט, תנועות איטיות. באמצע: מתבכיינת, נצמדת, מתקשה להתרכז, מושכת באוזן. מאוחר: בכי, גב מקושת וקשה להרגיע. מגיבים כבר בסימנים המוקדמים.', src: SRC.ot + ', עמ׳ 7' },
  { cat: 'cues', ages: [0, 99], title: 'התרוקנות וגרעפס', body: 'התרוקנות: הקפצת אגן, הנפת רגליים, בעיטות, מתיחת רגליים. גרעפס: הקשתות גב, הוצאת לשון, הרמות בית חזה, ניתוקים באמצע האכלה.', src: SRC.sleep + ', עמ׳ 9' },
  { cat: 'nurse', ages: [0, 99], title: 'מניקים לפי הסימנים, לא לפי השעון', body: 'התינוק מנהל את ההנקה. מציצה היא גם הרגעה ועוזרת לעיכול. לכן מחברים לשד כשהוא מסמן, ולא כשעבר זמן מסוים. באפליקציה אין ספירה לאחור להאכלה.', src: SRC.nurse + ', עמ׳ 8' },
  { cat: 'nurse', ages: [0, 1], title: 'יעד 3-4-8', body: 'מהרגע שהחלב מגיע: לפחות 8 הנקות, 4 חיתולים עם פיפי ו-3 עם קקי ביממה. אם לא מגיעים לזה, כדאי לפנות לאשת מקצוע בקהילה.', src: SRC.nurse + ', עמ׳ 11 עד 12' },
  { cat: 'nurse', ages: [0, 99], title: 'צד אחד או שניים', body: 'נותנים לסיים צד אחד, ותמיד מציעים את הצד השני. אין חוק. עם הזמן נוצר דפוס קבוע.', src: SRC.nurse + ', עמ׳ 13' },
  { cat: 'nurse', ages: [0, 99], title: 'הנקה לא אמורה לכאוב', body: 'אם הכאב נמשך 20 שניות אחרי החיבור, כנראה התינוק לא מחובר נכון. מנתקים בעדינות ומחברים מחדש.', src: SRC.nurse + ', עמ׳ 14' },
  { cat: 'nurse', ages: [0, 2], title: 'גודש', body: 'להניק כמה שיותר כדי לרוקן את השד, ולשלב עיסויים. קומפרס קר במשך 20 דקות וסחיטה ידנית עוזרים.', src: SRC.nurse + ', עמ׳ 15' },
  { cat: 'nurse', ages: [0, 1], title: 'משקל בשבועות הראשונים', body: 'ירידה של עד 10% ממשקל הלידה, חזרה למשקל הלידה עד יום 14, ומשם עלייה של לפחות 20 גרם ביום (כ-150 גרם בשבוע).', src: SRC.nurse + ', עמ׳ 12' },
  { cat: 'night', ages: [0, 99], title: 'יקיצות לילה הן נורמליות', body: 'לתינוקות קיבה קטנה, חלב שמתעכל מהר וגדילה שקורית בשינה. תזונה בלילה היא צורך ולא הרגל, ויורדת בדרך כלל בין גיל שנה לשנתיים.', src: SRC.sleep + ', עמ׳ 12 עד 13' },
  { cat: 'night', ages: [0, 99], title: 'חלוקת הלילה', body: 'אפשרות מהמצגת: אמא ישנה ברצף כ-3 שעות בתחילת הלילה ואבא נותן בקבוק. בין 02:00 ל-05:00 אמא מניקה, ואחרי 05:00 אבא מחליף. בחודש הראשון סיכמתם: אמא מניקה, אבא מרדים ומחליף חיתולים.', src: SRC.sleep + ', עמ׳ 16' },
  { cat: 'night', ages: [0, 99], title: 'זמן אבא', body: 'כמה שיותר זמן אחד על אחד: האכלה, מקלחת, עור לעור, מנשא, והרדמות חיוביות.', src: SRC.sleep + ', עמ׳ 15' },
  { cat: 'safe', ages: [0, 99], title: 'שינה בטוחה', body: 'על הגב, במיטה או עריסה ריקה, בלי שמיכה (שק שינה במידת הצורך), 20 עד 23 מעלות, ובחדר ההורים לפחות עד חצי שנה. במנשא ובעגלה לא לכסות בטטרה. לא להירדם עם התינוקת על ספה או כורסה.', src: SRC.sleep + ', עמ׳ 17; ' + SRC.plan },
  { cat: 'parents', ages: [0, 3], title: 'הנקה לא אומרת שהכול על אמא', body: 'אחרי כל הנקה אבא לוקח: גרעפס, החלפה, הרגעה והחזרה למיטה, כדי שאמא תחזור לנוח. האפליקציה מציגה לאבא את המשימות האלה.', src: SRC.plan },
  { cat: 'parents', ages: [0, 3], title: 'אין לדלג על הנקות בשביל משמרת', body: 'אפשר לחלק את העבודה שמסביב להנקה, אבל לא לדלג על הנקות או להאריך מרווחים כדי ליצור משמרת שינה.', src: SRC.plan },
  { cat: 'parents', ages: [0, 99], title: 'שיחה שבועית של 15 דקות', body: 'פעם בשבוע, בזמן רגוע: מה היה הכי קשה, מה אפשר לעשות כדי להקל, מה לשנות בחלוקה, האם כל אחד נח מספיק, והאם צריך לבקש עזרה. הכרטיס נמצא בתובנות, בתצוגת הסוכן.', src: SRC.plan },
  { cat: 'parents', ages: [0, 2], title: 'החלמה אחרי לידה: 5-5-5', body: 'חמישה ימים במיטה, חמישה ימים על המיטה וחמישה ימים ליד המיטה. מנוחה היא חלק מההחלמה, לא מותרות. מורידים ציפיות, אוכלים טוב ושותים הרבה.', src: SRC.ot + ', עמ׳ 6' },
  { cat: 'parents', ages: [0, 99], title: 'כשקשה רגשית', body: 'אם יש עצב, חרדה או הצפה משמעותיים, חשוב לשתף אדם קרוב ולפנות לאחות טיפת חלב או לאיש מקצוע. מבקשים עזרה מוקדם, לא רק כשמגיעים לקצה.', src: SRC.plan },
  { cat: 'nurse', ages: [0, 1], title: 'אין חובה לשאוב בהתחלה', body: 'אין צורך להתחיל לשאוב או לבנות מלאי חלב מיד. בחודש הראשון המיקוד הוא בהנקה לפי דרישה.', src: SRC.plan },
  { cat: 'safe', ages: [0, 99], title: 'חדר שינה', body: 'חדר חשוך, ואם צריך מנורת לילה, באדום. לחות 40% עד 60%, אוורור לפני השינה, ושקט לפנות בוקר כשהשינה קלה.', src: SRC.hyg },
  { cat: 'safe', ages: [0, 99], title: 'לינה משותפת', body: 'רק על מזרן קשה, בלי כריות ושמיכות ליד התינוק, התינוק על הגב ובצד של אמא. לא כשההורה עייף מאוד, שתה אלכוהול או נטל תרופות מטשטשות.', src: SRC.nurse + ', עמ׳ 17 עד 18' },
  { cat: 'dev', ages: [0, 5], title: 'קפיצות התפתחות', body: 'בשבועות 5, 8, 12 ו-17 צפוי שבוע של היצמדות, מצבי רוח ושיבושים באוכל ובשינה. שיא הבכי בשבועות 6 עד 8.', src: SRC.sleep + ', עמ׳ 3' },
  { cat: 'dev', ages: [3, 6], title: 'משבר 4 חודשים', body: 'יותר ערות, פחות שינה ביום, ושלבי השינה מתחלפים. כדאי להניח לישון מוקדם יותר. התפתחות השינה לא ליניארית, וזה זמני.', src: SRC.sleep + ', עמ׳ 3 ו-19' },
  { cat: 'dev', ages: [0, 1], title: 'החודש הראשון', body: 'האכלה לפי דרישה, הנקות ארוכות, עור לעור. תינוקות מעדיפים לישון עליכם, ומנשא הוא כלי מצוין. זמן בטן: אפשר פשוט לשכב יחד על הרצפה, הרבה פעמים ביום. שליטה בראש חלקית, ולפעמים צריך לתמוך.', src: SRC.noel },
  { cat: 'dev', ages: [1, 2], title: 'החודש השני', body: 'מתעוררת הרבה כדי למצוא אתכם ורוצה לישון עליכם. ללכת אחרי ההובלה שלה. זמן בטן בפרקים קצרים איתכם, והיא מחזיקה את הראש לזמן קצר. בהאכלה מבקבוק להחליף צדדים.', src: SRC.noel },
  { cat: 'dev', ages: [2, 3], title: 'החודש השלישי', body: 'אפשר להתחיל שגרה רופפת. מתעוררת לנחמה בצורה לא עקבית. ללכת אחרי הסימנים. שליטה טובה בראש, ואפשר זמן ארוך יותר על הרצפה לפי ההובלה שלה.', src: SRC.noel },
  { cat: 'dev', ages: [1, 2], title: 'אבני דרך לחודש השני', body: 'חיוך חברתי (בממוצע בשבוע 6), מעקב בעיניים מצד לצד, ראש יציב יותר, קולות ראשונים, וידיים לאמצע הגוף. מה עושים: קשר עין ודיבור, חפץ שזז לאט, זמן בטן 3 עד 5 פעמים ביום, ולענות לקולות שלה.', src: SRC.ot + ', עמ׳ 16' },
  { cat: 'dev', ages: [2, 3], title: 'אבני דרך לחודש השלישי', body: 'ראש יציב על הבטן, נשענת על האמות, מושיטה יד ותופסת, צוחקת בקול ומזהה פנים מוכרות. חלק מהתינוקות מתהפכים מהבטן לגב.', src: SRC.ot + ', עמ׳ 17' },
  { cat: 'dev', ages: [0, 4], title: 'תנועה חופשית', body: 'תינוקות לומדים לזוז מתוך תנועה חופשית. פחות זמן חגורה בסלקל ובנדנדה, יותר זמן על משטח רך ויציב. כדאי לשים לב אם היא מעדיפה צד אחד, ולספר בטיפת חלב.', src: SRC.ot + ', עמ׳ 10' },
  { cat: 'dev', ages: [0, 99], title: 'פחות זה יותר', body: 'המוח שלה לומד מחוויות פשוטות שחוזרות: הפנים, הקול והמגע שלכם. הרבה צעצועים, אורות ורעש מפזרים אותה. זמן בחוץ מרגיע.', src: SRC.ot + ', עמ׳ 11 ו-15' },
  { cat: 'dev', ages: [3, 4], title: 'החודש הרביעי', body: 'הזמן הנפוץ ל"נסיגה בשינה" וקפיצה גדולה במוח. מתחיל להיווצר קצב לתנומות. על הרצפה כדאי לשים לב שהיא זזה באופן שווה לשני הצדדים.', src: SRC.noel },
];
let insightTab = 'agent', tipCat = 'all';

// The agent: compares the last days of data with the material and explains gaps.
// Rule-based in the prototype; every finding names its evidence and its source.
function analyze() {
  const now = Date.now(), mo = ageMonths(), n = norms(), items = [];
  if (!S.events.length) return { days: 0, items };
  const first = Math.min(...S.events.map(e => e.start));
  const days = Math.max(1, Math.min(3, Math.floor((now - first) / DAY)));
  const add = (o) => items.push(o);
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const mins = m => m < 60 ? `${Math.round(m)} דק׳` : `${hmDur(m * MIN)} ש׳`;

  // 1. total sleep per 24 h vs the age range
  const per = Array.from({ length: days }, (_, i) => sleepMs(now - (i + 1) * DAY, now - i * DAY) / HOUR);
  const sleepAvg = avg(per);
  if (n.total) {
    const ev = `ממוצע ${hmDur(sleepAvg * HOUR)} שעות שינה ביממה ב-${days} הימים האחרונים. הטווח לגיל: ${n.total[0]} עד ${n.total[1]}.`;
    if (sleepAvg < n.total[0] - 0.25) add({ tone: 'attention', prio: 1, contact: ['sleep'], title: 'פחות שינה מהטווח לגיל', evidence: ev, src: SRC.sleep + ', עמ׳ 6 ו-11',
      body: 'כדאי לבדוק אם היא מגיעה לתנומות עייפה מדי: להתחיל לחפש סימני עייפות מוקדם יותר, להוריד גירויים לפני ההרדמה ולהרדים בדרך הכי קלה. אם המצב נמשך כמה ימים, אפשר להתייעץ עם יועצת שינה.' });
    else if (sleepAvg > n.total[1] + 0.5) add({ tone: 'normal', prio: 4, title: 'ישנה יותר מהטווח', evidence: ev, src: SRC.nurse + ', עמ׳ 11 עד 12',
      body: 'שינה ארוכה בדרך כלל בסדר. בחודש הראשון כדאי לוודא שהיא אוכלת מספיק (יעד 3-4-8) ושהיא לא מדלגת על האכלות.' });
    else add({ tone: 'good', prio: 6, title: 'השינה ביממה בטווח', evidence: ev, src: SRC.sleep + ', עמ׳ 6', body: 'סך השינה מתאים לגיל. אין צורך לשנות כלום.' });
  }

  // 2. day-time wake windows vs the age table
  const sl = evs('sleep').filter(e => e.start > now - days * DAY && !e.rest).sort((a, b) => a.start - b.start);
  const gaps = [];
  for (let i = 0; i < sl.length - 1; i++) {
    const g = (sl[i + 1].start - sl[i].end) / MIN, h = new Date(sl[i + 1].start).getHours();
    if (g > 0 && g < 360 && h >= 7 && h < 21) gaps.push(g);
  }
  if (gaps.length >= 3) {
    const [w0, w1] = n.wake, g = avg(gaps), longest = Math.max(...gaps);
    const ev = `חלון ערות ממוצע ביום: ${mins(g)} (${gaps.length} חלונות). הארוך ביותר: ${mins(longest)}. לגיל: ${mins(w0)} עד ${mins(w1)}.`;
    const pat = herPattern();
    if (pat.wake && (pat.wake > w1 * 1.2 || pat.wake < w0 * 0.8)) add({ tone: 'good', prio: 5, title: `הקצב שלה: חלונות ${pat.wake > w1 ? 'ארוכים' : 'קצרים'} מהטבלה`, evidence: `לפני תנומה טובה (30 דק׳ ומעלה) היא ערה בערך ${mins(pat.wake)}, ${pat.wakeN} פעמים ב-7 ימים. לגיל: ${mins(w0)} עד ${mins(w1)}.`, src: SRC.sleep + ', עמ׳ 6 ו-19',
      body: `החיזוי מותאם לקצב שלה. היא ישנה טוב אחרי חלונות של בערך ${mins(pat.wake)}, וכל תינוק שונה. הטבלה היא נקודת התחלה.` });
    else if (g > w1 * 1.05) add({ tone: 'attention', prio: 2, title: 'חלונות הערות ארוכים מהטווח', evidence: ev, src: SRC.sleep + ', עמ׳ 6, 7 ו-11',
      body: `כדאי להתחיל לחפש סימני עייפות כבר אחרי ${mins(w0)} של ערות. בגיל הזה חלון ערות של ${mins(w0)} עד ${mins(w1)}, וחלונות ארוכים מעלים את הסיכוי לתינוקת עייפה מדי ולהתנגדות להרדמה${mo < 2 ? '. עד גיל חודשיים אפשר לנסות בעדינות לייצר תנאים לשינה גם בלי סימנים, אחרי שעה עד שעה וחצי' : ''}.` });
    else if (g < w0 * 0.9) add({ tone: 'normal', prio: 4, title: 'חלונות ערות קצרים', evidence: ev, src: SRC.sleep + ', עמ׳ 11',
      body: 'זה יכול להיות בסדר גמור. אם יש התנגדות להרדמה, ייתכן שהיא לא עייפה מספיק: פעילות שקטה ולחכות לסימני העייפות הבאים.' });
    else add({ tone: 'good', prio: 6, title: 'חלונות הערות מתאימים לגיל', evidence: ev, src: SRC.sleep + ', עמ׳ 6', body: 'הקצב היומי מתאים לטבלה של יועצת השינה.' });
  }

  // 3. number of naps per day
  const naps = sl.filter(e => !isNightSleep(e.start));
  if (n.naps && naps.length) {
    const perDay = naps.length / days, ev = `${(Math.round(perDay * 10) / 10)} תנומות ביום בממוצע. לגיל: ${n.naps[0]} עד ${n.naps[1]}.`;
    if (perDay < n.naps[0] - 0.5) add({ tone: 'normal', prio: 3, title: 'פחות תנומות מהמקובל לגיל', evidence: ev, src: SRC.sleep + ', עמ׳ 6',
      body: 'אם התנומות ארוכות וסך השינה בטווח, זה בסדר. אם היא עייפה ובוכה לקראת ערב, כדאי לנסות תנומה נוספת קצרה.' });
  }

  // 4. many short naps
  const short = naps.filter(e => e.end - e.start < 30 * MIN);
  if (naps.length >= 4 && short.length / naps.length >= 0.5) add({ tone: 'normal', prio: 3, title: 'הרבה תנומות קצרות', evidence: `${short.length} מתוך ${naps.length} תנומות היו קצרות מ-30 דקות.`, src: SRC.sleep + ', עמ׳ 4',
    body: `שינה קצרה היא שינה: מחזור שינה של תינוק נמשך 15 עד 30 דקות. אפשר להאריך עם "תחזוקה" (ידיים, מנשא), ולהעביר למיטה רק אחרי השינה הפעילה, בערך ${transferWin().join(' עד ')} דקות אחרי ההירדמות.` });

  // 5. night feeds
  const nightFeeds = S.events.filter(e => (e.kind === 'breast' || e.kind === 'bottle') && e.start > now - days * DAY && (new Date(e.start).getHours() >= 23 || new Date(e.start).getHours() < 6));
  if (nightFeeds.length) add({ tone: 'normal', prio: 5, title: 'האכלות בלילה', evidence: `${nightFeeds.length / days === 1 ? 'האכלה אחת' : `${Math.round(nightFeeds.length / days * 10) / 10} האכלות`} בלילה בממוצע (23:00 עד 06:00).`, src: SRC.sleep + ', עמ׳ 12 עד 13',
    body: 'זה צפוי בגיל הזה. לתינוקות קיבה קטנה וחלב שמתעכל מהר, וההנקה בלילה עוזרת לייצור החלב. תזונה בלילה היא צורך ולא הרגל.' });

  // 6. trends: last 2 days vs the 2 before
  const span = Math.floor((now - first) / DAY);
  if (span >= 4) {
    const s2 = (sleepMs(now - 2 * DAY, now)) / 2 / HOUR, sp = (sleepMs(now - 4 * DAY, now - 2 * DAY)) / 2 / HOUR;
    const f = (a, b) => S.events.filter(e => (e.kind === 'breast' || e.kind === 'bottle') && e.start >= a && e.start < b).length / 2;
    const f2 = f(now - 2 * DAY, now), fp = f(now - 4 * DAY, now - 2 * DAY);
    const per = periodNow(), leap = per && per.w, sig = recentSignals().map(k => SIGNALS.find(s => s[0] === k)[1]);
    const sigTxt = sig.length ? ` סימנתם בימים האחרונים: ${sig.join(', ')}.` : '';
    const safe = !(goalOn() && goalJudgeable() && goalMissing().length);
    if (s2 < sp - 1.5) add({ tone: leap && safe ? 'normal' : 'attention', prio: 2, title: 'השינה ירדה ביומיים האחרונים', evidence: `${hmDur(s2 * HOUR)} שעות ביממה, לעומת ${hmDur(sp * HOUR)} ביומיים שלפני.${leap ? sigTxt : ''}`, src: SRC.sleep + ', עמ׳ 3 ו-11',
      body: leap ? `הנתונים מתאימים לתקופה של סביב שבוע ${leap}, שבה שיבושים בשינה נפוצים. זה זמני. בינתיים: פחות גירויים, הרבה מגע, והרדמה בדרך הכי קלה.` : 'כדאי לבדוק אם יש צורך אחר שמתנגש בשינה: רעב, גזים, חום, אור או יותר מדי גירויים.' });
    if (f2 > fp + 2) add({ tone: 'normal', prio: 3, title: 'יותר האכלות מהרגיל', evidence: `${f2} האכלות ביממה, לעומת ${fp} ביומיים שלפני.${leap ? sigTxt : ''}`, src: SRC.nurse + ', עמ׳ 8 ו-10',
      body: `${leap ? `הנתונים מתאימים לתקופה של סביב שבוע ${leap}, שבה תינוקות מבקשים לינוק יותר בשביל קרבה ונחמה. הנקה תכופה עכשיו לרוב לא אומרת שחסר חלב${ageDays() <= 30 ? ', ובחודש הראשון 8 עד 12 הנקות ויותר הן טווח רגיל' : ''}. ` : ''}מניקים לפי הסימנים: הגוף לומד מהדרישה ומתאים את כמות החלב.` });
  }

  // 14. fewer feeds than her own usual day (ד-33), only when it is not a logging gap (ד-34)
  const hp = herPattern(), fAll24 = S.events.filter(e => (e.kind === 'breast' || e.kind === 'bottle') && e.start > now - DAY).length;
  if (hp.dailyFeeds && hp.days >= 4 && fAll24 < hp.dailyFeeds * 0.6 && !S.active.breast && !guardCards().some(c => c.key.startsWith('g:feed')))
    add({ tone: 'attention', prio: 1, contact: ['tipa'], title: 'פחות האכלות מהרגיל שלה', evidence: `${fAll24} האכלות ב-24 השעות האחרונות. ביום רגיל שלה: בערך ${Math.round(hp.dailyFeeds)}.`, src: SRC.nurse,
      body: 'כדאי להציע האכלה בכל סימן רעב. אם זה נמשך או שיש פחות חיתולים, כדאי לפנות לטיפת חלב.' });

  // 7. side balance in the last breastfeeds
  const lastB = evs('breast').filter(e => !e.noSide).slice(0, 8);
  if (lastB.length >= 6) {
    const r = lastB.filter(e => e.segments[0].side === 'R').length / lastB.length;
    if (r >= 0.75 || r <= 0.25) { const side = r >= 0.75 ? 'ימין' : 'שמאל';
      add({ tone: 'attention', prio: 3, contact: ['nurse'], title: `רוב ההנקות מתחילות ב${side}`, evidence: `${Math.round(Math.max(r, 1 - r) * lastB.length)} מתוך ${lastB.length} ההנקות האחרונות התחילו ב${side}.`, src: SRC.nurse + ', עמ׳ 13',
        body: 'כדאי לגוון את הצד שמתחילים בו ותמיד להציע את הצד השני. האפליקציה מציעה את הצד הבא בכל הנקה. כדאי גם לשים לב לצורת הראש: גיוון בצדדים בהאכלה ובזמן בטן עוזר לו להישאר עגול (NOEL).' }); }
  }

  // 8. 3-4-8
  if (goalOn() && goalJudgeable() && goalMissing().length) add({ tone: 'attention', prio: 1, contact: ['nurse', 'tipa'], title: 'לא הגענו ליעד 3-4-8', evidence: `אתמול (06:00 עד 06:00): ${goalMissing().join(', ')}.`, src: SRC.nurse + ', עמ׳ 11 עד 12',
    body: 'אם זה חוזר, כדאי לפנות ליועצת הנקה או לאחות טיפת חלב. בינתיים להציע הנקה בכל סימן רעב.' });

  // 9. age milestones
  const wk = Math.floor(ageDays() / 7), pNow = periodNow(), sNow = recentSignals();
  if (pNow) add({ tone: 'normal', prio: 4, title: `תקופת התפתחות: סביב שבוע ${pNow.w}`, evidence: `${S.baby.due ? 'לפי תאריך הלידה הצפוי, ' : ''}שבוע ${devWeek() + 1}.${sNow.length ? ` סימנתם: ${sNow.map(k => SIGNALS.find(s => s[0] === k)[1]).join(', ')}.` : ''}`, src: SRC.sleep + ', עמ׳ 3',
    body: 'צפוי שבוע של היצמדות, מצבי רוח ושיבושים באוכל ובשינה. זה זמני. בלשונית "התפתחות" יש סימנים לסימון ומשחקים קצרים.' });
  if (wk >= 5 && wk <= 8) add({ tone: 'normal', prio: 5, title: 'שבועות 6 עד 8: שיא הבכי', evidence: `התינוקת בשבוע ${wk + 1} לחייה.`, src: SRC.sleep + ', עמ׳ 3',
    body: 'זו התקופה עם הכי הרבה בכי ("פרפל קריי"), והיא חולפת. אם הבכי מלווה בסימנים מדאיגים, פונים לרופא.' });
  if (wk >= 15 && wk <= 19) add({ tone: 'normal', prio: 4, title: 'משבר 4 חודשים', evidence: `התינוקת בשבוע ${wk + 1} לחייה.`, src: SRC.sleep + ', עמ׳ 3 ו-19',
    body: 'יותר ערות ופחות שינה ביום. כדאי להניח לישון מוקדם יותר. זה חלק מהתפתחות השינה.' });

  // 10. who carries the nights
  const nightEv = S.events.filter(e => e.start > now - days * DAY && (new Date(e.start).getHours() >= 23 || new Date(e.start).getHours() < 6));
  if (nightEv.length >= 4) {
    const a = nightEv.filter(e => e.by === 'א').length / nightEv.length;
    if (a >= 0.8 || a <= 0.2) add({ tone: 'normal', prio: 4, title: 'רוב הלילה על הורה אחד', evidence: `${Math.round(Math.max(a, 1 - a) * 100)}% מהרישומים בלילה נעשו ע״י הורה ${a >= 0.8 ? 'א׳' : 'ב׳'}.`, src: SRC.sleep + ', עמ׳ 16',
      body: mo < 1 ? 'בחודש הראשון סיכמתם: אמא מניקה, ואבא מרדים ומחליף חיתולים. אולי שווה לבדוק שהחלוקה הזו קורית בפועל.' : 'כדאי לחשוב על חלוקת לילה: למשל, אמא ישנה ברצף בתחילת הלילה ואבא מחליף אחרי 05:00.' });
  }

  // 11. late bedtime after 2 months
  if (mo >= 2) {
    const starts = sl.filter(e => isNightSleep(e.start) && new Date(e.start).getHours() >= 18).map(e => new Date(e.start).getHours() + new Date(e.start).getMinutes() / 60);
    if (starts.length >= 2 && avg(starts) >= 22) add({ tone: 'normal', prio: 4, title: 'שינת הלילה מתחילה מאוחר', evidence: `שינת הלילה התחילה בממוצע ב-${pad(Math.floor(avg(starts)))}:${pad(Math.round(avg(starts) % 1 * 60))}.`, src: SRC.sleep + ', עמ׳ 10',
      body: 'אחרי גיל חודשיים אפשר לעזור לשעון הביולוגי: לעמעם אורות בערב, פחות גירויים אחר הצהריים, ושגרת ערב קבועה.' });
  }

  // 13. tummy time (NOEL): nudge when none in 2 days
  if (ageMonths() < 6 && (now - first) / DAY >= 2 && !S.events.some(e => e.kind === 'tummy' && e.start > now - 2 * DAY)) add({ tone: 'normal', prio: 5, title: 'לא נרשם זמן בטן ביומיים האחרונים', evidence: 'אין רישום של זמן בטן ב-48 השעות האחרונות.', src: SRC.noel,
    body: `${tummyText()} ${TUMMY_SAFE} לרישום: כפתור "זמן בטן" ברישום המהיר.` });

  // 12. many feeds in the first month are normal (family plan: 8-12 a day, sometimes more)
  const f24 = last24().feeds;
  if (ageDays() <= 30 && f24 > 12) add({ tone: 'normal', prio: 4, title: 'הרבה הנקות היום', evidence: `${f24} הנקות ב-24 השעות האחרונות.`, src: SRC.plan + '; ' + SRC.nurse + ', עמ׳ 8',
    body: 'בשבועות הראשונים 8 עד 12 הנקות ביממה הן טווח רגיל, ולפעמים יותר. מניקים לפי דרישה, והגוף לומד מהדרישה.' });
  const ws = weightStats();
  if (ws && ws.tone === 'attention') add({ tone: 'attention', prio: 1, contact: ['tipa', 'nurse'], title: 'משקל: שווה לבדוק', evidence: `שקילה אחרונה: ${fmtG(ws.lw.g)} ב-${dm(ws.lw.at)}${ws.b ? `. משקל לידה: ${fmtG(ws.b.g)}` : ''}.`, src: SRC.nurse + ', עמ׳ 12', body: ws.note });
  const rank = { attention: 0, normal: 1, good: 2 };
  items.sort((x, y) => rank[x.tone] - rank[y.tone] || x.prio - y.prio);
  return { days, items };
}
const TONE = { attention: ['feed', 'שווה לשים לב'], normal: ['sleep', 'נורמלי, לידיעה'], good: ['bottle', 'יפה'] };
function finding(f, i) {
  const [k, label] = TONE[f.tone];
  return `<section class="panel tint finding" data-k="${k}" data-enter style="--d:${i + 1}"><header class="phead"><div><h2>${f.title}</h2></div><span class="unit">${label}</span></header>
    <p class="hint" style="margin-top:0">${firstSentence(f.body)}</p>${why([whyText(restAfterFirst(f.body)), whyData(f.evidence), ...(f.tone === 'attention' ? (f.contact || []).map(contactChip) : []), whySrc(f.src)])}</section>`;
}
function insights() {
  const mo = ageMonths();
  let h = `<header class="vhead"><div><h1>תובנות</h1><p>טיפים מהחומר המקצועי, וסוכן שעוקב אחרי הנתונים</p></div>
    <div class="seg" role="group" aria-label="תצוגה">${[['agent', 'הסוכן'], ['dev', 'התפתחות'], ['tips', 'טיפים']].map(([k, l]) => `<button aria-pressed="${insightTab === k}" onclick="insightTab='${k}';render(true)">${l}</button>`).join('')}</div></header><div class="grid">`;
  if (insightTab === 'agent') {
    const a = analyze(), att = a.items.filter(x => x.tone === 'attention').length;
    h += `<section class="panel tint" data-k="sleep" data-enter><div class="row"><span class="licon">${ic('spark')}</span><div><strong>${a.days ? `הסוכן עבר על ${a.days} ימים אחרונים של רישום` : 'עוד אין מספיק רישומים'}</strong>
      <small>${a.days ? (att ? `${att} דברים ששווה לשים לב אליהם, ${a.items.length - att} לידיעה.` : 'לא נמצאו פערים מהחומר המקצועי.') : 'אחרי יום של רישום הסוכן יתחיל להשוות לחומר.'}</small></div></div>
      <p class="src">הסוכן משווה את הנתונים לחומר המקצועי שצירפתם ולקצב שלה, ומתעדכן עם כל רישום. הוא לא מחליף אשת מקצוע.</p>
      <button class="btn2 wide" onclick="go('visit')">${ic('doc')}סיכום לביקור בטיפת חלב או אצל הרופאה</button></section>`;
    h += weekCard() + assessCard();
    h += a.items.map(finding).join('') + (isWeeklyDay() ? weeklyCard() : `<section class="panel" data-enter><div class="row"><span class="licon">${ic('user')}</span><div><strong>השיחה השבועית: ביום ${WEEKDAYS[Number(S.weeklyDay ?? 5)]}</strong><small>15 דקות, חמש שאלות. אפשר לשנות את היום בפרופיל.</small></div></div></section>`);
  } else if (insightTab === 'dev') {
    h += devView();
  } else {
    const list = TIPS.filter(t => tipCat === 'all' || t.cat === tipCat).map(t => ({ ...t, now: mo >= t.ages[0] && mo < t.ages[1] })).sort((x, y) => y.now - x.now);
    h += `<div class="pills" data-enter>${TIP_CATS.map(([k, l]) => `<button aria-pressed="${tipCat === k}" onclick="tipCat='${k}';render()">${l}</button>`).join('')}</div>`;
    h += list.map((t, i) => `<section class="panel" data-enter style="--d:${Math.min(i + 1, 8)}"><header class="phead"><div><h2>${t.title}</h2></div>${t.now ? '<span class="unit">רלוונטי עכשיו</span>' : ''}</header>
      <p class="hint" style="margin-top:0">${t.body}</p><p class="src">מתוך: ${t.src}</p></section>`).join('');
  }
  return h + `</div>`;
}
function profile() {
  return `<header class="vhead"><div><h1>פרופיל</h1><p>פרטי התינוקת, החשבון וההגדרות</p></div><button class="btn2" onclick="go('home')">${ic('home')}לבית</button></header>
    <div class="grid"><section class="panel" data-enter><header class="phead"><div><h2>התינוקת</h2></div></header>
      <div class="field"><label for="nm">שם</label><input id="nm" class="input" value="${S.baby.name}" onchange="setBabyField('name', this.value.trim())"></div>
      <div class="field"><label for="bd">תאריך לידה</label><input id="bd" type="date" class="input" value="${S.baby.birth}" onchange="setBabyField('birthDate', this.value)"></div>
      <div class="field"><label for="dd">תאריך לידה צפוי (לא חובה)</label><input id="dd" type="date" class="input" value="${S.baby.due || ''}" onchange="setBabyField('dueDate', this.value)"></div>
      <p class="src">תקופות ההתפתחות נספרות מתאריך הלידה הצפוי, כי ההתפתחות תלויה בגיל מההתעברות.</p></section>
    ${moments().length ? `<section class="panel tint" data-k="feed" data-enter style="--d:1"><header class="phead"><div><h2>רגעים ראשונים</h2><p>${moments().length === 1 ? 'רגע אחד' : moments().length + ' רגעים'}</p></div></header>
      <ul class="moments">${moments().map(m => `<li><span class="mdate">${dm(m.at)}</span>${m.l}</li>`).join('')}</ul></section>` : ''}
    <section class="panel tint" data-k="sleep" data-enter style="--d:1"><header class="phead"><div><h2>התוכנית המשפחתית</h2><p>${phase() ? phase().name : 'התוכנית לחודשיים הראשונים הסתיימה'}</p></div></header>
      ${phase() ? `<p class="hint" style="margin-top:0">${phase().roles}</p>` : ''}
      <div class="field"><label>מי מניקה</label><div class="seg full">${['א', 'ב'].map(p => `<button aria-pressed="${S.nurser === p}" onclick="setS('nurser','${p}')">הורה ${p}׳</button>`).join('')}</div></div>
      <div class="field"><label for="wd">יום השיחה השבועית</label><select id="wd" class="input" onchange="setS('weeklyDay', Number(this.value))">${WEEKDAYS.map((d, i) => `<option value="${i}" ${Number(S.weeklyDay ?? 5) === i ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
      <p class="src">אחרי כל הנקה, ההורה השני מקבל משימות: גרעפס, החלפה והחזרה למיטה.</p></section>
    <section class="panel" data-enter style="--d:1"><header class="phead"><div><h2>אנשי קשר חשובים</h2><p>מוצגים בכרטיס כשמומלץ להתייעץ</p></div></header>
      ${CONTACTS.map(([k, l]) => `<div class="field"><label for="c-${k}">${l} (שם וטלפון)</label><input id="c-${k}" class="input" value="${(S.contacts || {})[k] || ''}" onchange="setContact(this.id.slice(2), this.value.trim())"></div>`).join('')}</section>
    <section class="panel" data-enter style="--d:1"><header class="phead"><div><h2>האכלה</h2><p>משפיע על יעד 3-4-8</p></div></header>
      <div class="seg full">${[['breast', 'הנקה'], ['mixed', 'הנקה ובקבוק'], ['bottle', 'בקבוק']].map(([k, l]) => `<button aria-pressed="${S.feeding === k}" onclick="setS('feeding','${k}')">${l}</button>`).join('')}</div>
      <div class="field"><label>יעד 3-4-8 (8 הנקות, 4 פיפי, 3 קקי ביממה)</label><div class="seg full">${[['auto', 'אוטומטי'], ['on', 'פעיל'], ['off', 'כבוי']].map(([k, l]) => `<button aria-pressed="${S.goal348 === k}" onclick="setS('goal348','${k}')">${l}</button>`).join('')}</div>
      <p class="src">אוטומטי: פעיל ב-30 הימים הראשונים כשיש הנקה.</p></div></section>
    <section class="panel" data-enter style="--d:1"><header class="phead"><div><h2>החשבון שלך</h2><p>שני ההורים רואים את אותו יומן, מסונכרן</p></div></header>
      <p class="hint" style="margin-top:0">את/ה הורה ${S.parent}׳${nameOf(S.parent) ? ` (${nameOf(S.parent)})` : ''}. ${memberUids.length > 1 ? `הורה ${S.parent === 'א' ? 'ב' : 'א'}׳: ${nameOf(S.parent === 'א' ? 'ב' : 'א') || 'מחובר/ת'}.` : 'ההורה השני עוד לא הצטרף. שולחים לו את קוד ההזמנה:'}</p>
      ${inviteBlock()}
      ${Store.isMock ? `<button class="btn2 wide" onclick="Store.switchUser()">החלפת הורה (מצב הדגמה)</button>` : ''}
      <button class="ghost" onclick="leave()">יציאה מהחשבון</button></section>
    ${pushPanel()}
    <section class="panel" data-enter style="--d:2"><header class="phead"><div><h2>נעילה בזיהוי פנים</h2><p>${localPrefs.lock ? 'פעילה בטלפון הזה' : 'כבויה · לכל טלפון בנפרד'}</p></div><span class="micon">${ic('lock')}</span></header>
      <p class="hint" style="margin-top:0">פותחים את היומן עם זיהוי פנים או טביעת אצבע. אחרי דקה ברקע הוא ננעל שוב.</p>
      ${localPrefs.lock ? `<button class="btn2 wide" onclick="lockDisable(this)">כיבוי הנעילה</button>` : `<button class="btn wide" onclick="lockEnable()">${ic('lock')}הפעלת נעילה</button>`}
      <p class="src">הנעילה שומרת על היומן בטלפון. על הנתונים בענן שומרים חשבון Google עם אימות דו-שלבי, והרשאה רק לשני המיילים שלכם.</p></section>
    <section class="panel" data-enter style="--d:2"><header class="phead"><div><h2>מצב תצוגה</h2><p>אוטומטי: לילה בין 20:00 ל-06:00</p></div></header>
      <div class="seg full">${[['auto', 'אוטומטי'], ['light', 'יום'], ['night', 'לילה']].map(([k, l]) => `<button aria-pressed="${S.theme === k}" onclick="showFullNight=false;setS('theme','${k}')">${l}</button>`).join('')}</div></section>
    <section class="panel" data-enter style="--d:3"><header class="phead"><div><h2>נתונים</h2><p>הרישומים שמורים בענן ובטלפון, וזמינים גם בלי אינטרנט</p></div></header>
      <button class="btn2 wide" onclick="exportData()">${ic('doc')}הורדת גיבוי של כל הרישומים</button>
      <label class="btn2 wide" style="margin-top:8px;cursor:pointer">${ic('doc')}ייבוא רישומים מקובץ<input type="file" accept=".json,application/json" hidden onchange="importData(this)"></label>
      <button class="btn2 wide" style="margin-top:8px" onclick="openSheet('dups')">${ic('list')}בדיקת רישומים כפולים</button>
      <p class="src">לייבוא רישומים שנשמרו לפני האפליקציה, למשל מאקסל. רישום שכבר קיים לא ייכנס פעמיים.</p></section></div>`;
}

// ---------- render ----------
let counting = 0;
function render(anim = false) {
  if (!S) return;
  ['top', 'dock', 'fab'].forEach(id => { document.getElementById(id).hidden = false; });
  document.querySelector('.foot').hidden = false;
  const night = isNight();
  document.documentElement.dataset.theme = night ? 'night' : 'light';
  document.querySelector('meta[name=theme-color]').content = night ? '#33251b' : '#e6d4c8';
  renderTop(); renderDock();
  const st = document.getElementById('stage');
  st.innerHTML = tab === 'home' ? ((night && !showFullNight) ? nightHome() : home()) : tab === 'today' ? today() : tab === 'trends' ? trends() : tab === 'insights' ? insights() : tab === 'visit' ? visit() : tab === 'history' ? historyView() : profile();
  st.classList.toggle('anim', anim);
  if (anim) countUp(st);
  tick();
}
function countUp(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = [...root.querySelectorAll('[data-count]')], id = ++counting, t0 = performance.now();
  const step = (t) => {
    if (id !== counting) return; const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3);
    els.forEach(el => { const v = +el.dataset.count * e; el.textContent = el.dataset.fmt === 'dur' ? hmDur(v) : (String(el.dataset.count).includes('.') ? (Math.round(v * 10) / 10).toString() : Math.round(v)); });
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function go(t) { tab = t; if (t === 'today') dayOffset = 0; window.scrollTo(0, 0); render(true); }

// ---------- sheets ----------
let sheetKind = null, sheetArg = null;
const $sheet = document.getElementById('sheet'), $scrim = document.getElementById('scrim');
$scrim.onclick = closeSheet;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
function openSheet(kind, arg) {
  if (kind !== sheetKind) draft = {};
  sheetKind = kind; sheetArg = arg;
  $sheet.innerHTML = '<div class="grab"></div>' + SHEETS[kind](arg);
  $sheet.classList.add('open'); $scrim.classList.add('open'); tick();
}
function closeSheet() { $sheet.classList.remove('open'); $scrim.classList.remove('open'); sheetKind = null; }
function refreshSheet() { if (sheetKind) openSheet(sheetKind, sheetArg); }
const head = (t, sub) => `<div class="shead"><h2>${t}</h2><button class="ibtn" aria-label="סגירה" onclick="closeSheet()">${ic('x')}</button></div><p class="lead">${sub || ''}</p>`;
const pressed = (a, b) => `aria-pressed="${a === b}"`;

const SHEETS = {
  quick() {
    const q = [['breast', 'feed', 'feed', 'הנקה', `הבא בתור: ${SIDE[nextSide()]}`], ['bottle', 'bottle', 'bottle', 'בקבוק', 'כמות וסוג חלב'],
      ['sleep', 'sleep', 'sleep', S.active.sleep ? 'התעוררה' : 'שינה', S.active.sleep ? 'עצירת טיימר השינה' : 'נרדמה עכשיו או לפני כמה דקות'],
      ['diaper', 'diaper', 'diaper', 'חיתול', 'רטוב, מלוכלך או שניהם'], ['tummy', 'solid', 'tummy', 'זמן בטן', 'עכשיו או בשעה אחרת'], ['awake', 'solid', 'sun', 'זמן ערות', 'מגע עמוק, זמן בטן או פנים מול פנים'], ['pump', 'pump', 'pump', 'שאיבה', 'כמות לכל צד'], ...(ageMonths() >= 5 ? [['solid', 'solid', 'solid', 'אוכל מוצק', 'מאכל, כמות ותגובה']] : [])];
    return head('רישום מהיר', 'מה קרה עכשיו?') + `<div class="qlist">${q.map(([k, kind, icon, l, s]) => `<button data-k="${kind}" onclick="${k === 'sleep' && S.active.sleep ? 'sleepEnd()' : `openSheet('${k}')`}"><span class="licon">${ic(icon)}</span><div><strong>${l}</strong><small>${s}</small></div>${ic('next')}</button>`).join('')}</div>`;
  },
  breast() {
    const a = S.active.breast, b = last('breast');
    if (!a) {
      const n = nextSide();
      return head('הנקה', b ? `אחרון: ${SIDE[sideOf(b)]}, ${ago(b.end)}` : 'ההנקה הראשונה') +
        `${whenRow()}<div class="sides">${['R', 'L'].map(s => `<button class="side ${s === n ? 'next' : ''}" onclick="breastTap('${s}')"><b>${SIDE[s]}</b><small>לחיצה להתחלה</small></button>`).join('')}</div>
        ${b && Date.now() - b.end < 3 * HOUR ? spitRow(b.id, b.spit, `פליטה בהנקה מ-${hm(b.start)}`) : ''}
        ${S.active.sleep ? `<p class="lead" style="text-align:center;margin-top:8px">${ic('sleep')} טיימר השינה רץ. התחלת הנקה תעצור אותו.</p>` : ''}
        <button class="ghost" onclick="openSheet('manualBreast')">שכחת להפעיל? הוספה בדיעבד</button>`;
    }
    const now = Date.now(), cur = a.segments[a.segments.length - 1];
    const tot = { R: 0, L: 0 }; a.segments.forEach(g => tot[g.side] += (g.end || now) - g.start);
    const all = tot.R + tot.L || 1;
    const split = a.segments.map(g => `<div style="width:${((g.end || now) - g.start) / all * 100}%;opacity:${g === cur && !g.end ? 1 : .45}"></div>`).join('');
    const sideBtn = s => { const running = !cur.end && cur.side === s, base = a.segments.filter(g => g.side === s && g.end).reduce((x, g) => x + g.end - g.start, 0);
      return `<button class="side ${running ? 'on' : ''}" onclick="breastTap('${s}')"><b>${SIDE[s]}</b><span class="t" ${running ? `data-from="${cur.start}"` : ''} data-base="${base}">${clock(tot[s])}</span><small>${running ? 'פעיל · לחיצה להשהיה' : 'לחיצה למעבר'}</small></button>`; };
    return head('הנקה', `התחלת ב${SIDE[a.segments[0].side]} ב-${hm(a.segments[0].start)}`) +
      `<div class="split">${split}</div><div class="sides">${sideBtn('R')}${sideBtn('L')}</div>
      ${spitRow('active', a.spit)}
      <button class="btn wide" onclick="breastFinish()">סיימתי</button>
      <button class="btn2 wide" style="margin-top:8px" onclick="sleepFromFeed()">${ic('sleep')}נרדמה · סיום והתחלת שינה</button>
      <button class="ghost" onclick="sure(this,()=>{Store.cancelBreast();feedSync();closeSheet()})">ביטול בלי שמירה</button>`;
  },
  manualBreast() {
    draft.side ??= nextSide(); draft.mins ??= 15; draft.ago ??= 30;
    return head('הנקה שנשכחה', 'הוספה בדיעבד') +
      `<div class="field"><label>צד</label><div class="seg full">${['R', 'L'].map(s => `<button ${pressed(draft.side, s)} onclick="draft.side='${s}';refreshSheet()">${SIDE[s]}</button>`).join('')}</div></div>
      <div class="field"><label>מתי התחילה</label>${whenRow([15, 30, 60, 90].map(m => [m, `לפני ${dur(m * MIN)}`]))}</div>
      <div class="field"><label>משך</label><div class="pills">${[5, 10, 15, 20, 30].map(m => `<button ${pressed(draft.mins, m)} onclick="draft.mins=${m};refreshSheet()">${m} דק׳</button>`).join('')}</div></div>
      <button class="btn wide" onclick="const st=whenAt(),en=Math.max(st+MIN,Math.min(st+draft.mins*MIN,Date.now()));add({kind:'breast',start:st,end:en,segments:[{side:draft.side,start:st,end:en}]});closeSheet();toast('נשמרה הנקה')">שמירה</button>`;
  },
  bottle() {
    const lb = last('bottle'); draft.milk ??= lb?.milk || 'breast'; draft.ml ??= lb?.ml || 90;
    return head('בקבוק', lb ? `אחרון: ${lb.ml} מ״ל, ${ago(lb.start)}` : 'הבקבוק הראשון') +
      `<div class="seg full" style="margin-bottom:12px">${[['breast', 'חלב אם'], ['formula', 'תמ״ל']].map(([k, l]) => `<button ${pressed(draft.milk, k)} onclick="draft.milk='${k}';refreshSheet()">${l}</button>`).join('')}</div>
      <div class="amounts">${[60, 90, 120, 150].map(m => `<button ${pressed(draft.ml, m)} onclick="draft.ml=${m};refreshSheet()">${m}</button>`).join('')}</div>
      <div class="stepper"><button onclick="draft.ml+=10;refreshSheet()" aria-label="הוספת 10">+</button><span class="v">${draft.ml} <small>מ״ל</small></span><button onclick="draft.ml=Math.max(10,draft.ml-10);refreshSheet()" aria-label="הורדת 10">−</button></div>
      ${whenRow()}
      <button class="btn wide" onclick="add({kind:'bottle',start:whenAt(),ml:draft.ml,milk:draft.milk});closeSheet();toast('נשמר בקבוק · '+draft.ml+' מ״ל')">שמירה</button>`;
  },
  sleep() {
    if (S.active.sleep) return head('ישנה עכשיו', `נרדמה ב-${hm(S.active.sleep.start)}`) +
      `<div style="text-align:center;font-size:52px;font-weight:200;letter-spacing:-.04em;margin:8px 0" data-from="${S.active.sleep.start}" data-base="0">${clock(Date.now() - S.active.sleep.start)}</div>
      <p class="lead" style="text-align:center" data-transfer="${S.active.sleep.start}">${transferText(S.active.sleep.start)}</p>
      <button class="btn wide" onclick="wokeAt(whenAt())">${whenText('התעוררה', 'התעוררה עכשיו')}</button>
      ${whenRow(AGO.slice(1), 'wokeAt')}`;
    if (S.active.breast) return head('ההנקה עדיין פעילה', 'נרדמה בזמן ההנקה?') +
      `<button class="btn wide" onclick="sleepFromFeed(whenAt())">${ic('sleep')}${whenText('לסיים את ההנקה, נרדמה', 'נרדמה · לסיים את ההנקה')}</button>
      ${whenRow(AGO.slice(1), 'sleepFromFeed')}
      <button class="ghost" onclick="sleepStart(whenAt())">להתחיל שינה, ההנקה ממשיכה</button>`;
    const p = prediction();
    return head('שינה', p ? `התנומה הצפויה: בערך ${rng(hm(p[0]), hm(p[1]))}` : '') +
      `<button class="btn wide" onclick="sleepStart(whenAt())">${ic('sleep')}${whenText('נרדמה', 'נרדמה עכשיו')}</button>
      ${whenRow(AGO.slice(1), 'sleepStart')}`;
  },
  diaper() {
    const d = last('diaper'); 
    return head('חיתול', d ? `אחרון: ${DIAPER[d.type]}, ${ago(d.start)}` : '') +
      `${whenRow([[0, 'עכשיו'], [30, 'לפני חצי שעה'], [60, 'לפני שעה'], [120, 'לפני שעתיים']])}
      <div class="tiles">${['wet', 'dirty', 'both'].map(k => `<button class="tile" data-k="diaper" onclick="add({kind:'diaper',start:whenAt(),type:'${k}'});closeSheet();toast('נשמר חיתול · ${DIAPER[k]}')">${ic('diaper')}${DIAPER[k]}</button>`).join('')}</div>`;
  },
  fixSleep() {
    const a = S.active.sleep; if (!a) return head('אין טיימר שינה פעיל', '');
    const opts = [[15, '15 דק׳'], [30, 'חצי שעה'], [60, 'שעה'], [120, 'שעתיים']].filter(([m]) => Date.now() - m * MIN > a.start + 10 * MIN);
    return head('מתי היא התעוררה?', `נרדמה ב-${hm(a.start)}`) +
      `${whenRow(opts.map(([m, l]) => [m, `לפני ${l}`]), 'wokeAt')}
      <button class="btn wide" onclick="wokeAt(whenAt())">${whenText('התעוררה', 'התעוררה עכשיו')}</button>`;
  },
  awake() {
    return head('זמן ערות', 'מה עשיתם יחד?') + whenRow() +
      `<div class="tiles">${Object.entries(PLAY).map(([k, [i, n]]) => `<button class="tile" data-k="solid" onclick="awakeLog('${k}')">${ic(i)}${n}</button>`).join('')}</div>`;
  },
  tummy() {
    return head('זמן בטן', `${tummyToday()} היום`) + `${whenRow()}<button class="btn wide" onclick="tummyLog(whenAt())">שמירה</button>`;
  },
  spit() {
    const l = last('spit');
    return head('פליטה', l ? `אחרונה: ${SPIT[l.size][1]}, ${ago(l.start)}` : 'קטנה או גדולה?') + whenRow() +
      `<div class="tiles two">${Object.entries(SPIT).map(([k, [star, n]]) => `<button class="tile" data-k="solid" onclick="spitLog('${k}')"><b class="spit">${star}</b>${n}</button>`).join('')}</div>`;
  },
  pump() {
    draft.r ??= 60; draft.l ??= 60;
    const st = k => `<div style="text-align:center"><div class="lead" style="margin:0">${k === 'r' ? 'ימין' : 'שמאל'}</div><div class="stepper" style="justify-content:center;gap:10px;margin-top:6px"><button onclick="draft.${k}+=10;refreshSheet()">+</button><span class="v" style="font-size:28px">${draft[k]}</span><button onclick="draft.${k}=Math.max(0,draft.${k}-10);refreshSheet()">−</button></div></div>`;
    return head('שאיבה', ageDays() <= 30 ? 'כמות לכל צד, במ״ל. בחודש הראשון אין חובה לשאוב או לבנות מלאי.' : 'כמות לכל צד, במ״ל') + `<div style="display:grid;grid-template-columns:1fr 1fr">${st('r')}${st('l')}</div>
      <div style="text-align:center;font-size:20px;font-weight:400;margin-top:10px">סה״כ ${draft.r + draft.l} מ״ל</div>
      ${whenRow()}
      <button class="btn wide" onclick="add({kind:'pump',start:whenAt(),right:draft.r,left:draft.l});closeSheet();toast('נשמרה שאיבה')">שמירה</button>`;
  },
  solid() {
    draft.food ??= ''; draft.amount ??= 'טעימה'; draft.reaction ??= 'liked';
    const known = [...new Set(evs('solid').map(e => e.food))];
    return head('אוכל מוצק', 'מה טעמה היום?') +
      `<input class="input" placeholder="שם המאכל" value="${draft.food}" oninput="draft.food=this.value">
      <div class="pills">${known.map(f => `<button ${pressed(draft.food, f)} onclick="draft.food='${f}';refreshSheet()">${f}</button>`).join('')}</div>
      <div class="field"><label>כמות</label><div class="pills">${['טעימה', 'חצי', 'מנה מלאה'].map(a => `<button ${pressed(draft.amount, a)} onclick="draft.amount='${a}';refreshSheet()">${a}</button>`).join('')}</div></div>
      <div class="field"><label>תגובה</label><div class="pills">${[['liked', 'אהבה'], ['disliked', 'לא אהבה'], ['allergy', 'תגובה אלרגית']].map(([k, l]) => `<button ${pressed(draft.reaction, k)} onclick="draft.reaction='${k}';refreshSheet()">${l}</button>`).join('')}</div></div>
      ${whenRow()}
      <button class="btn wide" onclick="if(!draft.food.trim()){const i=document.querySelector('.sheet .input');i.placeholder='צריך לכתוב מה היא אכלה';i.focus();return}add({kind:'solid',start:whenAt(),food:draft.food.trim(),amount:draft.amount,reaction:draft.reaction});closeSheet();toast('נשמר')">שמירה</button>`;
  },
  event(id) {
    const e = S.events.find(x => x.id === id); if (!e) return '';
    return head(describe(e), `${DAYS[new Date(e.start).getDay()]} ${dm(e.start)}`) +
      `<dl class="facts"><div><dt>שעה</dt><dd>${e.end ? rng(hm(e.start), hm(e.end)) : hm(e.start)}</dd></div><div><dt>נרשם ע״י</dt><dd>הורה ${e.by}׳</dd></div></dl>
      <div style="display:grid;grid-template-columns:${e.end ? '1fr 1fr' : '1fr'};gap:8px">
        <div class="field" style="margin:0"><label for="ed-s">${e.end ? 'התחלה' : 'שעה'}</label><input id="ed-s" type="time" class="input" dir="ltr" value="${hm(e.start)}"></div>
        ${e.end ? `<div class="field" style="margin:0"><label for="ed-e">סיום</label><input id="ed-e" type="time" class="input" dir="ltr" value="${hm(e.end)}"></div>` : ''}</div>
      <button class="btn2 wide" style="margin-top:8px" onclick="editTimes('${id}')">שמירת השעה</button>
      ${e.kind === 'breast' ? spitRow(id, e.spit) : ''}
      ${e.kind === 'sleep' ? `<button class="btn2 wide" onclick="Store.updateEvent('${id}', { rest: ${!e.rest} })">${e.rest ? 'סימון כתנומה' : 'סימון כמנוחה (לא נחשבת תנומה)'}</button>` : ''}
      <button class="btn2 wide danger" onclick="Store.deleteEvent('${id}');closeSheet();toast('נמחק',false)">מחיקה</button>`;
  },
  dups() {
    const dp = dupPairs(30);
    if (!dp.length) return head('רישומים כפולים', 'לא נמצאו רישומים כפולים ב-30 הימים האחרונים.');
    const row = x => `<div style="display:flex;gap:10px;align-items:baseline;font-size:13.5px;padding:3px 0"><span dir="ltr" style="font-variant-numeric:tabular-nums">${x.end && x.end - x.start >= MIN ? hm(x.start) + '–' + hm(x.end) : hm(x.start)}</span><span>${describe(x)}</span><span style="margin-inline-start:auto;color:var(--muted)">${x.by}׳</span></div>`;
    return head('רישומים כפולים', `${dp.length === 1 ? 'זוג אחד' : dp.length + ' זוגות'} ב-30 הימים האחרונים. השורה השנייה נרשמה מאוחר יותר.`) +
      (dp.length > 1 ? `<button class="btn2 wide danger" style="margin-bottom:10px" onclick="dupDeleteAll(this)">מחיקת כל הכפולים (${dp.length})</button>` : '') +
      dp.map(([a, b]) => `<div class="panel" style="padding:10px 12px;margin-bottom:8px"><div class="lead" style="margin:0 0 4px">${DAYS[new Date(a.start).getDay()]} ${dm(a.start)}</div>${row(a)}${row(b)}
        <div class="pair" style="margin-top:8px"><button class="btn" onclick="Store.deleteEvent('${b.id}');toast('הכפול נמחק',false)">מחיקת השני</button><button class="btn2" onclick="notNow('${dupKey(a, b)}', Date.now() + 3650 * DAY);refreshSheet()">לא כפול</button></div></div>`).join('');
  },
  weight() {
    const w = S.weights, lw = w[w.length - 1]; draft.wd ??= isoDate(Date.now()); draft.g ??= '';
    return head('שקילה', lw ? `אחרונה: ${fmtG(lw.g)} ב-${dm(lw.at)}` : 'אם יש משקל לידה, מתחילים ממנו.') +
      `<div class="field"><label for="w-d">תאריך</label><input id="w-d" type="date" class="input" value="${draft.wd}" max="${isoDate(Date.now())}" onchange="draft.wd=this.value"></div>
      <div class="field"><label for="w-g">משקל בגרם</label><input id="w-g" class="input" type="number" inputmode="numeric" dir="ltr" placeholder="3250" value="${draft.g}" oninput="draft.g=this.value"></div>
      <button class="btn wide" onclick="weightSave()">שמירה</button>
      ${w.length ? `<div style="margin-top:14px">${w.slice().reverse().map(x => `<div style="display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line);font-size:14px"><span>${dm(x.at)}</span><b>${fmtG(x.g)}</b><span style="color:var(--muted)">${x.by}׳</span><button class="ghost" style="margin:0 auto 0 0;width:auto;flex:none;padding:4px 8px" onclick="weightDel(this,'${x.id}')">מחיקה</button></div>`).join('')}</div>` : ''}`;
  },

};

// ---------- live timers ----------
function tick() {
  document.querySelectorAll('[data-from]').forEach(el => { el.textContent = clock((+el.dataset.base || 0) + Date.now() - +el.dataset.from); });
  document.querySelectorAll('[data-transfer]').forEach(el => { el.textContent = transferText(+el.dataset.transfer); });
  feedAlertCheck(); napAlertCheck();
}
setInterval(tick, 1000);
setInterval(() => { if (!sheetKind) render(); }, 60e3);
document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
addEventListener('resize', renderDock);
window.addEventListener('store-ready', boot);
