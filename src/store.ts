import { onAuthStateChanged } from 'firebase/auth'
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { del, get } from 'idb-keyval'
import { useSyncExternalStore } from 'react'
import { auth, db } from './firebase'
import type { ActiveBreast, AppState, Baby, Family, LogEvent, Settings, Side, SpitUp } from './types'
import { eventTime } from './types'

/**
 * Data layer. The UI only talks to this module.
 *
 * Firestore layout:
 *   users/{uid}                  { familyId }
 *   invites/{code}               { familyId }
 *   families/{fid}               { members[], memberNames{}, inviteCode, baby, activeBreast }
 *   families/{fid}/events/{id}   LogEvent + t (event time, for ordering)
 *
 * Writes are not awaited: Firestore applies them to the local cache at once
 * (also offline) and syncs them in the background.
 */

const SETTINGS_KEY = 'baby-log-settings'
const LEGACY_KEY = 'baby-log-state-v1' // stage-1 local data
const HISTORY_DAYS = 90

function loadSettings(): Settings {
  try {
    return { theme: 'auto', ...JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? '{}') }
  } catch {
    return { theme: 'auto' }
  }
}

let state: AppState = {
  phase: 'loading',
  user: null,
  family: null,
  baby: null,
  events: [],
  activeBreast: null,
  doc: null,
  settings: loadSettings(),
}
const listeners = new Set<() => void>()

function patch(p: Partial<AppState>) {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}

/** For the non-React UI (public/app-ui.js). */
export function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
export const getState = () => state

export function useAppState(): AppState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

function report(e: unknown) {
  console.error(e)
}

// ---- subscriptions ----

let unsubUser: Unsubscribe | null = null
let unsubFamily: Unsubscribe | null = null
let unsubEvents: Unsubscribe | null = null
let currentFamilyId: string | null = null

function stopFamily() {
  unsubFamily?.()
  unsubEvents?.()
  unsubFamily = unsubEvents = null
  currentFamilyId = null
}

function watchFamily(fid: string) {
  if (currentFamilyId === fid) return
  stopFamily()
  currentFamilyId = fid
  unsubFamily = onSnapshot(
    doc(db, 'families', fid),
    (snap) => {
      const d = snap.data()
      if (!d) return
      const family: Family = { id: fid, members: d.members ?? [], memberNames: d.memberNames ?? {}, inviteCode: d.inviteCode }
      patch({ family, baby: d.baby ?? null, activeBreast: d.activeBreast ?? null, doc: d, phase: 'ready' })
    },
    report,
  )
  const since = Date.now() - HISTORY_DAYS * 86_400_000
  unsubEvents = onSnapshot(
    query(collection(db, 'families', fid, 'events'), where('t', '>=', since), orderBy('t', 'desc')),
    (snap) => {
      const events = snap.docs.map((d) => {
        const { t: _t, ...rest } = d.data()
        return { ...rest, id: d.id } as LogEvent
      })
      patch({ events })
    },
    report,
  )
}

export function initStore() {
  onAuthStateChanged(auth, (u) => {
    unsubUser?.()
    unsubUser = null
    stopFamily()
    if (!u) {
      patch({ phase: 'signedOut', user: null, family: null, baby: null, events: [], activeBreast: null, doc: null })
      return
    }
    patch({ user: { uid: u.uid, name: u.displayName ?? u.email ?? 'הורה' }, phase: 'loading' })
    unsubUser = onSnapshot(
      doc(db, 'users', u.uid),
      (snap) => {
        const fid = snap.data()?.familyId as string | undefined
        if (fid) watchFamily(fid)
        else if (!snap.metadata.fromCache) {
          stopFamily()
          patch({ phase: 'noFamily', family: null })
        }
      },
      report,
    )
  })
}

// ---- family ----

function familyRef() {
  if (!state.family) throw new Error('no family')
  return doc(db, 'families', state.family.id)
}

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no 0/O, 1/I/L
function newInviteCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(6))
  return Array.from(bytes, (b) => CODE_CHARS[b % CODE_CHARS.length]).join('')
}

