import type { Exercise, SetEntry, Unit, Workout } from '../types'

export const KG_PER_LB = 0.45359237

/** Epley estimate of a one-rep max. Reps above 20 are capped to keep estimates sane. */
export function e1rm(load: number, reps: number): number {
  if (!load || !reps || reps <= 0 || load <= 0) return 0
  if (reps === 1) return load
  return load * (1 + Math.min(reps, 20) / 30)
}

/** Effective load of a set in kg, including bodyweight share for bodyweight exercises. */
export function setLoad(ex: Exercise, set: SetEntry, bodyweight: number): number {
  const w = set.weight ?? 0
  if (ex.log === 'bodyweight') return Math.max(0, bodyweight * (ex.bwFactor ?? 1) + w)
  return w
}

export function setVolume(ex: Exercise, set: SetEntry, bodyweight: number): number {
  if (!set.done || set.kind === 'warmup') return 0
  if (ex.log !== 'weight' && ex.log !== 'bodyweight') return 0
  return setLoad(ex, set, bodyweight) * (set.reps ?? 0)
}

export function workoutVolume(w: Workout, lookup: (id: string) => Exercise | undefined): number {
  let total = 0
  for (const we of w.exercises) {
    const ex = lookup(we.exerciseId)
    if (!ex) continue
    for (const s of we.sets) total += setVolume(ex, s, w.bodyweight)
  }
  return total
}

export function completedSets(w: Workout): number {
  return w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0)
}

export function toUnit(kg: number, unit: Unit): number {
  return unit === 'kg' ? kg : kg / KG_PER_LB
}

export function fromUnit(value: number, unit: Unit): number {
  return unit === 'kg' ? value : value * KG_PER_LB
}

export function round(n: number, step = 0.5): number {
  return Math.round(n / step) * step
}

export function fmtWeight(kg: number, unit: Unit, digits = 1): string {
  const v = toUnit(kg, unit)
  return `${+v.toFixed(digits)} ${unit}`
}

export function fmtNumber(n: number): string {
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`
  if (n >= 10_000) return `${+(n / 1000).toFixed(1)}k`
  return Math.round(n).toLocaleString()
}

export function fmtDuration(seconds: number): string {
  seconds = Math.max(0, Math.round(seconds))
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h) return `${h}h ${m}m`
  if (m) return s ? `${m}m ${s}s` : `${m}m`
  return `${s}s`
}

export function fmtClock(seconds: number): string {
  seconds = Math.max(0, Math.round(seconds))
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  const mm = String(m).padStart(h ? 2 : 1, '0')
  const ss = String(s).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export function fmtDate(ts: number, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }): string {
  return new Date(ts).toLocaleDateString(undefined, opts)
}

export function startOfWeek(ts: number): number {
  const d = new Date(ts)
  const day = (d.getDay() + 6) % 7 // Monday = 0
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - day)
  return d.getTime()
}

export function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

const WEEK = 7 * 24 * 3600 * 1000

/** Consecutive weeks (ending this week or last week) with at least one workout. */
export function weekStreak(workouts: Workout[], now = Date.now()): number {
  const weeks = new Set(workouts.map((w) => startOfWeek(w.startedAt)))
  let cursor = startOfWeek(now)
  if (!weeks.has(cursor)) cursor -= WEEK
  let streak = 0
  while (weeks.has(cursor)) {
    streak++
    cursor = startOfWeek(cursor - WEEK + 3600 * 1000 * 12)
  }
  return streak
}

/** Plates per side for a target barbell weight. */
export function platesFor(totalKg: number, barKg: number, unit: Unit): number[] {
  const plates = unit === 'kg' ? [25, 20, 15, 10, 5, 2.5, 1.25] : [45, 35, 25, 10, 5, 2.5]
  let side = (toUnit(totalKg, unit) - toUnit(barKg, unit)) / 2
  const out: number[] = []
  for (const p of plates) {
    while (side >= p - 1e-6) {
      out.push(p)
      side -= p
    }
  }
  return out
}
