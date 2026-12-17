import type { Equipment, Exercise, LogType, Muscle, Region } from '../types'
import { MORE_EXERCISES } from './exercisesMore'

/**
 * Built-in exercise library.
 *
 * Weighted lifts carry an "elite" estimated-1RM-to-bodyweight ratio for a male lifter
 * (dumbbell numbers are per hand). The five strength levels are derived from it:
 * beginner 25%, novice 40%, intermediate 60%, advanced 80%, elite 100%.
 * Bodyweight lifts carry rep standards instead.
 */

const LEVEL_SHARES = [0.25, 0.4, 0.6, 0.8, 1] as const

function weighted(
  id: string,
  name: string,
  equipment: Equipment,
  primary: Muscle[],
  secondary: Muscle[],
  region: Region,
  elite?: number,
): Exercise {
  return {
    id,
    name,
    equipment,
    log: 'weight',
    primary,
    secondary,
    region,
    standard: elite
      ? {
          kind: 'ratio',
          levels: LEVEL_SHARES.map((s) => +(elite * s).toFixed(3)) as [number, number, number, number, number],
        }
      : undefined,
  }
}

function bodyweight(
  id: string,
  name: string,
  primary: Muscle[],
  secondary: Muscle[],
  region: Region,
  bwFactor: number,
  reps?: [number, number, number, number, number],
  equipment: Equipment = 'bodyweight',
): Exercise {
  return {
    id,
    name,
    equipment,
    log: 'bodyweight',
    primary,
    secondary,
    region,
    bwFactor,
    standard: reps ? { kind: 'reps', levels: reps } : undefined,
  }
}

function other(
  id: string,
  name: string,
  equipment: Equipment,
  log: LogType,
  primary: Muscle[],
  secondary: Muscle[],
  region: Region,
): Exercise {
  return { id, name, equipment, log, primary, secondary, region }
}

