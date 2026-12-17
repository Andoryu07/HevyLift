/**
 * Parses free-form workout notes (e.g. copied from Samsung Notes) into workouts.
 *
 *   15.12.2026 Push day
 *   Bench press
 *   8x80, 8x80, 6x85kg
 *   Incline DB press: 3x10x26
 *   Pull ups 10 8 6
 *   - Lateral raise 15x10 15x10
 *
 * A line with a date starts a new workout. A line with text starts a new exercise;
 * sets can follow on the same line or on the next lines.
 */

import type { Exercise, Unit } from '../types'
import { fromUnit } from './calc'

export type SetOrder = 'auto' | 'reps-weight' | 'weight-reps'

export interface ParsedSet {
  reps?: number
  /** kg */
  weight?: number
  duration?: number
  warmup?: boolean
}

export interface ParsedExercise {
  raw: string
  sets: ParsedSet[]
  line: number
}

export interface ParsedWorkout {
  date: Date | null
  title: string
  exercises: ParsedExercise[]
}

export interface ParseResult {
  workouts: ParsedWorkout[]
  ignored: { line: number; text: string }[]
}

const NUM = String.raw`(\d+(?:[.,]\d+)?)`
const UNIT = String.raw`\s*(kg|kgs|lbs?|lb|#)?`
const X = String.raw`\s*[x×*X]\s*`

const RE_TRIPLE = new RegExp(`${NUM}${X}${NUM}${X}${NUM}${UNIT}`, 'gi')
const RE_PAIR = new RegExp(`${NUM}${UNIT}${X}${NUM}${UNIT}`, 'gi')
const RE_WEIGHT_FOR = new RegExp(`${NUM}\\s*(kg|lbs?)\\s*(?:for|@|/|-)?\\s*(\\d+)\\s*(?:reps?|r)\\b`, 'gi')
const RE_REPS_AT = new RegExp(`(\\d+)\\s*(?:reps?|r)\\s*(?:@|at|with|s)\\s*${NUM}${UNIT}`, 'gi')
const RE_TIME = /(\d+):(\d{2})|(\d+)\s*(?:s|sec|secs|seconds)\b|(\d+)\s*(?:min|mins|minutes)\b/gi
const RE_BW = /\b(bw|bodyweight|body weight|vlastní váha|vlastni vaha)\b/gi

const MONTHS: Record<string, number> = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  led: 0, úno: 1, uno: 1, bře: 2, bre: 2, dub: 3, kvě: 4, kve: 4, čer: 5, cer: 5, srp: 7, zář: 8, zar: 8, říj: 9, rij: 9, lis: 10, pro: 11,
}

const num = (s: string) => parseFloat(s.replace(',', '.'))

function toKg(v: number, unit: string | undefined, fallback: Unit): number {
  const u = unit?.toLowerCase()
  if (u && (u.startsWith('lb') || u === '#')) return fromUnit(v, 'lb')
  if (u && u.startsWith('kg')) return v
  return fromUnit(v, fallback)
}