/** Data saved on this phone in stage 1 (before sync existed), if any. */
export async function getLegacyData(): Promise<{ baby: Baby | null; events: LogEvent[] } | null> {
  const legacy = await get<{ baby: Baby | null; events: LogEvent[] }>(LEGACY_KEY)
  return legacy ? { baby: legacy.baby ?? null, events: legacy.events ?? [] } : null
}

export async function createFamily(baby: Baby) {
  const user = state.user
  if (!user) return
  const fRef = doc(collection(db, 'families'))
  const code = newInviteCode()
  const legacy = await getLegacyData()

  const batch = writeBatch(db)
  batch.set(fRef, {
    members: [user.uid],
    memberNames: { [user.uid]: user.name },
    inviteCode: code,
    baby,
    activeBreast: null,
    createdAt: Date.now(),
  })
  batch.set(doc(db, 'invites', code), { familyId: fRef.id })
  batch.set(doc(db, 'users', user.uid), { familyId: fRef.id })
  for (const e of legacy?.events.slice(0, 400) ?? []) {
    batch.set(doc(fRef, 'events', e.id), { ...e, t: eventTime(e), by: user.uid })
  }
  await batch.commit()
  if (legacy) await del(LEGACY_KEY)
}

export type JoinResult = 'ok' | 'not-found' | 'error'

export async function joinFamily(rawCode: string): Promise<JoinResult> {
  const user = state.user
  if (!user) return 'error'
  const code = rawCode.trim().toUpperCase()
  try {
    const invite = await getDoc(doc(db, 'invites', code))
    const fid = invite.data()?.familyId as string | undefined
    if (!fid) return 'not-found'
    await updateDoc(doc(db, 'families', fid), {
      members: arrayUnion(user.uid),
      [`memberNames.${user.uid}`]: user.name,
    })
    await setDoc(doc(db, 'users', user.uid), { familyId: fid })
    return 'ok'
  } catch (e) {
    report(e)
    return 'error'
  }
}

// ---- baby & settings ----

export function setBaby(baby: Baby) {
  updateDoc(familyRef(), { baby }).catch(report)
}

export function setSettings(settings: Partial<Settings>) {
  const next = { ...state.settings, ...settings }
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(next))
  patch({ settings: next })
}

// ---- events ----

type NewEvent = LogEvent extends infer E ? (E extends LogEvent ? Omit<E, 'id' | 'createdAt'> : never) : never

function eventDoc(e: LogEvent) {
  return { ...e, t: eventTime(e), by: e.by ?? state.user?.uid }
}

export function addEvent(e: NewEvent) {
  const ref = doc(collection(familyRef(), 'events'))
  const full = { ...e, id: ref.id, createdAt: Date.now() } as LogEvent
  setDoc(ref, eventDoc(full)).catch(report)
}

/** Any event kind (design v9). Returns the new id, for undo. */
export function addAnyEvent(e: Record<string, unknown>): string {
  const ref = doc(collection(familyRef(), 'events'))
  const full = { ...e, id: ref.id, createdAt: Date.now() } as unknown as LogEvent
  setDoc(ref, eventDoc(full)).catch(report)
  return ref.id
}

/**
 * Import events from a file (e.g. a log kept in Excel before the app).
 * Each event keeps its own id, so importing the same file twice changes nothing.
 * Skips an event when one of the same kind already exists within 5 minutes.
 * Returns how many were added.
 */
export async function importEvents(list: Record<string, unknown>[]): Promise<number> {
  const near = (e: Record<string, unknown>) =>
    state.events.some(x => x.kind === e.kind && Math.abs(eventTime(x) - Number(e.start)) < 5 * 60_000)
  const fresh = list.filter(e => typeof e.id === 'string' && typeof e.start === 'number' && !near(e))
  for (let i = 0; i < fresh.length; i += 400) {
    const batch = writeBatch(db)
    for (const e of fresh.slice(i, i + 400)) {
      const full = { ...e, createdAt: Date.now() } as unknown as LogEvent
      batch.set(doc(familyRef(), 'events', String(e.id)), eventDoc(full))
    }
    await batch.commit()
  }
  return fresh.length
}

