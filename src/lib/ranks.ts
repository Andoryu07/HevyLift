import { ALL_MUSCLES } from '../data/exercises'
import OPL from '../data/oplStandards.json'
import type { Exercise, Muscle, SetEntry, Sex, Workout } from '../types'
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

// ---- strength standards ------------------------------------------------
//
// Squat, bench press and deadlift standards come from the OpenPowerlifting archive
// (public domain): raw lifters aged 18+, fitted as  kg = a * bodyweight^b  for each
// percentile (see scripts/opl_standards.py). Levels are anchored to competitors:
//   intermediate = 5th percentile, advanced = median, elite = 90th, score cap = 99th.
// Beginner and novice sit below the competitive range.
// Every other weighted lift is scaled from the closest base lift by a fixed ratio.
// Bodyweight-rep and core exercises keep simple rep / ratio standards.

type BaseLift = 'squat' | 'bench' | 'deadlift'

const OPL_DATA = OPL as unknown as {
  percentiles: number[]
  sex: Record<'M' | 'F', Record<BaseLift, { a: number[]; b: number[]; bodyweightRange: [number, number] }>>
}

/** Male elite ratios the per-exercise ratios were written against. */
const BASE_ELITE: Record<BaseLift, number> = { squat: 2.75, bench: 2.0, deadlift: 3.25 }
const ANCHOR = { intermediate: 5, advanced: 50, elite: 90, max: 99 }
const NOVICE_SHARE = 0.67
const BEGINNER_SHARE = 0.42

const BASE_OVERRIDE: Record<string, BaseLift> = {
  deadlift: 'deadlift',
  'sumo-deadlift': 'deadlift',
  'trap-bar-deadlift': 'deadlift',
  'rack-pull': 'deadlift',
  squat: 'squat',
  'bench-press': 'bench',
}

/** Exercises whose numbers come straight from competition data. */
const DIRECT: Record<string, BaseLift> = {
  squat: 'squat',
  'bench-press': 'bench',
  deadlift: 'deadlift',
  'sumo-deadlift': 'deadlift',
}

const FEMALE_RATIO: Record<Exercise['region'], number> = { upper: 0.58, lower: 0.72, core: 0.8 }
const FEMALE_REPS: Record<Exercise['region'], number> = { upper: 0.45, lower: 0.75, core: 0.85 }

export function baseLiftFor(ex: Exercise): BaseLift | null {
  if (!ex.standard || ex.standard.kind !== 'ratio' || ex.region === 'core') return null
  if (BASE_OVERRIDE[ex.id]) return BASE_OVERRIDE[ex.id]
  if (ex.region === 'upper') return 'bench'
  return ex.primary.includes('hamstrings') || ex.primary.includes('lower_back') ? 'deadlift' : 'squat'
}

/** 1RM (kg) at a competitor percentile for a sex and bodyweight. */
function oplKg(lift: BaseLift, sex: Sex, pct: number, bodyweight: number): number {
  const d = OPL_DATA.sex[sex === 'male' ? 'M' : 'F'][lift]
  const i = OPL_DATA.percentiles.indexOf(pct)
  const bw = Math.min(170, Math.max(40, bodyweight))
  return d.a[i] * Math.pow(bw, d.b[i])
}

export interface Standards {
  unit: 'kg' | 'reps'
  /** beginner, novice, intermediate, advanced, elite */
  levels: [number, number, number, number, number]
  /** value at the top score */
  max: number
  base: BaseLift | null
}

export function standardsFor(ex: Exercise, sex: Sex, bodyweight: number): Standards | null {
  if (!ex.standard || bodyweight <= 0) return null
  const elite = ex.standard.levels[4]
  if (ex.standard.kind === 'reps') {
    const f = sex === 'male' ? 1 : FEMALE_REPS[ex.region]
    const levels = ex.standard.levels.map((l) => l * f) as Standards['levels']
    return { unit: 'reps', levels, max: levels[4] + (levels[4] - levels[3]), base: null }
  }
  const base = baseLiftFor(ex)
  if (!base) {
    const f = sex === 'male' ? 1 : FEMALE_RATIO[ex.region]
    const levels = ex.standard.levels.map((l) => l * f * bodyweight) as Standards['levels']
    return { unit: 'kg', levels, max: levels[4] + (levels[4] - levels[3]), base: null }
  }
  const factor = elite / BASE_ELITE[base]
  const kg = (p: number) => factor * oplKg(base, sex, p, bodyweight)
  const intermediate = kg(ANCHOR.intermediate)
  return {
    unit: 'kg',
    levels: [intermediate * BEGINNER_SHARE, intermediate * NOVICE_SHARE, intermediate, kg(ANCHOR.advanced), kg(ANCHOR.elite)],
    max: kg(ANCHOR.max),
    base,
  }
}

/** The value compared against standards: estimated 1RM in kg, or bodyweight-rep equivalent. */
export function setValue(ex: Exercise, set: SetEntry, bodyweight: number): number {
  if (!ex.standard || !set.done || set.kind === 'warmup' || !set.reps || bodyweight <= 0) return 0
  if (ex.standard.kind === 'ratio') {
    const load = ex.log === 'bodyweight' ? bodyweight * (ex.bwFactor ?? 1) + (set.weight ?? 0) : set.weight ?? 0
    return e1rm(load, set.reps)
  }
  const base = bodyweight * (ex.bwFactor ?? 1)
  const load = base + (set.weight ?? 0)
  if (load <= 0 || base <= 0) return 0
  const reps = Math.min(set.reps, 150)
  if (!set.weight) return reps
  const est = load * (1 + reps / 30)
  return Math.max(0, (est / base - 1) * 30)
}

export function valueToScore(value: number, s: Standards): number {
  if (value <= 0) return 0
  const pts = [0, ...s.levels]
  for (let i = 1; i < pts.length; i++) {
    if (value < pts[i]) return i - 1 + (value - pts[i - 1]) / (pts[i] - pts[i - 1])
  }
  const top = s.max - s.levels[4]
  return Math.min(MAX_SCORE, 5 + (value - s.levels[4]) / (top || 1))
}

export function setScore(ex: Exercise, set: SetEntry, bodyweight: number, sex: Sex): number {
  const s = standardsFor(ex, sex, bodyweight)
  if (!s) return 0
  return valueToScore(setValue(ex, set, bodyweight), s)
}

/** Value needed to reach a target score, inverse of valueToScore. */
export function scoreToValue(score: number, s: Standards): number {
  const pts = [0, ...s.levels]
  if (score < 5) {
    const i = Math.floor(score)
    return pts[i] + (score - i) * (pts[i + 1] - pts[i])
  }
  return s.levels[4] + (Math.min(score, MAX_SCORE) - 5) * (s.max - s.levels[4])
}

/**
 * Share of raw powerlifting competitors of the same sex and bodyweight that this
 * 1RM beats. Only for the competition lifts; null for everything else.
 */
export function competitorPercentile(ex: Exercise, kg: number, bodyweight: number, sex: Sex): number | null {
  const lift = DIRECT[ex.id]
  if (!lift || kg <= 0) return null
  const P = OPL_DATA.percentiles
  const vals = P.map((p) => oplKg(lift, sex, p, bodyweight))
  if (kg <= vals[0]) return Math.max(0, (kg / vals[0]) * P[0])
  for (let i = 1; i < P.length; i++) {
    if (kg < vals[i]) return P[i - 1] + ((kg - vals[i - 1]) / (vals[i] - vals[i - 1])) * (P[i] - P[i - 1])
  }
  return 99.5
}

export const STANDARDS_SOURCE = 'OpenPowerlifting'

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