/** Finds a date at the start of a line; returns it with the rest of the line. */
export function parseDate(line: string, now = new Date()): { date: Date; rest: string } | null {
  const s = line.trim()
  const fix = (y: number | undefined, m: number, d: number) => {
    let year = y ?? now.getFullYear()
    if (year < 100) year += 2000
    if (m < 0 || m > 11 || d < 1 || d > 31) return null
    const date = new Date(year, m, d, 18, 0, 0)
    // no year given and the date lands in the future: it was last year
    if (y === undefined && date.getTime() > now.getTime() + 86400000) date.setFullYear(year - 1)
    return date
  }
  let m = s.match(/^(?:[a-zá-ž]+\.?,?\s+)?(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\.?(?=\s|$|[,:-])/i)
  if (m) {
    const d = fix(m[3] ? +m[3] : undefined, +m[2] - 1, +m[1])
    if (d) return { date: d, rest: s.slice(m[0].length) }
  }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?=\s|$)/)
  if (m) {
    const d = fix(+m[1], +m[2] - 1, +m[3])
    if (d) return { date: d, rest: s.slice(m[0].length) }
  }
  m = s.match(/^(?:[a-z]+,?\s+)?(\d{1,2})\.?\s+([a-zá-ž]{3,})\.?(?:\s+(\d{4}))?(?=\s|$|[,:-])/i)
  if (m && MONTHS[m[2].slice(0, 3).toLowerCase()] !== undefined) {
    const d = fix(m[3] ? +m[3] : undefined, MONTHS[m[2].slice(0, 3).toLowerCase()], +m[1])
    if (d) return { date: d, rest: s.slice(m[0].length) }
  }
  m = s.match(/^([a-z]{3,})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?(?:\s+(\d{4}))?(?=\s|$|[,:-])/i)
  if (m && MONTHS[m[1].slice(0, 3).toLowerCase()] !== undefined) {
    const d = fix(m[3] ? +m[3] : undefined, MONTHS[m[1].slice(0, 3).toLowerCase()], +m[2])
    if (d) return { date: d, rest: s.slice(m[0].length) }
  }
  return null
}

function orderPair(a: number, aUnit: string | undefined, b: number, bUnit: string | undefined, order: SetOrder): { reps: number; weight: number; unit?: string } {
  if (aUnit && !bUnit) return { weight: a, unit: aUnit, reps: b }
  if (bUnit && !aUnit) return { weight: b, unit: bUnit, reps: a }
  if (order === 'weight-reps') return { weight: a, reps: b, unit: aUnit ?? bUnit }
  if (order === 'reps-weight') return { reps: a, weight: b, unit: aUnit ?? bUnit }
  // auto: reps are whole numbers and usually small
  const aRepsLike = Number.isInteger(a) && a <= 30
  const bRepsLike = Number.isInteger(b) && b <= 30
  if (aRepsLike && !bRepsLike) return { reps: a, weight: b, unit: bUnit }
  if (bRepsLike && !aRepsLike) return { weight: a, reps: b, unit: aUnit }
  return { reps: a, weight: b, unit: bUnit ?? aUnit }
}

