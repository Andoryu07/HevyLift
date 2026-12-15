import { ALL_MUSCLES } from '../data/exercises'
import type { Muscle, PRKind, Workout } from '../types'
import { getExercise } from './store'

export function totalXp(workouts: Workout[]): number {
  return workouts.reduce((n, w) => n + (w.xp ?? 0), 0)
}

/** Working sets per muscle (secondary muscles count half). */
export function muscleSets(workouts: Workout[]): Record<Muscle, number> {
  const out = Object.fromEntries(ALL_MUSCLES.map((m) => [m, 0])) as Record<Muscle, number>
  for (const w of workouts)
    for (const we of w.exercises) {
      const ex = getExercise(we.exerciseId)
      if (!ex) continue
      const n = we.sets.filter((s) => s.done && s.kind !== 'warmup').length
      for (const m of ex.primary) out[m] += n
      for (const m of ex.secondary) out[m] += n / 2
    }
  return out
}

/** Colour for a training-load heat map. */
export function heat(value: number, max: number): string | undefined {
  if (value <= 0 || max <= 0) return undefined
  const t = Math.min(1, value / max)
  const alpha = 0.25 + t * 0.75
  return `rgba(${Math.round(91 + t * 164)}, ${Math.round(140 - t * 50)}, ${Math.round(255 - t * 140)}, ${alpha})`
}

export const PR_LABEL: Record<PRKind, string> = {
  e1rm: 'Est. 1RM',
  weight: 'Heaviest weight',
  volume: 'Best set volume',
  reps: 'Most reps',
  duration: 'Longest time',
  distance: 'Longest distance',
}
