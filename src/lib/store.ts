import { useSyncExternalStore } from 'react'
import { EXERCISES } from '../data/exercises'
import type {
  AppData,
  Exercise,
  Gym,
  PersonalRecord,
  PRKind,
  Routine,
  SetEntry,
  Settings,
  Workout,
  WorkoutExercise,
} from '../types'
import { e1rm, setLoad } from './calc'
import { idbGet, idbSet, requestPersistence } from './db'
import { uid } from './id'
import { xpForWorkout } from './ranks'

const KEY = 'data'

export const DEFAULT_SETTINGS: Settings = {
  name: '',
  unit: 'kg',
  sex: 'male',
  bodyweight: 75,
  restSeconds: 120,
  weeklyGoal: 3,
  onboarded: false,
  keepScreenOn: true,
  restAlerts: true,
}

export function emptyData(): AppData {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    workouts: [],
    routines: [],
    customExercises: [],
    bodyweights: [],
    gyms: [],
    importAliases: {},
    active: null,
    rest: null,
  }
}

let state: AppData = emptyData()
let loaded = false
const listeners = new Set<() => void>()
let saveTimer: number | undefined

function emit() {
  for (const l of listeners) l()
}

function scheduleSave() {
  clearTimeout(saveTimer)
  saveTimer = window.setTimeout(flush, 250)
}

export async function flush() {
  clearTimeout(saveTimer)
  saveTimer = undefined
  try {
    await idbSet(KEY, state)
  } catch (err) {
    console.error('Saving failed', err)
  }
}

export function normalize(raw: Partial<AppData> | undefined | null): AppData {
  const base = emptyData()
  if (!raw || typeof raw !== 'object') return base
  return {
    ...base,
    ...raw,
    version: 1,
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    workouts: Array.isArray(raw.workouts) ? raw.workouts : [],
    routines: Array.isArray(raw.routines) ? raw.routines : [],
    customExercises: Array.isArray(raw.customExercises) ? raw.customExercises : [],
    bodyweights: Array.isArray(raw.bodyweights) ? raw.bodyweights : [],
    gyms: Array.isArray(raw.gyms) ? raw.gyms : [],
    importAliases: raw.importAliases && typeof raw.importAliases === 'object' ? raw.importAliases : {},
    active: raw.active ?? null,
    rest: raw.rest ?? null,
  }
}

export async function loadStore(): Promise<void> {
  if (loaded) return
  try {
    state = normalize(await idbGet<AppData>(KEY))
  } catch (err) {
    console.error('Loading failed', err)
  }
  rebuildLookup()
  loaded = true
  emit()
  requestPersistence()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
  window.addEventListener('pagehide', () => flush())
}

export function getState(): AppData {
  return state
}

export function setState(next: AppData) {
  if (next.customExercises !== state.customExercises) {
    state = next
    rebuildLookup()
  } else {
    state = next
  }
  emit()
  scheduleSave()
}

export function update(fn: (s: AppData) => AppData) {
  setState(fn(state))
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStore<T>(selector: (s: AppData) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state))
}

// ---- exercise lookup ---------------------------------------------------

let lookupMap = new Map<string, Exercise>()

function rebuildLookup() {
  lookupMap = new Map(EXERCISES.map((e) => [e.id, e]))
  for (const e of state.customExercises) lookupMap.set(e.id, e)
}
rebuildLookup()

export function getExercise(id: string): Exercise | undefined {
  return lookupMap.get(id)
}

export function allExercises(): Exercise[] {
  return [...lookupMap.values()]
}

// ---- settings ----------------------------------------------------------

export function setSettings(patch: Partial<Settings>) {
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }))
}

export function logBodyweight(kg: number, date = Date.now()) {
  update((s) => ({
    ...s,
    settings: { ...s.settings, bodyweight: kg },
    bodyweights: [...s.bodyweights, { id: uid(), date, weight: kg }].sort((a, b) => a.date - b.date),
  }))
}

export function deleteBodyweight(id: string) {
  update((s) => {
    const bodyweights = s.bodyweights.filter((b) => b.id !== id)
    const last = bodyweights[bodyweights.length - 1]
    return { ...s, bodyweights, settings: last ? { ...s.settings, bodyweight: last.weight } : s.settings }
  })
}

// ---- history helpers ---------------------------------------------------

/** Sets of the last finished workout that contained this exercise. */
export function previousSets(exerciseId: string, beforeTs = Infinity): SetEntry[] {
  const ws = state.workouts
  for (let i = ws.length - 1; i >= 0; i--) {
    const w = ws[i]
    if (w.startedAt >= beforeTs) continue
    const we = w.exercises.find((e) => e.exerciseId === exerciseId)
    if (we) return we.sets.filter((s) => s.done)
  }
  return []
}

// ---- active workout ----------------------------------------------------

export function newSet(prev?: Partial<SetEntry>): SetEntry {
  return {
    id: uid(),
    kind: prev?.kind === 'warmup' ? 'warmup' : 'normal',
    weight: prev?.weight,
    reps: prev?.reps,
    duration: prev?.duration,
    distance: prev?.distance,
    done: false,
  }
}