export function updateEvent(id: string, fields: Record<string, unknown>) {
  updateDoc(doc(familyRef(), 'events', id), fields).catch(report)
}

/** Shared fields on the family doc: activeSleep, handoffs, shared.* (dotted paths allowed). */
export function updateFamily(fields: Record<string, unknown>) {
  updateDoc(familyRef(), fields).catch(report)
}

export function deleteEvent(id: string) {
  deleteDoc(doc(familyRef(), 'events', id)).catch(report)
}

// ---- breastfeeding timer ----
// Stored as timestamps on the family doc, so it survives closing the app and
// both parents see the same running timer.

function setActive(activeBreast: ActiveBreast | null) {
  patch({ activeBreast }) // instant feedback; the snapshot confirms it
  updateDoc(familyRef(), { activeBreast }).catch(report)
}

/** Tap a side: start it, switch to it, or pause it if it is the one running. */
export function tapSide(side: Side, now = Date.now()) {
  const active = state.activeBreast
  if (!active) {
    setActive({ segments: [{ side, start: now }], by: state.user?.uid })
    return
  }
  const segs = active.segments.map((s) => ({ ...s }))
  const last = segs[segs.length - 1]
  const running = last && last.end == null
  if (running && last.side === side) {
    last.end = now // pause
  } else {
    if (running) last.end = now
    segs.push({ side, start: now })
  }
  setActive({ ...active, segments: segs })
}

export function finishBreast(now = Date.now()): string | null {
  const active = state.activeBreast
  if (!active) return null
  let id: string | null = null
  const segments = active.segments
    .map((s) => ({ side: s.side, start: s.start, end: s.end ?? now }))
    .filter((s) => s.end - s.start >= 1000)
  const batch = writeBatch(db)
  batch.update(familyRef(), { activeBreast: null })
  if (segments.length > 0) {
    const ref = doc(collection(familyRef(), 'events'))
    id = ref.id
    const event: LogEvent = {
      kind: 'breast',
      id: ref.id,
      createdAt: now,
      by: active.by ?? state.user?.uid,
      start: segments[0].start,
      end: segments[segments.length - 1].end,
      segments,
      ...(active.spit ? { spit: active.spit } : {}),
    }
    batch.set(ref, eventDoc(event))
  }
  patch({ activeBreast: null })
  batch.commit().catch(report)
  return id
}

/** Marks (or clears, with null) a spit-up on the running feed; it is kept when the feed is saved. */
export function setActiveSpit(spit: SpitUp | null) {
  if (state.activeBreast) setActive({ ...state.activeBreast, spit })
}

export function cancelBreast() {
  setActive(null)
}

export function runningSide(active: ActiveBreast | null): Side | null {
  if (!active) return null
  const last = active.segments[active.segments.length - 1]
  return last && last.end == null ? last.side : null
}

export function sideTotals(segments: { side: Side; start: number; end?: number }[], now: number) {
  const totals: Record<Side, number> = { R: 0, L: 0 }
  for (const s of segments) totals[s.side] += (s.end ?? now) - s.start
  return totals
}

/** Side the last finished breastfeed ended on. */
export function lastSide(events: LogEvent[]): Side | null {
  const last = events.find((e) => e.kind === 'breast')
  if (!last || last.kind !== 'breast') return null
  return last.segments[last.segments.length - 1]?.side ?? null
}

export function memberName(uid: string | undefined): string | null {
  if (!uid || !state.family) return null
  return state.family.memberNames[uid]?.split(' ')[0] ?? null
}

export function exportJson(): string {
  const { baby, events } = state
  return JSON.stringify({ baby, events }, null, 2)
}