/** Pulls every set out of a line; returns the sets and the text that is left. */
export function extractSets(line: string, unit: Unit, order: SetOrder): { sets: ParsedSet[]; rest: string } {
  const found: { at: number; sets: ParsedSet[] }[] = []
  let text = line
  const warm = /warm|rozcvi|w-?up/i.test(line)
  const take = (re: RegExp, fn: (m: RegExpExecArray) => ParsedSet[]) => {
    re.lastIndex = 0
    let m: RegExpExecArray | null
    const blanks: [number, number][] = []
    while ((m = re.exec(text))) {
      found.push({ at: m.index, sets: fn(m) })
      blanks.push([m.index, m[0].length])
    }
    for (const [i, l] of blanks.reverse()) text = text.slice(0, i) + ' '.repeat(l) + text.slice(i + l)
  }
  take(RE_TRIPLE, (m) => {
    const sets = Math.min(20, num(m[1]))
    const reps = num(m[2])
    const w = toKg(num(m[3]), m[4], unit)
    return Array.from({ length: sets }, () => ({ reps, weight: w, warmup: warm }))
  })
  take(RE_WEIGHT_FOR, (m) => [{ weight: toKg(num(m[1]), m[2], unit), reps: num(m[3]), warmup: warm }])
  take(RE_REPS_AT, (m) => [{ reps: num(m[1]), weight: toKg(num(m[2]), m[3], unit), warmup: warm }])
  take(RE_PAIR, (m) => {
    const p = orderPair(num(m[1]), m[2], num(m[3]), m[4], order)
    return [{ reps: p.reps, weight: toKg(p.weight, p.unit, unit), warmup: warm }]
  })
  take(RE_TIME, (m) => {
    const secs = m[1] ? +m[1] * 60 + +m[2] : m[3] ? +m[3] : +m[4] * 60
    return [{ duration: secs, warmup: warm }]
  })
  text = text.replace(RE_BW, ' ')

  // bare numbers after the name: reps-only sets ("Pull ups 10 8 6", "Dips: 12, 10")
  const bare = text.match(/(?:^|[\s:,;/-])(\d{1,3})(?=$|[\s,;/])/g)
  const letters = text.replace(/[\d\s.,;:/()+-]/g, '')
  if (bare && (found.length === 0 || letters.length === 0)) {
    const nums = bare.map((b) => parseInt(b.replace(/\D/g, ''), 10)).filter((n) => n > 0 && n <= 200)
    const idx = text.search(/(?:^|[\s:,;/-])\d{1,3}(?=$|[\s,;/])/)
    if (nums.length) {
      found.push({ at: idx, sets: nums.map((reps) => ({ reps, warmup: warm })) })
      text = text.replace(/(?:^|[\s:,;/-])\d{1,3}(?=$|[\s,;/])/g, ' ')
    }
  }

  found.sort((a, b) => a.at - b.at)
  const rest = text
    .replace(/\b(sets?|reps?|série|serie|opakování|opak)\b/gi, ' ')
    .replace(/^[\s\-–—•*·>]+|\d+\.\s+/, '')
    .replace(/[\s:,;=|–—-]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()
  return { sets: found.flatMap((f) => f.sets), rest }
}

export function parseWorkoutText(input: string, unit: Unit, order: SetOrder, now = new Date()): ParseResult {
  const lines = input.replace(/\r/g, '').split('\n')
  const workouts: ParsedWorkout[] = []
  const ignored: ParseResult['ignored'] = []
  let current: ParsedWorkout | null = null
  let exercise: ParsedExercise | null = null

  const ensureWorkout = () => {
    if (!current) {
      current = { date: null, title: '', exercises: [] }
      workouts.push(current)
    }
    return current
  }

  lines.forEach((rawLine, i) => {
    const line = rawLine.replace(/^[\s\-–—•*·>]+/, '').replace(/^\d+[.)]\s+(?=\D)/, '').trim()
    if (!line) return

    const date = parseDate(line, now)
    if (date && !/\d\s*[x×*]\s*\d/.test(date.rest)) {
      current = { date: date.date, title: date.rest.replace(/^[\s,:-]+/, '').trim(), exercises: [] }
      workouts.push(current)
      exercise = null
      return
    }

    const { sets, rest } = extractSets(line, unit, order)
    const hasName = /[a-zá-ž]{2,}/i.test(rest)

    if (hasName) {
      // a lone title line before any exercise, e.g. "Push day"
      if (!sets.length && current && (current as ParsedWorkout).exercises.length === 0 && !(current as ParsedWorkout).title && /\b(day|workout|trénink|trenink|push|pull|legs|upper|lower|full body)\b/i.test(rest)) {
        ;(current as ParsedWorkout).title = rest
        return
      }
      exercise = { raw: rest, sets: [...sets], line: i + 1 }
      ensureWorkout().exercises.push(exercise)
      return
    }
    if (sets.length) {
      if (!exercise) {
        ignored.push({ line: i + 1, text: rawLine.trim() })
        return
      }
      ;(exercise as ParsedExercise).sets.push(...sets)
      return
    }
    ignored.push({ line: i + 1, text: rawLine.trim() })
  })

  // names that never got any sets were comments, not exercises
  for (const w of workouts) {
    for (const e of w.exercises) if (!e.sets.length) ignored.push({ line: e.line, text: lines[e.line - 1].trim() })
    w.exercises = w.exercises.filter((e) => e.sets.length)
  }
  ignored.sort((x, y) => x.line - y.line)
  return { workouts: workouts.filter((w) => w.exercises.length), ignored }
}

