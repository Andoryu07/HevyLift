import { ALL_MUSCLES } from '../data/exercises'
import type { Exercise, Muscle, SetEntry, Sex, Standard, Workout } from '../types'
import { e1rm } from './calc'

/**
 * Strength ranks.
 *
 * Every ranked exercise maps the user's best set onto a continuous strength score:
 *   0 = nothing, 1 = beginner, 2 = novice, 3 = intermediate, 4 = advanced, 5 = elite, 6 = max.
 * The score is then split into tiers, each with three divisions (III → II → I).
 * Muscle ranks take the best exercise that trains the muscle, and the overall rank
 * is a weighted average across all muscles, so untrained muscles hold it back.
 */

export interface Tier {
  id: string
  name: string
  min: number
  color: string
  /** gradient stops for badges */
  from: string
  to: string
}

export const TIERS: Tier[] = [
  { id: 'iron', name: 'Iron', min: 0, color: '#8b93a1', from: '#5b6270', to: '#a9b0bc' },
  { id: 'bronze', name: 'Bronze', min: 0.8, color: '#d08a4c', from: '#8a4b1d', to: '#e9a66a' },
  { id: 'silver', name: 'Silver', min: 1.5, color: '#c9d1dc', from: '#7d8794', to: '#eef2f7' },
  { id: 'gold', name: 'Gold', min: 2.2, color: '#f2c94c', from: '#b7871b', to: '#ffe58a' },
  { id: 'platinum', name: 'Platinum', min: 2.9, color: '#4fd1c5', from: '#1c8c84', to: '#9ff3ea' },
  { id: 'diamond', name: 'Diamond', min: 3.5, color: '#5aa9ff', from: '#2357c9', to: '#a7d3ff' },
  { id: 'champion', name: 'Champion', min: 4.1, color: '#b06bff', from: '#6a24c9', to: '#dcb6ff' },
  { id: 'titan', name: 'Titan', min: 4.7, color: '#ff5470', from: '#b3122f', to: '#ff9aa9' },
  { id: 'olympian', name: 'Olympian', min: 5.3, color: '#ffd56b', from: '#ff7a00', to: '#fff1a8' },
]

export const MAX_SCORE = 6
const DIVISIONS = ['III', 'II', 'I']

export interface Rank {
  score: number
  tier: Tier
  tierIndex: number
  /** 'III' | 'II' | 'I' | '' (top tier has none) */
  division: string
  /** 0..1 progress to the next division */
  progress: number
  label: string
  /** rounded points shown in the UI */
  points: number
}

export function rankFromScore(score: number): Rank {
  score = Math.max(0, Math.min(MAX_SCORE, score))
  let i = TIERS.length - 1
  while (i > 0 && score < TIERS[i].min) i--
  const tier = TIERS[i]
  const points = Math.round(score * 1000)
  if (i === TIERS.length - 1) {
    const progress = (score - tier.min) / (MAX_SCORE - tier.min)
    return { score, tier, tierIndex: i, division: '', progress, label: tier.name, points }
  }
  const span = (TIERS[i + 1].min - tier.min) / 3
  const d = Math.min(2, Math.floor((score - tier.min) / span))
  const progress = (score - tier.min - d * span) / span
  return { score, tier, tierIndex: i, division: DIVISIONS[d], progress, label: `${tier.name} ${DIVISIONS[d]}`, points }
}

/** Score at which the next division (or tier) starts, for "x to go" hints. */
export function nextRankScore(score: number): number | null {
  const r = rankFromScore(score)
  if (r.tierIndex === TIERS.length - 1) return null
  const span = (TIERS[r.tierIndex + 1].min - r.tier.min) / 3
  const d = DIVISIONS.indexOf(r.division)
  return r.tier.min + (d + 1) * span
}

/** Rough share of gym-goers below this score. */
export function percentile(score: number): number {
  if (score <= 0) return 0
  const p = 100 / (1 + Math.exp(-(score - 2.7) * 1.7))
  return Math.min(99.9, Math.max(1, p))
}

const FEMALE_RATIO: Record<Exercise['region'], number> = { upper: 0.58, lower: 0.72, core: 0.8 }
const FEMALE_REPS: Record<Exercise['region'], number> = { upper: 0.45, lower: 0.75, core: 0.85 }

export function adjustedLevels(ex: Exercise, sex: Sex): Standard['levels'] | null {
  if (!ex.standard) return null
  if (sex === 'male') return ex.standard.levels
  const f = ex.standard.kind === 'ratio' ? FEMALE_RATIO[ex.region] : FEMALE_REPS[ex.region]
  return ex.standard.levels.map((l) => l * f) as Standard['levels']
}

/** The raw value compared against standards: 1RM/bodyweight ratio or bodyweight-rep equivalent. */
export function setValue(ex: Exercise, set: SetEntry, bodyweight: number): number {
  if (!ex.standard || !set.done || set.kind === 'warmup' || !set.reps || bodyweight <= 0) return 0
  if (ex.standard.kind === 'ratio') {
    const load = ex.log === 'bodyweight' ? bodyweight * (ex.bwFactor ?? 1) + (set.weight ?? 0) : set.weight ?? 0
    return e1rm(load, set.reps) / bodyweight
  }
  const base = bodyweight * (ex.bwFactor ?? 1)
  const load = base + (set.weight ?? 0)
  if (load <= 0 || base <= 0) return 0
  const reps = Math.min(set.reps, 150)
  if (!set.weight) return reps
  const est = load * (1 + reps / 30)
  return Math.max(0, (est / base - 1) * 30)
}