export function workoutExerciseFor(exerciseId: string): WorkoutExercise {
  const prev = previousSets(exerciseId)
  const sets = prev.length
    ? prev.map((p) => ({ ...newSet(p), kind: p.kind }))
    : [newSet(), newSet(), newSet()]
  return { id: uid(), exerciseId, sets }
}

export function startWorkout(routine?: Routine) {
  const now = Date.now()
  const name = routine?.name ?? defaultWorkoutName(now)
  const exercises: WorkoutExercise[] = routine
    ? routine.exercises.map((re) => {
        const prev = previousSets(re.exerciseId)
        return {
          id: uid(),
          exerciseId: re.exerciseId,
          notes: re.notes,
          restSeconds: re.restSeconds,
          supersetId: re.supersetId,
          sets: re.sets.map((rs, i) => ({
            ...rs,
            id: uid(),
            done: false,
            weight: rs.weight ?? prev[i]?.weight,
            reps: rs.reps ?? prev[i]?.reps,
          })),
        }
      })
    : []
  update((s) => ({
    ...s,
    active: {
      id: uid(),
      name,
      startedAt: now,
      exercises,
      routineId: routine?.id,
      bodyweight: s.settings.bodyweight,
    },
    rest: null,
  }))
}

export function defaultWorkoutName(ts: number): string {
  const h = new Date(ts).getHours()
  if (h < 5) return 'Night Workout'
  if (h < 12) return 'Morning Workout'
  if (h < 17) return 'Afternoon Workout'
  if (h < 21) return 'Evening Workout'
  return 'Night Workout'
}

export function updateActive(fn: (w: Workout) => void) {
  update((s) => {
    if (!s.active) return s
    const w = structuredClone(s.active)
    fn(w)
    return { ...s, active: w }
  })
}

export function startRest(seconds: number, label?: string) {
  if (seconds <= 0) return
  update((s) => ({ ...s, rest: { endsAt: Date.now() + seconds * 1000, total: seconds, label } }))
}

export function adjustRest(delta: number) {
  update((s) => {
    if (!s.rest) return s
    const endsAt = s.rest.endsAt + delta * 1000
    if (endsAt <= Date.now()) return { ...s, rest: null }
    return { ...s, rest: { endsAt, total: Math.max(1, s.rest.total + delta) } }
  })
}

export function stopRest() {
  update((s) => ({ ...s, rest: null }))
}

export function discardWorkout() {
  update((s) => ({ ...s, active: null, rest: null }))
}

/** Finishes the active workout. Returns the saved workout or null if nothing was completed. */
export function finishWorkout(): Workout | null {
  const s = state
  if (!s.active) return null
  const exercises = s.active.exercises
    .map((e) => ({ ...e, sets: e.sets.filter((set) => set.done) }))
    .filter((e) => e.sets.length > 0)
  if (!exercises.length) return null
  const w: Workout = {
    ...s.active,
    exercises,
    endedAt: Date.now(),
    bodyweight: s.settings.bodyweight,
  }
  w.prs = detectPRs(w, s.workouts)
  w.xp = xpForWorkout(w, w.prs.length)
  setState({ ...s, active: null, rest: null, workouts: [...s.workouts, w].sort((a, b) => a.startedAt - b.startedAt) })
  flush()
  return w
}

export function saveWorkout(w: Workout) {
  update((s) => ({
    ...s,
    workouts: s.workouts.map((x) => (x.id === w.id ? w : x)).sort((a, b) => a.startedAt - b.startedAt),
  }))
}

export function deleteWorkout(id: string) {
  update((s) => ({ ...s, workouts: s.workouts.filter((w) => w.id !== id) }))
}

// ---- personal records --------------------------------------------------

type Bests = Partial<Record<PRKind, number>>

export function setBests(ex: Exercise, set: SetEntry, bodyweight: number): Bests {
  if (!set.done || set.kind === 'warmup') return {}
  const b: Bests = {}
  if (ex.log === 'weight' || ex.log === 'bodyweight') {
    const load = setLoad(ex, set, bodyweight)
    if (set.reps) {
      if (ex.log === 'weight' && set.weight) {
        b.weight = set.weight
        b.e1rm = e1rm(set.weight, set.reps)
        b.volume = set.weight * set.reps
      }
      if (ex.log === 'bodyweight') {
        b.reps = set.reps
        if (set.weight && set.weight > 0) b.weight = set.weight
        b.e1rm = e1rm(load, set.reps)
      }
    }
  } else if (ex.log === 'reps' && set.reps) b.reps = set.reps
  else if (ex.log === 'duration' && set.duration) b.duration = set.duration
  else if (ex.log === 'distance') {
    if (set.distance) b.distance = set.distance
    if (set.duration) b.duration = set.duration
  }
  return b
}