// ---- exercise name matching ---------------------------------------------------

const SYNONYMS: [RegExp, string][] = [
  [/\bdb\b|\bdumbells?\b|\bjednoruč\p{L}*|\bjednoruc\p{L}*/gu, 'dumbbell'],
  [/\bbb\b|\bobouruč\p{L}*|\bobouruc\p{L}*|\bčinka\b|\bcinka\b/gu, 'barbell'],
  [/\bkb\b/gu, 'kettlebell'],
  [/\bez\b/gu, 'ez bar'],
  [/\bohp\b|\bmilitary press\b|\btlak na ramena\b|\btlaky na ramena\b/gu, 'overhead press'],
  [/\brdl\b|\brumunsk\p{L}* mrtv\p{L}* tah\b/gu, 'romanian deadlift'],
  [/\bdl\b|\bmrtv\p{L}* tah\p{L}*\b/gu, 'deadlift'],
  [/\bbp\b|\bbench\b(?! press| dip)|\bbenchpress\b|\bbenč\b/gu, 'bench press'],
  [/\bsquats?\b|\bdřep\p{L}*|\bdrep\p{L}*/gu, 'squat'],
  [/\bpull ?-?ups?\b|\bpullups?\b|\bshyb\p{L}*/gu, 'pull up'],
  [/\bchin ?-?ups?\b/gu, 'chin up'],
  [/\bpush ?-?ups?\b|\bklik\p{L}*/gu, 'push up'],
  [/\bdips?\b|\bbradl\p{L}*/gu, 'dip'],
  [/\blat ?pull ?-?downs?\b|\bpulldowns?\b|\bstahov\p{L}*/gu, 'lat pulldown'],
  [/\bpřítah\p{L}*|\bpritah\p{L}*|\brows?\b|\browing\b/gu, 'row'],
  [/\blegpress\b|\blegpres\b/gu, 'leg press'],
  [/\bpředkop\p{L}*|\bpredkop\p{L}*|\bleg ext\p{L}*/gu, 'leg extension'],
  [/\bzakop\p{L}*|\bham(?:string)? curls?\b/gu, 'leg curl'],
  [/\bvýpad\p{L}*|\bvypad\p{L}*|\blunges?\b/gu, 'lunge'],
  [/\blýtk\p{L}*|\blytk\p{L}*|\bcalf raises?\b|\bcalves\b/gu, 'calf raise'],
  [/\bzkracovačk\p{L}*|\bzkracovack\p{L}*|\bcrunches\b/gu, 'crunch'],
  [/\bprkno\b|\bplanks?\b/gu, 'plank'],
  [/\bbiceps? curls?\b/gu, 'bicep curl'],
  [/\bcurls\b/gu, 'curl'],
  [/\bpushdowns?\b|\bpress ?downs?\b/gu, 'pushdown'],
  [/\bskull ?crushers?\b|\bfrancouz\p{L}*/gu, 'skull crusher'],
  [/\blaterals?\b|\blateral raises?\b|\bupaž\p{L}*|\bupaz\p{L}*|\bside raises?\b/gu, 'lateral raise'],
  [/\bflys?\b|\bflies\b|\bfly\b|\brozpaž\p{L}*|\brozpaz\p{L}*/gu, 'fly'],
  [/\bshrugs?\b|\bkrčen\p{L}*|\bkrcen\p{L}*/gu, 'shrug'],
  [/\bhip thrusts?\b|\bglute bridges?\b/gu, 'hip thrust'],
  [/\bface ?pulls?\b/gu, 'face pull'],
  [/\bincline\b|\bšikm\p{L}*|\bsikm\p{L}*/gu, 'incline'],
  [/\bseated\b|\bvsed[eě]\b/gu, 'seated'],
  [/\bmachine\b|\bstroj\p{L}*/gu, 'machine'],
  [/\bcable\b|\bkladk\p{L}*/gu, 'cable'],
]