export function valueToScore(value: number, levels: Standard['levels']): number {
  if (value <= 0) return 0
  const pts = [0, ...levels]
  for (let i = 1; i < pts.length; i++) {
    if (value < pts[i]) return i - 1 + (value - pts[i - 1]) / (pts[i] - pts[i - 1])
  }
  const step = levels[4] - levels[3]
  return Math.min(MAX_SCORE, 5 + (value - levels[4]) / (step || 1))
}

export function setScore(ex: Exercise, set: SetEntry, bodyweight: number, sex: Sex): number {
  const levels = adjustedLevels(ex, sex)
  if (!levels) return 0
  return valueToScore(setValue(ex, set, bodyweight), levels)
}

/** Value needed to reach a target score, inverse of valueToScore. */
export function scoreToValue(score: number, levels: Standard['levels']): number {
  const pts = [0, ...levels]
  if (score <= 5) {
    const i = Math.floor(score)
    if (i >= 5) return levels[4]
    return pts[i] + (score - i) * (pts[i + 1] - pts[i])
  }
  return levels[4] + (score - 5) * (levels[4] - levels[3])
}

export interface ExerciseRank {
  exerciseId: string
  rank: Rank
  bestSet: SetEntry
  bodyweight: number
  date: number
  workoutId: string
}

export interface MuscleRank {
  muscle: Muscle
  rank: Rank
  /** exercise that sets the muscle rank */
  from?: string
}

export interface RankSummary {
  exercises: Map<string, ExerciseRank>
  muscles: Record<Muscle, MuscleRank>
  overall: Rank
}

/** Smaller muscles count half towards the overall rank. */
export const MUSCLE_WEIGHT: Record<Muscle, number> = {
  chest: 1,
  shoulders: 1,
  biceps: 0.75,
  triceps: 0.75,
  forearms: 0.4,
  abs: 0.5,
  obliques: 0.3,
  traps: 0.5,
  lats: 1,
  upper_back: 1,
  lower_back: 0.6,
  glutes: 0.8,
  quads: 1,
  hamstrings: 0.8,
  adductors: 0.3,
  calves: 0.5,
}

/** How much a secondary muscle gets from an exercise score. */
const SECONDARY_SHARE = 0.75

export function computeRanks(
  workouts: Workout[],
  lookup: (id: string) => Exercise | undefined,
  sex: Sex,
): RankSummary {
  const best = new Map<string, ExerciseRank>()
  for (const w of workouts) {
    for (const we of w.exercises) {
      const ex = lookup(we.exerciseId)
      if (!ex?.standard) continue
      for (const s of we.sets) {
        const score = setScore(ex, s, w.bodyweight, sex)
        if (score <= 0) continue
        const cur = best.get(ex.id)
        if (!cur || score > cur.rank.score) {
          best.set(ex.id, {
            exerciseId: ex.id,
            rank: rankFromScore(score),
            bestSet: s,
            bodyweight: w.bodyweight,
            date: w.startedAt,
            workoutId: w.id,
          })
        }
      }
    }
  }

  const muscleScore = {} as Record<Muscle, { score: number; from?: string }>
  for (const m of ALL_MUSCLES) muscleScore[m] = { score: 0 }
  for (const er of best.values()) {
    const ex = lookup(er.exerciseId)!
    for (const m of ex.primary) {
      if (er.rank.score > muscleScore[m].score) muscleScore[m] = { score: er.rank.score, from: ex.id }
    }
    for (const m of ex.secondary) {
      const s = er.rank.score * SECONDARY_SHARE
      if (s > muscleScore[m].score) muscleScore[m] = { score: s, from: ex.id }
    }
  }

  const muscles = {} as Record<Muscle, MuscleRank>
  let total = 0
  let weight = 0
  for (const m of ALL_MUSCLES) {
    muscles[m] = { muscle: m, rank: rankFromScore(muscleScore[m].score), from: muscleScore[m].from }
    total += muscleScore[m].score * MUSCLE_WEIGHT[m]
    weight += MUSCLE_WEIGHT[m]
  }
  return { exercises: best, muscles, overall: rankFromScore(total / weight) }
}

// ---- XP & levels -------------------------------------------------------

export function xpForWorkout(w: Workout, prCount: number): number {
  let sets = 0
  for (const e of w.exercises) sets += e.sets.filter((s) => s.done && s.kind !== 'warmup').length
  const minutes = w.endedAt ? (w.endedAt - w.startedAt) / 60000 : 0
  return Math.round(50 + sets * 10 + Math.min(60, minutes) + prCount * 25)
}

/** XP needed to go from `level` to `level + 1`. */
export function xpToNext(level: number): number {
  return 300 + 100 * (level - 1)
}

export function levelFromXp(xp: number): { level: number; into: number; need: number } {
  let level = 1
  let rest = xp
  while (rest >= xpToNext(level)) {
    rest -= xpToNext(level)
    level++
  }
  return { level, into: rest, need: xpToNext(level) }
}