function exerciseBests(exerciseId: string, workouts: Workout[]): Bests {
  const ex = getExercise(exerciseId)
  const out: Bests = {}
  if (!ex) return out
  for (const w of workouts) {
    for (const we of w.exercises) {
      if (we.exerciseId !== exerciseId) continue
      for (const s of we.sets) {
        const b = setBests(ex, s, w.bodyweight)
        for (const k of Object.keys(b) as PRKind[]) out[k] = Math.max(out[k] ?? 0, b[k]!)
      }
    }
  }
  return out
}

export function detectPRs(w: Workout, history: Workout[]): PersonalRecord[] {
  const prs: PersonalRecord[] = []
  const seen = new Set<string>()
  for (const we of w.exercises) {
    if (seen.has(we.exerciseId)) continue
    seen.add(we.exerciseId)
    const before = exerciseBests(we.exerciseId, history.filter((h) => h.startedAt < w.startedAt && h.id !== w.id))
    // Only count records once there is something to beat.
    if (!Object.keys(before).length) continue
    const now = exerciseBests(we.exerciseId, [{ ...w, exercises: w.exercises.filter((e) => e.exerciseId === we.exerciseId) }])
    for (const k of Object.keys(now) as PRKind[]) {
      if ((now[k] ?? 0) > (before[k] ?? 0) + 1e-9) prs.push({ exerciseId: we.exerciseId, kind: k, value: now[k]! })
    }
  }
  return prs
}

// ---- routines ----------------------------------------------------------

export function saveRoutine(r: Routine) {
  update((s) => {
    const exists = s.routines.some((x) => x.id === r.id)
    const next = { ...r, updatedAt: Date.now() }
    return { ...s, routines: exists ? s.routines.map((x) => (x.id === r.id ? next : x)) : [...s.routines, next] }
  })
}

export function deleteRoutine(id: string) {
  update((s) => ({ ...s, routines: s.routines.filter((r) => r.id !== id) }))
}

export function routineFromWorkout(w: Workout): Routine {
  return {
    id: uid(),
    name: w.name,
    updatedAt: Date.now(),
    exercises: w.exercises.map((e) => ({
      id: uid(),
      exerciseId: e.exerciseId,
      restSeconds: e.restSeconds,
      supersetId: e.supersetId,
      notes: e.notes,
      sets: e.sets.map(({ kind, weight, reps, duration, distance }) => ({ kind, weight, reps, duration, distance })),
    })),
  }
}

// ---- custom exercises --------------------------------------------------

export function saveCustomExercise(ex: Exercise) {
  update((s) => {
    const exists = s.customExercises.some((e) => e.id === ex.id)
    return {
      ...s,
      customExercises: exists ? s.customExercises.map((e) => (e.id === ex.id ? ex : e)) : [...s.customExercises, ex],
    }
  })
}

export function deleteCustomExercise(id: string) {
  update((s) => ({ ...s, customExercises: s.customExercises.filter((e) => e.id !== id) }))
}

// ---- text import ---------------------------------------------------------

/** Adds finished workouts (oldest first), filling in records and XP in date order. */
export function importWorkouts(list: Workout[], aliases: Record<string, string>) {
  update((s) => {
    const all = [...s.workouts]
    for (const w of [...list].sort((a, b) => a.startedAt - b.startedAt)) {
      const before = all.filter((x) => x.startedAt < w.startedAt)
      const prs = detectPRs(w, before)
      all.push({ ...w, prs, xp: xpForWorkout(w, prs.length) })
    }
    all.sort((a, b) => a.startedAt - b.startedAt)
    return { ...s, workouts: all, importAliases: { ...s.importAliases, ...aliases } }
  })
  flush()
}

/** Bodyweight logged on or before a date, else the current one. */
export function bodyweightAt(ts: number): number {
  const s = getState()
  let bw = s.settings.bodyweight
  for (const b of s.bodyweights) if (b.date <= ts + 86400000) bw = b.weight
  return bw
}

// ---- gyms -------------------------------------------------------------

export function saveGym(g: Gym, makeActive = false) {
  update((s) => {
    const exists = s.gyms.some((x) => x.id === g.id)
    const gyms = exists ? s.gyms.map((x) => (x.id === g.id ? g : x)) : [...s.gyms, g]
    const activeGymId = makeActive || !s.settings.activeGymId ? g.id : s.settings.activeGymId
    return { ...s, gyms, settings: { ...s.settings, activeGymId } }
  })
}

export function deleteGym(id: string) {
  update((s) => {
    const gyms = s.gyms.filter((g) => g.id !== id)
    const activeGymId = s.settings.activeGymId === id ? gyms[0]?.id : s.settings.activeGymId
    return { ...s, gyms, settings: { ...s.settings, activeGymId } }
  })
}

export function setActiveGym(id: string | undefined) {
  setSettings({ activeGymId: id })
}

/** The active gym, if the user has set one up. */
export function useActiveGym(): Gym | undefined {
  return useStore((s) => s.gyms.find((g) => g.id === s.settings.activeGymId))
}

// ---- backup ------------------------------------------------------------

export function replaceAll(data: AppData) {
  setState(normalize(data))
  flush()
}
