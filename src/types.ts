export type Muscle =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'traps'
  | 'lats'
  | 'upper_back'
  | 'lower_back'
  | 'glutes'
  | 'quads'
  | 'hamstrings'
  | 'adductors'
  | 'calves'

export type Equipment =
  | 'barbell'
  | 'dumbbell'
  | 'machine'
  | 'cable'
  | 'bodyweight'
  | 'kettlebell'
  | 'band'
  | 'other'

/**
 * How a set of the exercise is logged.
 * weight     – load x reps
 * bodyweight – added (or assisting, negative) load x reps
 * reps       – reps only
 * duration   – time only
 * distance   – distance and time
 */
export type LogType = 'weight' | 'bodyweight' | 'reps' | 'duration' | 'distance'

export type Region = 'upper' | 'lower' | 'core'

export interface Standard {
  /** 'ratio' = estimated 1RM / bodyweight, 'reps' = bodyweight reps equivalent */
  kind: 'ratio' | 'reps'
  /** beginner, novice, intermediate, advanced, elite (male) */
  levels: [number, number, number, number, number]
}

export interface Exercise {
  id: string
  name: string
  equipment: Equipment
  log: LogType
  primary: Muscle[]
  secondary: Muscle[]
  region: Region
  /** share of bodyweight moved, for bodyweight exercises */
  bwFactor?: number
  standard?: Standard
  custom?: boolean
  /** pictogram key, for custom exercises */
  icon?: string
  /** pictogram key for library exercises (overrides the built-in mapping) */
  pose?: string
  /** form-demo key and what the hands hold */
  anim?: string
  animLoad?: 'bb' | 'db' | 'kb' | 'none'
  /** gym equipment needed: every inner list needs one of its items */
  requires?: string[][]
  /** other names people use, for search and imports */
  aliases?: string[]
  /** exercise-specific form cues (otherwise the movement's cues are used) */
  cues?: { steps: string[]; tips: string[] }
}

export type SetKind = 'normal' | 'warmup' | 'drop' | 'failure'

export interface SetEntry {
  id: string
  kind: SetKind
  /** kg; for bodyweight exercises this is the added load */
  weight?: number
  reps?: number
  /** seconds */
  duration?: number
  /** km */
  distance?: number
  rpe?: number
  done: boolean
}

export interface WorkoutExercise {
  id: string
  exerciseId: string
  sets: SetEntry[]
  notes?: string
  restSeconds?: number
  supersetId?: string
}

export interface Workout {
  id: string
  name: string
  startedAt: number
  endedAt?: number
  exercises: WorkoutExercise[]
  notes?: string
  routineId?: string
  /** kg, captured when the workout was finished */
  bodyweight: number
  xp?: number
  prs?: PersonalRecord[]
}

export type PRKind = 'e1rm' | 'weight' | 'volume' | 'reps' | 'duration' | 'distance'

export interface PersonalRecord {
  exerciseId: string
  kind: PRKind
  value: number
}

export interface RoutineExercise {
  id: string
  exerciseId: string
  sets: Omit<SetEntry, 'done' | 'id'>[]
  restSeconds?: number
  notes?: string
  supersetId?: string
}

export interface Routine {
  id: string
  name: string
  notes?: string
  exercises: RoutineExercise[]
  updatedAt: number
}

export interface BodyweightEntry {
  id: string
  date: number
  weight: number
}

export type Unit = 'kg' | 'lb'
export type Sex = 'male' | 'female'

export interface Settings {
  name: string
  unit: Unit
  sex: Sex
  /** kg */
  bodyweight: number
  birthYear?: number
  restSeconds: number
  weeklyGoal: number
  onboarded: boolean
  keepScreenOn: boolean
  /** alert when rest ends while the app is in the background */
  restAlerts: boolean
  /** gym whose equipment filters the exercise list */
  activeGymId?: string
}

export interface Gym {
  id: string
  name: string
  /** ids from the gym equipment catalogue */
  equipment: string[]
}

export interface AppData {
  version: 1
  settings: Settings
  workouts: Workout[]
  routines: Routine[]
  customExercises: Exercise[]
  bodyweights: BodyweightEntry[]
  gyms: Gym[]
  /** remembered "name as written" → exercise id, from text imports */
  importAliases: Record<string, string>
  active: Workout | null
  rest: { endsAt: number; total: number; label?: string } | null
}