const BASE_EXERCISES: Exercise[] = [
  // ---- Chest
  weighted('bench-press', 'Bench Press (Barbell)', 'barbell', ['chest'], ['triceps', 'shoulders'], 'upper', 2.0),
  weighted('incline-bench-press', 'Incline Bench Press (Barbell)', 'barbell', ['chest'], ['shoulders', 'triceps'], 'upper', 1.7),
  weighted('decline-bench-press', 'Decline Bench Press (Barbell)', 'barbell', ['chest'], ['triceps'], 'upper', 2.0),
  weighted('db-bench-press', 'Bench Press (Dumbbell)', 'dumbbell', ['chest'], ['triceps', 'shoulders'], 'upper', 0.85),
  weighted('incline-db-press', 'Incline Bench Press (Dumbbell)', 'dumbbell', ['chest'], ['shoulders', 'triceps'], 'upper', 0.75),
  weighted('db-fly', 'Chest Fly (Dumbbell)', 'dumbbell', ['chest'], ['shoulders'], 'upper', 0.5),
  weighted('chest-press-machine', 'Chest Press (Machine)', 'machine', ['chest'], ['triceps', 'shoulders'], 'upper', 2.0),
  weighted('pec-deck', 'Pec Deck (Machine)', 'machine', ['chest'], ['shoulders'], 'upper', 1.6),
  weighted('cable-fly', 'Cable Fly Crossover', 'cable', ['chest'], ['shoulders'], 'upper', 0.9),
  weighted('smith-bench-press', 'Bench Press (Smith Machine)', 'machine', ['chest'], ['triceps', 'shoulders'], 'upper', 1.9),
  bodyweight('push-up', 'Push Up', ['chest'], ['triceps', 'shoulders', 'abs'], 'upper', 0.64, [5, 15, 30, 50, 70]),
  bodyweight('dip', 'Chest Dip', ['chest', 'triceps'], ['shoulders'], 'upper', 1, [2, 8, 16, 26, 36]),

  // ---- Shoulders
  weighted('overhead-press', 'Overhead Press (Barbell)', 'barbell', ['shoulders'], ['triceps', 'upper_back'], 'upper', 1.35),
  weighted('push-press', 'Push Press', 'barbell', ['shoulders'], ['triceps', 'quads'], 'upper', 1.6),
  weighted('db-shoulder-press', 'Shoulder Press (Dumbbell)', 'dumbbell', ['shoulders'], ['triceps'], 'upper', 0.6),
  weighted('arnold-press', 'Arnold Press (Dumbbell)', 'dumbbell', ['shoulders'], ['triceps'], 'upper', 0.5),
  weighted('machine-shoulder-press', 'Shoulder Press (Machine)', 'machine', ['shoulders'], ['triceps'], 'upper', 1.4),
  weighted('lateral-raise', 'Lateral Raise (Dumbbell)', 'dumbbell', ['shoulders'], ['traps'], 'upper', 0.35),
  weighted('cable-lateral-raise', 'Lateral Raise (Cable)', 'cable', ['shoulders'], [], 'upper', 0.3),
  weighted('front-raise', 'Front Raise (Dumbbell)', 'dumbbell', ['shoulders'], ['chest'], 'upper', 0.35),
  weighted('rear-delt-fly', 'Rear Delt Fly (Dumbbell)', 'dumbbell', ['shoulders', 'upper_back'], [], 'upper', 0.3),
  weighted('reverse-pec-deck', 'Reverse Fly (Machine)', 'machine', ['shoulders', 'upper_back'], [], 'upper', 1.1),
  weighted('face-pull', 'Face Pull (Cable)', 'cable', ['shoulders', 'upper_back'], ['traps'], 'upper', 0.9),
  weighted('upright-row', 'Upright Row (Barbell)', 'barbell', ['shoulders', 'traps'], ['biceps'], 'upper', 1.05),

  // ---- Back
  weighted('deadlift', 'Deadlift (Barbell)', 'barbell', ['lower_back', 'glutes', 'hamstrings'], ['quads', 'traps', 'forearms', 'lats'], 'lower', 3.25),
  weighted('sumo-deadlift', 'Sumo Deadlift (Barbell)', 'barbell', ['glutes', 'quads', 'adductors'], ['lower_back', 'hamstrings', 'traps'], 'lower', 3.1),
  weighted('trap-bar-deadlift', 'Trap Bar Deadlift', 'barbell', ['quads', 'glutes'], ['lower_back', 'hamstrings', 'traps'], 'lower', 3.4),
  weighted('rack-pull', 'Rack Pull', 'barbell', ['lower_back', 'traps'], ['glutes', 'hamstrings', 'forearms'], 'lower', 3.6),
  weighted('barbell-row', 'Bent Over Row (Barbell)', 'barbell', ['upper_back', 'lats'], ['biceps', 'lower_back', 'shoulders'], 'upper', 1.75),
  weighted('pendlay-row', 'Pendlay Row (Barbell)', 'barbell', ['upper_back', 'lats'], ['biceps', 'lower_back'], 'upper', 1.6),
  weighted('t-bar-row', 'T-Bar Row', 'barbell', ['upper_back', 'lats'], ['biceps'], 'upper', 2.0),
  weighted('db-row', 'Bent Over Row (Dumbbell)', 'dumbbell', ['lats', 'upper_back'], ['biceps'], 'upper', 0.85),
  weighted('lat-pulldown', 'Lat Pulldown (Cable)', 'cable', ['lats'], ['biceps', 'upper_back'], 'upper', 1.5),
  weighted('seated-cable-row', 'Seated Cable Row', 'cable', ['upper_back', 'lats'], ['biceps'], 'upper', 1.7),
  weighted('machine-row', 'Seated Row (Machine)', 'machine', ['upper_back', 'lats'], ['biceps'], 'upper', 1.6),
  weighted('straight-arm-pulldown', 'Straight Arm Pulldown (Cable)', 'cable', ['lats'], ['triceps'], 'upper', 0.9),
  weighted('db-pullover', 'Pullover (Dumbbell)', 'dumbbell', ['lats', 'chest'], ['triceps'], 'upper', 0.6),
  weighted('barbell-shrug', 'Shrug (Barbell)', 'barbell', ['traps'], ['forearms'], 'upper', 2.6),
  weighted('db-shrug', 'Shrug (Dumbbell)', 'dumbbell', ['traps'], ['forearms'], 'upper', 0.95),
  weighted('good-morning', 'Good Morning (Barbell)', 'barbell', ['hamstrings', 'lower_back'], ['glutes'], 'lower', 1.6),
  bodyweight('pull-up', 'Pull Up', ['lats'], ['biceps', 'upper_back', 'forearms'], 'upper', 1, [1, 5, 12, 20, 28]),
  bodyweight('chin-up', 'Chin Up', ['lats', 'biceps'], ['upper_back', 'forearms'], 'upper', 1, [1, 6, 13, 21, 29]),
  bodyweight('inverted-row', 'Inverted Row', ['upper_back'], ['lats', 'biceps'], 'upper', 0.6, [3, 10, 18, 28, 38]),
  bodyweight('back-extension', 'Back Extension', ['lower_back'], ['glutes', 'hamstrings'], 'core', 0.5, [5, 15, 25, 38, 50]),
  bodyweight('assisted-pull-up', 'Assisted Pull Up (Machine)', ['lats'], ['biceps', 'upper_back'], 'upper', 1, [1, 5, 12, 20, 28], 'machine'),

  // ---- Arms
  weighted('barbell-curl', 'Bicep Curl (Barbell)', 'barbell', ['biceps'], ['forearms'], 'upper', 1.0),
  weighted('ez-bar-curl', 'Bicep Curl (EZ Bar)', 'barbell', ['biceps'], ['forearms'], 'upper', 1.0),
  weighted('db-curl', 'Bicep Curl (Dumbbell)', 'dumbbell', ['biceps'], ['forearms'], 'upper', 0.5),
  weighted('hammer-curl', 'Hammer Curl (Dumbbell)', 'dumbbell', ['biceps', 'forearms'], [], 'upper', 0.55),
  weighted('incline-db-curl', 'Incline Curl (Dumbbell)', 'dumbbell', ['biceps'], [], 'upper', 0.42),
  weighted('concentration-curl', 'Concentration Curl', 'dumbbell', ['biceps'], [], 'upper', 0.42),
  weighted('preacher-curl', 'Preacher Curl (EZ Bar)', 'barbell', ['biceps'], ['forearms'], 'upper', 0.9),
  weighted('cable-curl', 'Bicep Curl (Cable)', 'cable', ['biceps'], ['forearms'], 'upper', 1.0),
  weighted('close-grip-bench', 'Close Grip Bench Press', 'barbell', ['triceps', 'chest'], ['shoulders'], 'upper', 1.75),
  weighted('skull-crusher', 'Skull Crusher (EZ Bar)', 'barbell', ['triceps'], [], 'upper', 0.95),
  weighted('triceps-pushdown', 'Triceps Pushdown (Cable)', 'cable', ['triceps'], [], 'upper', 1.1),
  weighted('rope-pushdown', 'Triceps Rope Pushdown', 'cable', ['triceps'], [], 'upper', 0.9),
  weighted('overhead-triceps-ext', 'Overhead Triceps Extension (Dumbbell)', 'dumbbell', ['triceps'], [], 'upper', 0.6),
  weighted('cable-overhead-ext', 'Overhead Triceps Extension (Cable)', 'cable', ['triceps'], [], 'upper', 0.9),
  weighted('wrist-curl', 'Wrist Curl (Barbell)', 'barbell', ['forearms'], [], 'upper', 0.9),
  weighted('reverse-curl', 'Reverse Curl (Barbell)', 'barbell', ['forearms', 'biceps'], [], 'upper', 0.75),
  bodyweight('bench-dip', 'Bench Dip', ['triceps'], ['chest', 'shoulders'], 'upper', 0.7, [5, 15, 25, 40, 55]),
  bodyweight('triceps-dip', 'Triceps Dip', ['triceps'], ['chest', 'shoulders'], 'upper', 1, [2, 8, 16, 26, 36]),
  other('farmers-walk', "Farmer's Walk", 'dumbbell', 'weight', ['forearms', 'traps'], ['abs', 'quads'], 'upper'),

  // ---- Legs
  weighted('squat', 'Squat (Barbell)', 'barbell', ['quads', 'glutes'], ['hamstrings', 'lower_back', 'adductors'], 'lower', 2.75),
  weighted('front-squat', 'Front Squat (Barbell)', 'barbell', ['quads'], ['glutes', 'abs', 'upper_back'], 'lower', 2.25),
  weighted('smith-squat', 'Squat (Smith Machine)', 'machine', ['quads', 'glutes'], ['hamstrings'], 'lower', 2.6),
  weighted('hack-squat', 'Hack Squat (Machine)', 'machine', ['quads'], ['glutes'], 'lower', 3.5),
  weighted('leg-press', 'Leg Press (Machine)', 'machine', ['quads', 'glutes'], ['hamstrings', 'adductors'], 'lower', 5.5),
  weighted('goblet-squat', 'Goblet Squat', 'dumbbell', ['quads', 'glutes'], ['abs'], 'lower', 1.0),
  weighted('bulgarian-split-squat', 'Bulgarian Split Squat (Dumbbell)', 'dumbbell', ['quads', 'glutes'], ['hamstrings', 'adductors'], 'lower', 0.65),
  weighted('barbell-lunge', 'Lunge (Barbell)', 'barbell', ['quads', 'glutes'], ['hamstrings', 'adductors'], 'lower', 1.9),
  weighted('db-lunge', 'Lunge (Dumbbell)', 'dumbbell', ['quads', 'glutes'], ['hamstrings', 'adductors'], 'lower', 0.65),
  weighted('step-up', 'Step Up (Dumbbell)', 'dumbbell', ['quads', 'glutes'], ['hamstrings'], 'lower', 0.6),
  weighted('leg-extension', 'Leg Extension (Machine)', 'machine', ['quads'], [], 'lower', 2.0),
  weighted('romanian-deadlift', 'Romanian Deadlift (Barbell)', 'barbell', ['hamstrings', 'glutes'], ['lower_back', 'forearms'], 'lower', 2.6),
  weighted('db-romanian-deadlift', 'Romanian Deadlift (Dumbbell)', 'dumbbell', ['hamstrings', 'glutes'], ['lower_back'], 'lower', 0.95),
  weighted('lying-leg-curl', 'Lying Leg Curl (Machine)', 'machine', ['hamstrings'], ['calves'], 'lower', 1.5),
  weighted('seated-leg-curl', 'Seated Leg Curl (Machine)', 'machine', ['hamstrings'], [], 'lower', 1.6),
  weighted('hip-thrust', 'Hip Thrust (Barbell)', 'barbell', ['glutes'], ['hamstrings', 'quads'], 'lower', 3.5),
  weighted('glute-bridge', 'Glute Bridge (Barbell)', 'barbell', ['glutes'], ['hamstrings'], 'lower', 3.0),
  weighted('cable-kickback', 'Glute Kickback (Cable)', 'cable', ['glutes'], ['hamstrings'], 'lower', 0.8),
  weighted('hip-abduction', 'Hip Abduction (Machine)', 'machine', ['glutes'], [], 'lower', 2.5),
  weighted('hip-adduction', 'Hip Adduction (Machine)', 'machine', ['adductors'], [], 'lower', 2.5),
  weighted('standing-calf-raise', 'Standing Calf Raise (Machine)', 'machine', ['calves'], [], 'lower', 3.0),
  weighted('seated-calf-raise', 'Seated Calf Raise (Machine)', 'machine', ['calves'], [], 'lower', 2.4),
  weighted('leg-press-calf-raise', 'Calf Press (Leg Press)', 'machine', ['calves'], [], 'lower', 4.5),
  bodyweight('bodyweight-squat', 'Bodyweight Squat', ['quads', 'glutes'], ['hamstrings'], 'lower', 0.7, [10, 25, 45, 70, 100]),
  bodyweight('pistol-squat', 'Pistol Squat', ['quads', 'glutes'], ['abs'], 'lower', 1, [1, 3, 8, 15, 22]),
  bodyweight('nordic-curl', 'Nordic Hamstring Curl', ['hamstrings'], ['glutes'], 'lower', 0.6, [1, 3, 6, 10, 15]),
  bodyweight('calf-raise-bw', 'Calf Raise (Bodyweight)', ['calves'], [], 'lower', 1, [10, 25, 40, 60, 80]),

  // ---- Core
  weighted('cable-crunch', 'Cable Crunch', 'cable', ['abs'], ['obliques'], 'core', 1.6),
  weighted('ab-crunch-machine', 'Crunch (Machine)', 'machine', ['abs'], [], 'core', 1.5),
  weighted('russian-twist', 'Russian Twist (Weighted)', 'other', ['obliques'], ['abs'], 'core'),
  weighted('woodchopper', 'Cable Woodchopper', 'cable', ['obliques'], ['abs', 'shoulders'], 'core', 0.6),
  bodyweight('hanging-leg-raise', 'Hanging Leg Raise', ['abs'], ['obliques', 'forearms'], 'core', 0.35, [2, 8, 15, 22, 30]),
  bodyweight('hanging-knee-raise', 'Hanging Knee Raise', ['abs'], ['forearms'], 'core', 0.3, [5, 12, 20, 30, 40]),
  bodyweight('sit-up', 'Sit Up', ['abs'], ['obliques'], 'core', 0.4, [10, 25, 40, 60, 80]),
  bodyweight('crunch', 'Crunch', ['abs'], [], 'core', 0.3, [10, 25, 45, 70, 100]),
  bodyweight('ab-wheel', 'Ab Wheel Rollout', ['abs'], ['lats', 'shoulders'], 'core', 0.5, [1, 5, 12, 20, 30], 'other'),
  other('plank', 'Plank', 'bodyweight', 'duration', ['abs'], ['obliques', 'shoulders'], 'core'),
  other('side-plank', 'Side Plank', 'bodyweight', 'duration', ['obliques'], ['abs'], 'core'),
  other('dead-bug', 'Dead Bug', 'bodyweight', 'reps', ['abs'], [], 'core'),
  other('mountain-climber', 'Mountain Climber', 'bodyweight', 'reps', ['abs'], ['shoulders', 'quads'], 'core'),

  // ---- Olympic / full body
  weighted('power-clean', 'Power Clean', 'barbell', ['quads', 'glutes', 'traps'], ['hamstrings', 'shoulders', 'lower_back'], 'lower', 1.75),
  weighted('clean-and-jerk', 'Clean and Jerk', 'barbell', ['quads', 'shoulders', 'glutes'], ['traps', 'triceps', 'hamstrings'], 'lower', 1.75),
  weighted('snatch', 'Snatch', 'barbell', ['quads', 'shoulders', 'glutes'], ['traps', 'hamstrings', 'upper_back'], 'lower', 1.4),
  weighted('kb-swing', 'Kettlebell Swing', 'kettlebell', ['glutes', 'hamstrings'], ['lower_back', 'shoulders'], 'lower', 0.8),
  weighted('thruster', 'Thruster (Barbell)', 'barbell', ['quads', 'shoulders'], ['glutes', 'triceps'], 'lower', 1.4),
  other('burpee', 'Burpee', 'bodyweight', 'reps', ['quads', 'chest'], ['shoulders', 'abs'], 'lower'),
  other('box-jump', 'Box Jump', 'bodyweight', 'reps', ['quads', 'glutes'], ['calves'], 'lower'),

  // ---- Cardio
  other('running', 'Running', 'other', 'distance', ['quads'], ['hamstrings', 'calves', 'glutes'], 'lower'),
  other('cycling', 'Cycling', 'machine', 'distance', ['quads'], ['hamstrings', 'calves'], 'lower'),
  other('rowing-machine', 'Rowing Machine', 'machine', 'distance', ['upper_back', 'quads'], ['lats', 'biceps', 'hamstrings'], 'upper'),
  other('elliptical', 'Elliptical Trainer', 'machine', 'duration', ['quads'], ['glutes', 'hamstrings'], 'lower'),
  other('stair-climber', 'Stair Climber', 'machine', 'duration', ['quads', 'glutes'], ['calves'], 'lower'),
  other('jump-rope', 'Jump Rope', 'other', 'duration', ['calves'], ['quads', 'shoulders'], 'lower'),
]

