export type Side = 'R' | 'L'

export interface Baby {
  name: string
  /** YYYY-MM-DD */
  birthDate: string
  /** YYYY-MM-DD, optional: development periods are counted from it (PRD ד-27) */
  dueDate?: string
}

export interface Segment {
  side: Side
  start: number
  end: number
}

interface BaseEvent {
  id: string
  createdAt: number
  /** uid of the parent who logged it */
  by?: string
}

export interface BreastEvent extends BaseEvent {
  kind: 'breast'
  start: number
  end: number
  segments: Segment[]
  spit?: SpitUp | null
}

/** Spit-up during or after a breastfeed. */
export type SpitUp = 'small' | 'big'

export type MilkType = 'breast' | 'formula'

export interface BottleEvent extends BaseEvent {
  kind: 'bottle'
  /** stage-1 bottles used `time`; newer events use `start` */
  time?: number
  start?: number
  ml: number
  milk: MilkType
}

/** Sleep, diaper, pumping and solid food (design v9). Free-form extra fields. */
export interface OtherEvent extends BaseEvent {
  kind: 'sleep' | 'diaper' | 'pump' | 'solid' | 'tummy' | 'spit' | 'awake'
  start: number
  end?: number
  [field: string]: unknown
}

export type LogEvent = BreastEvent | BottleEvent | OtherEvent

/** A breastfeeding session in progress. The last segment has no `end` while running. */
export interface ActiveBreast {
  segments: { side: Side; start: number; end?: number }[]
  by?: string
  spit?: SpitUp | null
}

export type Theme = 'auto' | 'light' | 'dark'

export interface Settings {
  theme: Theme
}

export interface User {
  uid: string
  name: string
}

export interface Family {
  id: string
  members: string[]
  memberNames: Record<string, string>
  inviteCode: string
}

export type Phase = 'loading' | 'signedOut' | 'noFamily' | 'ready'

export interface AppState {
  phase: Phase
  user: User | null
  family: Family | null
  baby: Baby | null
  events: LogEvent[]
  activeBreast: ActiveBreast | null
  /** raw family document: activeSleep, handoffs, shared settings (design v9) */
  doc: Record<string, unknown> | null
  settings: Settings
}

export const SIDE_LABEL: Record<Side, string> = { R: 'ימין', L: 'שמאל' }
export const MILK_LABEL: Record<MilkType, string> = { breast: 'חלב אם', formula: 'תמ"ל' }

export function eventTime(e: LogEvent): number {
  if (e.kind === 'bottle') return e.start ?? e.time ?? 0
  return e.start
}