/** Names that mean one exercise only when written on their own. */
const WHOLE: [RegExp, string][] = [
  [/^(bicepsy?|biceps|bicep|curls?|bicepsový zdvih|bicepsovy zdvih)$/, 'bicep curl dumbbell'],
  [/^(tricepsy?|triceps|tricep)$/, 'triceps pushdown cable'],
  [/^(bench press|bench)$/, 'bench press barbell'],
  [/^(squat)$/, 'squat barbell'],
  [/^(deadlift)$/, 'deadlift barbell'],
  [/^(row)$/, 'bent over row barbell'],
  [/^(fly)$/, 'chest fly dumbbell'],
  [/^(shrug)$/, 'shrug barbell'],
]

const STOP = new Set(['the', 'and', 'with', 'na', 's', 'se', 'a', 'v', 'press'])

function basic(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFC')
    .replace(/[()[\]{}"'`.,:;!?_/\\]+/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Normalises what the user wrote: abbreviations, plurals, Czech names. */
export function normalizeName(raw: string): string {
  let s = basic(raw)
  for (const [re, rep] of SYNONYMS) s = s.replace(re, rep)
  s = s.replace(/\s+/g, ' ').trim()
  for (const [re, rep] of WHOLE) if (re.test(s)) return rep
  return s
}

const stem = (w: string) => w.replace(/(ies)$/, 'y').replace(/(es|s)$/, '')

function tokens(s: string, user = true): string[] {
  return (user ? normalizeName(s) : basic(s))
    .split(' ')
    .map(stem)
    .filter((t) => t && !STOP.has(t))
}

const EQUIP_WORDS: Record<string, Exercise['equipment']> = {
  barbell: 'barbell',
  dumbbell: 'dumbbell',
  machine: 'machine',
  cable: 'cable',
  kettlebell: 'kettlebell',
  band: 'band',
}

export interface Match {
  exercise: Exercise | null
  score: number
}

/** Best library match for a written exercise name. */
export function matchExercise(raw: string, all: Exercise[], usage: Map<string, number>, aliases: Record<string, string>): Match {
  const key = normalizeName(raw)
  const aliased = aliases[key]
  if (aliased) {
    const ex = all.find((e) => e.id === aliased)
    if (ex) return { exercise: ex, score: 1 }
  }
  const t = new Set(tokens(raw))
  if (!t.size) return { exercise: null, score: 0 }
  const wantEquip = [...t].map((w) => EQUIP_WORDS[w]).find(Boolean)
  let best: Exercise | null = null
  let bestScore = 0
  const scoreName = (ex: Exercise, name: string): number => {
    const e = new Set(tokens(name, false))
    let common = 0
    for (const w of t) if (e.has(w)) common++
    if (!common) return 0
    // Dice similarity on tokens, ignoring equipment words in the library name
    const eCore = [...e].filter((w) => !EQUIP_WORDS[w])
    const tCore = [...t].filter((w) => !EQUIP_WORDS[w])
    let coreCommon = 0
    for (const w of tCore) if (eCore.includes(w)) coreCommon++
    let score = (2 * coreCommon) / (tCore.length + eCore.length || 1)
    if (wantEquip) score += ex.equipment === wantEquip ? 0.15 : -0.25
    else if (ex.equipment === 'barbell') score += 0.04
    score += Math.min(0.08, (usage.get(ex.id) ?? 0) * 0.01)
    if (basic(name.replace(/\s*\(.*\)/, '')) === key || basic(name) === basic(raw)) score += 0.3
    return score
  }
  for (const ex of all) {
    const score = Math.max(scoreName(ex, ex.name), ...(ex.aliases ?? []).map((a) => scoreName(ex, a) - 0.02))
    if (score > bestScore) {
      bestScore = score
      best = ex
    }
  }
  return { exercise: bestScore >= 0.45 ? best : null, score: Math.min(1, bestScore) }
}