/** Other names people use for the base exercises (search and imports). */
const ALIASES: Record<string, string[]> = {
  'bench-press': ['bench', 'flat bench', 'bb bench'],
  'db-bench-press': ['db bench', 'dumbbell press'],
  'incline-db-press': ['incline db press', 'incline dumbbell press'],
  'chest-press-machine': ['machine chest press', 'seated chest press'],
  'pec-deck': ['butterfly', 'chest fly machine', 'machine fly'],
  'cable-fly': ['cable crossover', 'crossovers'],
  'overhead-press': ['ohp', 'military press', 'standing press', 'shoulder press'],
  'db-shoulder-press': ['db shoulder press', 'dumbbell overhead press'],
  'machine-shoulder-press': ['shoulder press machine'],
  'lateral-raise': ['side raise', 'side lateral raise', 'lateral raises'],
  'reverse-pec-deck': ['rear delt machine', 'reverse fly machine', 'rear delt fly machine'],
  'face-pull': ['facepull', 'rope face pull'],
  'barbell-row': ['bent over row', 'bb row', 'barbell bent over row'],
  'db-row': ['one arm dumbbell row', 'single arm row', 'db row'],
  'lat-pulldown': ['lat pull down', 'pulldown', 'wide pulldown'],
  'seated-cable-row': ['cable row', 'seated row', 'low row'],
  'machine-row': ['seated row machine', 'row machine'],
  'straight-arm-pulldown': ['straight arm pushdown', 'lat pushdown'],
  'pull-up': ['pullups', 'pull ups'],
  'chin-up': ['chinups', 'chin ups'],
  'assisted-pull-up': ['assisted pullup machine', 'gravitron'],
  'back-extension': ['hyperextension', 'hyperextensions', '45 degree back extension', 'roman chair'],
  'barbell-curl': ['bb curl', 'straight bar curl'],
  'db-curl': ['dumbbell curl', 'biceps curl', 'bicep curl'],
  'cable-curl': ['cable bicep curl', 'straight bar cable curl'],
  'triceps-pushdown': ['tricep pushdown', 'cable pushdown', 'straight bar pushdown'],
  'rope-pushdown': ['rope tricep pushdown', 'rope extension'],
  'overhead-triceps-ext': ['french press', 'overhead extension'],
  'cable-overhead-ext': ['overhead rope extension', 'overhead cable extension'],
  'skull-crusher': ['lying triceps extension', 'french press lying'],
  'squat': ['back squat', 'barbell squat'],
  'leg-press': ['leg press machine', '45 degree leg press'],
  'hack-squat': ['hack squat machine'],
  'leg-extension': ['quad extension', 'leg extensions'],
  'lying-leg-curl': ['hamstring curl', 'prone leg curl', 'leg curl'],
  'seated-leg-curl': ['seated hamstring curl'],
  'romanian-deadlift': ['rdl', 'romanian'],
  'hip-thrust': ['barbell hip thrust'],
  'hip-abduction': ['abductor machine', 'outer thigh machine', 'abductors'],
  'hip-adduction': ['adductor machine', 'inner thigh machine', 'adductors'],
  'standing-calf-raise': ['calf raise machine', 'standing calf'],
  'seated-calf-raise': ['seated calf'],
  'cable-crunch': ['kneeling cable crunch', 'rope crunch'],
  'ab-crunch-machine': ['ab machine', 'abdominal crunch machine'],
  'hanging-leg-raise': ['leg raises', 'hanging leg raises'],
  'farmers-walk': ['farmer carry', 'farmers carry'],
  'kb-swing': ['kettlebell swings', 'russian swing'],
  'rack-pull': ['block pull'],
  'trap-bar-deadlift': ['hex bar deadlift'],
  'running': ['run', 'treadmill run', 'jog'],
  'cycling': ['bike', 'stationary bike', 'spin bike'],
  'rowing-machine': ['rower', 'erg', 'concept 2'],
  'stair-climber': ['stairmaster', 'stair master'],
}

export const EXERCISES: Exercise[] = [...BASE_EXERCISES, ...MORE_EXERCISES].map((e) =>
  ALIASES[e.id] ? { ...e, aliases: [...(e.aliases ?? []), ...ALIASES[e.id]] } : e,
)

export const MUSCLE_LABELS: Record<Muscle, string> = {
  chest: 'Chest',
  shoulders: 'Shoulders',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  traps: 'Traps',
  lats: 'Lats',
  upper_back: 'Upper Back',
  lower_back: 'Lower Back',
  glutes: 'Glutes',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  adductors: 'Adductors',
  calves: 'Calves',
}

export const ALL_MUSCLES = Object.keys(MUSCLE_LABELS) as Muscle[]

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbell',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  kettlebell: 'Kettlebell',
  band: 'Band',
  other: 'Other',
}
