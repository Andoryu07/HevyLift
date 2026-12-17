import type { Equipment, Exercise, LogType, Muscle, Region } from '../types'

/**
 * Extended library: machine, cable, grip and unilateral variants, calisthenics and
 * conditioning. Each entry carries its icon (pose), form demo (anim), gym equipment
 * needs (req) and other names (aka) so everything downstream works without lookups.
 *
 * Strength standards follow the base library: `elite` is the male estimated-1RM to
 * bodyweight ratio (per hand for dumbbells); bodyweight moves use rep standards.
 */

type Levels = [number, number, number, number, number]

interface Opt {
  elite?: number
  reps?: Levels
  bw?: number
  pose?: string
  anim?: string
  load?: 'bb' | 'db' | 'kb' | 'none'
  req?: string[][]
  aka?: string[]
  cues?: { steps: string[]; tips: string[] }
}

const SHARES = [0.25, 0.4, 0.6, 0.8, 1] as const

function X(id: string, name: string, equipment: Equipment, log: LogType, primary: Muscle[], secondary: Muscle[], region: Region, o: Opt = {}): Exercise {
  const ex: Exercise = { id, name, equipment, log, primary, secondary, region }
  if (log === 'weight' && o.elite) ex.standard = { kind: 'ratio', levels: SHARES.map((s) => +(o.elite! * s).toFixed(3)) as Levels }
  if (log === 'bodyweight') {
    ex.bwFactor = o.bw ?? 1
    if (o.reps) ex.standard = { kind: 'reps', levels: o.reps }
  }
  if (o.pose) ex.pose = o.pose
  if (o.anim) ex.anim = o.anim
  if (o.load) ex.animLoad = o.load
  if (o.req) ex.requires = o.req
  if (o.aka) ex.aliases = o.aka
  if (o.cues) ex.cues = o.cues
  return ex
}

// equipment shorthands (ids from the gym catalogue)
const BB = ['barbell']
const DB = ['dumbbells']
const KB = ['kettlebells']
const CABLE = ['cable_machine']
const BENCH = ['flat_bench', 'adjustable_bench']
const ADJ = ['adjustable_bench']
const RACK = ['squat_rack']
const SMITH = ['smith_machine']
const BAR = ['pullup_bar', 'squat_rack', 'assisted_pullup']

export const MORE_EXERCISES: Exercise[] = [
  // ---- chest ---------------------------------------------------------------------------
  X('low-incline-bench', 'Low Incline Bench Press (Barbell)', 'barbell', 'weight', ['chest'], ['shoulders', 'triceps'], 'upper', { elite: 1.85, pose: 'incline', anim: 'incline', req: [BB, ADJ], aka: ['15 degree incline'] }),
  X('smith-incline-press', 'Incline Bench Press (Smith Machine)', 'machine', 'weight', ['chest'], ['shoulders', 'triceps'], 'upper', { elite: 1.75, pose: 'incline', anim: 'incline', load: 'bb', req: [SMITH, ADJ], aka: ['smith incline'] }),
  X('decline-db-press', 'Decline Bench Press (Dumbbell)', 'dumbbell', 'weight', ['chest'], ['triceps'], 'upper', { elite: 0.85, pose: 'bench', anim: 'bench', load: 'db', req: [DB, ['decline_bench', 'adjustable_bench']] }),
  X('floor-press', 'Floor Press (Barbell)', 'barbell', 'weight', ['chest', 'triceps'], ['shoulders'], 'upper', { elite: 1.7, pose: 'bench', anim: 'bench', req: [BB, RACK] }),
  X('db-floor-press', 'Floor Press (Dumbbell)', 'dumbbell', 'weight', ['chest', 'triceps'], ['shoulders'], 'upper', { elite: 0.75, pose: 'bench', anim: 'bench', load: 'db', req: [DB] }),
  X('spoto-press', 'Spoto Press', 'barbell', 'weight', ['chest'], ['triceps', 'shoulders'], 'upper', { elite: 1.85, pose: 'bench', anim: 'bench', req: [BB, BENCH], aka: ['paused bench', 'pause bench press'] }),
  X('close-grip-db-press', 'Hex Press (Dumbbell)', 'dumbbell', 'weight', ['chest', 'triceps'], ['shoulders'], 'upper', { elite: 0.6, pose: 'bench', anim: 'bench', load: 'db', req: [DB, BENCH], aka: ['squeeze press', 'crush press'] }),
  X('svend-press', 'Svend Press (Plate)', 'other', 'weight', ['chest'], ['shoulders'], 'upper', { pose: 'press', anim: 'frontraise', load: 'none', req: [BB], aka: ['plate press'] }),
  X('incline-db-fly', 'Incline Chest Fly (Dumbbell)', 'dumbbell', 'weight', ['chest'], ['shoulders'], 'upper', { elite: 0.42, pose: 'incline', anim: 'dbfly', req: [DB, ADJ], aka: ['incline flyes'] }),
  X('low-to-high-fly', 'Low-to-High Cable Fly', 'cable', 'weight', ['chest'], ['shoulders'], 'upper', { elite: 0.7, pose: 'fly', anim: 'fly', req: [CABLE], aka: ['upper chest fly', 'low cable fly'] }),
  X('high-to-low-fly', 'High-to-Low Cable Fly', 'cable', 'weight', ['chest'], ['shoulders'], 'upper', { elite: 0.8, pose: 'fly', anim: 'fly', req: [CABLE], aka: ['cable crossover', 'lower chest fly'] }),
  X('single-arm-cable-fly', 'Single-Arm Cable Fly', 'cable', 'weight', ['chest'], ['shoulders'], 'upper', { elite: 0.45, pose: 'fly', anim: 'fly', req: [CABLE] }),
  X('cable-chest-press', 'Chest Press (Cable)', 'cable', 'weight', ['chest'], ['triceps', 'shoulders'], 'upper', { elite: 1.4, pose: 'machinepress', anim: 'machinepress', req: [CABLE] }),
  X('iso-chest-press', 'Iso-Lateral Chest Press (Machine)', 'machine', 'weight', ['chest'], ['triceps', 'shoulders'], 'upper', { elite: 2.2, pose: 'machinepress', anim: 'machinepress', req: [['plate_loaded_press', 'chest_press']], aka: ['hammer strength chest press', 'plate loaded chest press'] }),
  X('incline-press-machine', 'Incline Chest Press (Machine)', 'machine', 'weight', ['chest'], ['shoulders', 'triceps'], 'upper', { elite: 1.8, pose: 'machinepress', anim: 'machinepress', req: [['incline_press_machine', 'plate_loaded_press']], aka: ['incline machine press', 'iso-lateral incline press'] }),
  X('decline-press-machine', 'Decline Chest Press (Machine)', 'machine', 'weight', ['chest'], ['triceps'], 'upper', { elite: 2.0, pose: 'machinepress', anim: 'machinepress', req: [['plate_loaded_press', 'chest_press']] }),
  X('seated-dip-machine', 'Seated Dip (Machine)', 'machine', 'weight', ['triceps', 'chest'], ['shoulders'], 'upper', { elite: 2.4, pose: 'dip', anim: 'dip', req: [['dip_machine']], aka: ['dip machine', 'triceps press machine'] }),
  X('ring-dip', 'Ring Dip', 'bodyweight', 'bodyweight', ['chest', 'triceps'], ['shoulders'], 'upper', { reps: [1, 4, 10, 18, 25], pose: 'dip', anim: 'dip', req: [['rings']] }),
  X('incline-push-up', 'Incline Push Up', 'bodyweight', 'bodyweight', ['chest'], ['triceps', 'shoulders'], 'upper', { bw: 0.5, reps: [10, 25, 45, 65, 85], pose: 'pushup', anim: 'pushup' }),
  X('decline-push-up', 'Decline Push Up', 'bodyweight', 'bodyweight', ['chest'], ['shoulders', 'triceps'], 'upper', { bw: 0.72, reps: [3, 12, 25, 40, 55], pose: 'pushup', anim: 'pushup', aka: ['feet elevated push up'] }),
  X('diamond-push-up', 'Diamond Push Up', 'bodyweight', 'bodyweight', ['triceps', 'chest'], ['shoulders'], 'upper', { bw: 0.64, reps: [2, 10, 22, 35, 50], pose: 'pushup', anim: 'pushup', aka: ['close grip push up', 'triangle push up'] }),
  X('archer-push-up', 'Archer Push Up', 'bodyweight', 'bodyweight', ['chest'], ['triceps', 'shoulders'], 'upper', { bw: 0.8, reps: [1, 4, 10, 16, 24], pose: 'pushup', anim: 'pushup' }),
  X('ring-push-up', 'Ring Push Up', 'bodyweight', 'bodyweight', ['chest'], ['triceps', 'shoulders', 'abs'], 'upper', { bw: 0.66, reps: [3, 10, 20, 32, 45], pose: 'pushup', anim: 'pushup', req: [['rings', 'trx']] }),

  // ---- shoulders -----------------------------------------------------------------------
  X('seated-ohp', 'Seated Overhead Press (Barbell)', 'barbell', 'weight', ['shoulders'], ['triceps'], 'upper', { elite: 1.3, pose: 'press', anim: 'ohp', req: [BB, ADJ], aka: ['seated military press'] }),
  X('btn-press', 'Behind the Neck Press', 'barbell', 'weight', ['shoulders'], ['triceps', 'traps'], 'upper', { elite: 1.15, pose: 'press', anim: 'ohp', req: [BB] }),
  X('z-press', 'Z Press (Barbell)', 'barbell', 'weight', ['shoulders'], ['triceps', 'abs'], 'upper', { elite: 1.1, pose: 'press', anim: 'ohp', req: [BB, RACK] }),
  X('smith-ohp', 'Overhead Press (Smith Machine)', 'machine', 'weight', ['shoulders'], ['triceps'], 'upper', { elite: 1.4, pose: 'press', anim: 'ohp', load: 'bb', req: [SMITH], aka: ['smith shoulder press'] }),
  X('seated-db-press', 'Seated Shoulder Press (Dumbbell)', 'dumbbell', 'weight', ['shoulders'], ['triceps'], 'upper', { elite: 0.62, pose: 'press', anim: 'dbpress', req: [DB, ADJ], aka: ['seated db press'] }),
  X('iso-shoulder-press', 'Iso-Lateral Shoulder Press (Machine)', 'machine', 'weight', ['shoulders'], ['triceps'], 'upper', { elite: 1.5, pose: 'press', anim: 'ohp', load: 'none', req: [['plate_loaded_press', 'shoulder_press']], aka: ['hammer strength shoulder press'] }),
  X('landmine-press', 'Landmine Press', 'barbell', 'weight', ['shoulders', 'chest'], ['triceps'], 'upper', { pose: 'press', anim: 'dbpress', load: 'bb', req: [BB, ['landmine']], aka: ['single arm landmine press'] }),
  X('lateral-raise-machine', 'Lateral Raise (Machine)', 'machine', 'weight', ['shoulders'], [], 'upper', { elite: 1.0, pose: 'raise', anim: 'raise', load: 'none', req: [['lateral_raise_machine']], aka: ['side raise machine'] }),
  X('seated-lateral-raise', 'Seated Lateral Raise (Dumbbell)', 'dumbbell', 'weight', ['shoulders'], [], 'upper', { elite: 0.3, pose: 'raise', anim: 'raise', req: [DB, BENCH] }),
  X('lean-away-lateral', 'Lean-Away Lateral Raise', 'dumbbell', 'weight', ['shoulders'], [], 'upper', { elite: 0.3, pose: 'raise', anim: 'raise', req: [DB] }),
  X('cable-y-raise', 'Y-Raise (Cable)', 'cable', 'weight', ['shoulders'], ['upper_back', 'traps'], 'upper', { elite: 0.25, pose: 'raise', anim: 'raise', load: 'none', req: [CABLE], aka: ['cable y raise'] }),
  X('cable-front-raise', 'Front Raise (Cable)', 'cable', 'weight', ['shoulders'], ['chest'], 'upper', { elite: 0.35, pose: 'raise', anim: 'frontraise', load: 'none', req: [CABLE] }),
  X('plate-front-raise', 'Front Raise (Plate)', 'other', 'weight', ['shoulders'], ['chest'], 'upper', { pose: 'raise', anim: 'frontraise', load: 'none', req: [BB], aka: ['plate raise'] }),
  X('bb-front-raise', 'Front Raise (Barbell)', 'barbell', 'weight', ['shoulders'], ['chest'], 'upper', { elite: 0.5, pose: 'raise', anim: 'frontraise', load: 'bb', req: [BB] }),
  X('cable-rear-delt-fly', 'Rear Delt Fly (Cable)', 'cable', 'weight', ['shoulders', 'upper_back'], [], 'upper', { elite: 0.25, pose: 'fly', anim: 'reversefly', load: 'none', req: [CABLE], aka: ['reverse cable fly', 'cable reverse fly'] }),
  X('rear-delt-row', 'Rear Delt Row (Dumbbell)', 'dumbbell', 'weight', ['shoulders', 'upper_back'], ['biceps'], 'upper', { elite: 0.5, pose: 'row', anim: 'row', load: 'db', req: [DB] }),
  X('band-pull-apart', 'Band Pull-Apart', 'band', 'reps', ['shoulders', 'upper_back'], ['traps'], 'upper', { pose: 'raise', anim: 'reversefly', load: 'none', req: [['bands']], cues: { steps: ['Hold a light band in front of your chest with straight arms.', 'Pull it apart until it touches your chest, squeezing your shoulder blades.', 'Return slowly.'], tips: ['Keep your shoulders down, away from your ears.', 'High reps with a light band work best.'] } }),
  X('cable-upright-row', 'Upright Row (Cable)', 'cable', 'weight', ['shoulders', 'traps'], ['biceps'], 'upper', { elite: 1.0, pose: 'shrug', anim: 'uprightrow', load: 'bb', req: [CABLE] }),
  X('db-upright-row', 'Upright Row (Dumbbell)', 'dumbbell', 'weight', ['shoulders', 'traps'], ['biceps'], 'upper', { elite: 0.45, pose: 'shrug', anim: 'uprightrow', load: 'db', req: [DB] }),
  X('hspu', 'Handstand Push Up', 'bodyweight', 'bodyweight', ['shoulders'], ['triceps', 'traps'], 'upper', { reps: [1, 3, 8, 14, 20], pose: 'press', anim: 'ohp', load: 'none', aka: ['hspu', 'wall handstand push up'] }),
  X('pike-push-up', 'Pike Push Up', 'bodyweight', 'bodyweight', ['shoulders'], ['triceps'], 'upper', { bw: 0.75, reps: [3, 10, 20, 30, 40], pose: 'pushup', anim: 'pushup' }),

  // ---- back ---------------------------------------------------------------------------
  X('chest-supported-db-row', 'Chest-Supported Row (Dumbbell)', 'dumbbell', 'weight', ['upper_back', 'lats'], ['biceps', 'shoulders'], 'upper', { elite: 0.75, pose: 'row', anim: 'row', load: 'db', req: [DB, ADJ], aka: ['incline bench row', 'incline db row'] }),
  X('chest-supported-tbar', 'Chest-Supported T-Bar Row', 'machine', 'weight', ['upper_back', 'lats'], ['biceps'], 'upper', { elite: 2.0, pose: 'row', anim: 'row', load: 'bb', req: [['chest_supported_row', 't_bar']], aka: ['t bar row machine', 'chest supported row machine'] }),
  X('seal-row', 'Seal Row (Barbell)', 'barbell', 'weight', ['upper_back', 'lats'], ['biceps'], 'upper', { elite: 1.4, pose: 'row', anim: 'row', req: [BB, ['chest_supported_row', 'flat_bench']] }),
  X('meadows-row', 'Meadows Row', 'barbell', 'weight', ['lats', 'upper_back'], ['biceps', 'forearms'], 'upper', { elite: 1.0, pose: 'row', anim: 'row', req: [BB, ['landmine']] }),
  X('kroc-row', 'Kroc Row (Dumbbell)', 'dumbbell', 'weight', ['lats', 'upper_back'], ['biceps', 'forearms', 'traps'], 'upper', { elite: 0.95, pose: 'row', anim: 'row', load: 'db', req: [DB] }),
  X('yates-row', 'Yates Row (Barbell)', 'barbell', 'weight', ['upper_back', 'lats'], ['biceps', 'traps'], 'upper', { elite: 1.75, pose: 'row', anim: 'row', req: [BB], aka: ['underhand row', 'reverse grip row'] }),
  X('iso-row', 'Iso-Lateral Row (Machine)', 'machine', 'weight', ['upper_back', 'lats'], ['biceps'], 'upper', { elite: 1.9, pose: 'rower', anim: 'cablerow', req: [['iso_row', 'seated_row']], aka: ['hammer strength row', 'plate loaded row'] }),
  X('high-row-machine', 'High Row (Machine)', 'machine', 'weight', ['lats', 'upper_back'], ['biceps'], 'upper', { elite: 1.7, pose: 'pulldown', anim: 'pulldown', req: [['iso_row', 'iso_pulldown']], aka: ['iso lateral high row'] }),
  X('low-row-machine', 'Low Row (Machine)', 'machine', 'weight', ['upper_back', 'lats'], ['biceps'], 'upper', { elite: 1.7, pose: 'rower', anim: 'cablerow', req: [['iso_row', 'seated_row']], aka: ['iso lateral low row'] }),
  X('single-arm-cable-row', 'Single-Arm Cable Row', 'cable', 'weight', ['lats', 'upper_back'], ['biceps'], 'upper', { elite: 0.85, pose: 'rower', anim: 'cablerow', req: [['cable_machine', 'seated_row']], aka: ['one arm cable row'] }),
  X('single-arm-pulldown', 'Single-Arm Lat Pulldown', 'cable', 'weight', ['lats'], ['biceps'], 'upper', { elite: 0.8, pose: 'pulldown', anim: 'pulldown', req: [['cable_machine', 'lat_pulldown']], aka: ['one arm pulldown'] }),
  X('close-grip-pulldown', 'Close-Grip Lat Pulldown', 'cable', 'weight', ['lats'], ['biceps', 'upper_back'], 'upper', { elite: 1.5, pose: 'pulldown', anim: 'pulldown', req: [['lat_pulldown', 'cable_machine']], aka: ['v bar pulldown', 'neutral grip pulldown'] }),
  X('wide-grip-pulldown', 'Wide-Grip Lat Pulldown', 'cable', 'weight', ['lats'], ['upper_back', 'biceps'], 'upper', { elite: 1.45, pose: 'pulldown', anim: 'pulldown', req: [['lat_pulldown', 'cable_machine']] }),
  X('reverse-grip-pulldown', 'Reverse-Grip Lat Pulldown', 'cable', 'weight', ['lats', 'biceps'], ['upper_back'], 'upper', { elite: 1.5, pose: 'pulldown', anim: 'pulldown', req: [['lat_pulldown', 'cable_machine']], aka: ['underhand pulldown', 'supinated pulldown'] }),
  X('iso-pulldown', 'Iso-Lateral Pulldown (Machine)', 'machine', 'weight', ['lats'], ['biceps', 'upper_back'], 'upper', { elite: 1.6, pose: 'pulldown', anim: 'pulldown', req: [['iso_pulldown', 'lat_pulldown']], aka: ['hammer strength pulldown', 'plate loaded pulldown'] }),
  X('cable-pullover', 'Pullover (Cable)', 'cable', 'weight', ['lats'], ['triceps', 'chest'], 'upper', { elite: 0.85, pose: 'pushdown', anim: 'straightarm', req: [CABLE], aka: ['rope pullover', 'lat prayer'] }),
  X('neutral-pull-up', 'Neutral-Grip Pull Up', 'bodyweight', 'bodyweight', ['lats'], ['biceps', 'upper_back'], 'upper', { reps: [1, 5, 12, 20, 28], pose: 'pullup', anim: 'pullup', req: [BAR], aka: ['hammer grip pull up', 'parallel grip pull up'] }),
  X('wide-pull-up', 'Wide-Grip Pull Up', 'bodyweight', 'bodyweight', ['lats'], ['upper_back', 'biceps'], 'upper', { reps: [1, 4, 10, 18, 25], pose: 'pullup', anim: 'pullup', req: [BAR] }),
  X('muscle-up', 'Muscle Up', 'bodyweight', 'bodyweight', ['lats', 'triceps'], ['chest', 'biceps', 'shoulders'], 'upper', { reps: [1, 2, 5, 9, 14], pose: 'pullup', anim: 'pullup', req: [['pullup_bar', 'rings']] }),
  X('ring-row', 'Ring Row', 'bodyweight', 'bodyweight', ['upper_back'], ['lats', 'biceps'], 'upper', { bw: 0.6, reps: [3, 10, 18, 28, 38], pose: 'row', anim: 'invertedrow', req: [['rings', 'trx']], aka: ['trx row', 'suspension row'] }),
  X('deficit-deadlift', 'Deficit Deadlift', 'barbell', 'weight', ['lower_back', 'glutes', 'hamstrings'], ['quads', 'traps', 'forearms'], 'lower', { elite: 3.0, pose: 'deadlift', anim: 'deadlift', req: [BB] }),
  X('snatch-grip-deadlift', 'Snatch-Grip Deadlift', 'barbell', 'weight', ['upper_back', 'lower_back', 'glutes'], ['hamstrings', 'traps', 'forearms'], 'lower', { elite: 2.8, pose: 'deadlift', anim: 'deadlift', req: [BB] }),
  X('pause-deadlift', 'Paused Deadlift', 'barbell', 'weight', ['lower_back', 'glutes', 'hamstrings'], ['quads', 'traps'], 'lower', { elite: 2.9, pose: 'deadlift', anim: 'deadlift', req: [BB] }),
  X('stiff-leg-deadlift', 'Stiff-Leg Deadlift (Barbell)', 'barbell', 'weight', ['hamstrings', 'lower_back'], ['glutes'], 'lower', { elite: 2.5, pose: 'deadlift', anim: 'rdl', req: [BB], aka: ['sldl', 'straight leg deadlift'] }),
  X('db-stiff-leg', 'Stiff-Leg Deadlift (Dumbbell)', 'dumbbell', 'weight', ['hamstrings', 'lower_back'], ['glutes'], 'lower', { elite: 0.9, pose: 'deadlift', anim: 'rdl', load: 'db', req: [DB] }),
  X('single-leg-rdl', 'Single-Leg Romanian Deadlift', 'dumbbell', 'weight', ['hamstrings', 'glutes'], ['lower_back'], 'lower', { elite: 0.55, pose: 'deadlift', anim: 'rdl', load: 'db', req: [['dumbbells', 'kettlebells']], aka: ['single leg rdl', 'sl rdl'] }),
  X('smith-rdl', 'Romanian Deadlift (Smith Machine)', 'machine', 'weight', ['hamstrings', 'glutes'], ['lower_back'], 'lower', { elite: 2.4, pose: 'deadlift', anim: 'rdl', load: 'bb', req: [SMITH] }),
  X('kb-deadlift', 'Kettlebell Deadlift', 'kettlebell', 'weight', ['glutes', 'hamstrings'], ['lower_back', 'quads'], 'lower', { elite: 1.6, pose: 'kettlebell', anim: 'deadlift', load: 'kb', req: [KB] }),
  X('reverse-hyper', 'Reverse Hyperextension', 'machine', 'weight', ['glutes', 'lower_back'], ['hamstrings'], 'lower', { pose: 'hyper', anim: 'kickback', load: 'none', req: [['reverse_hyper', 'ghd', 'flat_bench']], aka: ['reverse hyper'] }),
  X('back-extension-machine', 'Back Extension (Machine)', 'machine', 'weight', ['lower_back'], ['glutes', 'hamstrings'], 'core', { elite: 1.8, pose: 'hyper', anim: 'hyper', req: [['back_ext_machine']], aka: ['lower back machine'] }),
  X('smith-shrug', 'Shrug (Smith Machine)', 'machine', 'weight', ['traps'], ['forearms'], 'upper', { elite: 2.5, pose: 'shrug', anim: 'shrug', load: 'bb', req: [SMITH] }),
  X('cable-shrug', 'Shrug (Cable)', 'cable', 'weight', ['traps'], ['forearms'], 'upper', { elite: 1.8, pose: 'shrug', anim: 'shrug', load: 'none', req: [CABLE] }),
  X('trap-bar-shrug', 'Shrug (Trap Bar)', 'barbell', 'weight', ['traps'], ['forearms'], 'upper', { elite: 2.8, pose: 'shrug', anim: 'shrug', load: 'none', req: [['trap_bar']] }),
  X('superman', 'Superman', 'bodyweight', 'reps', ['lower_back'], ['glutes', 'upper_back'], 'core', { pose: 'hyper', anim: 'hyper', cues: { steps: ['Lie face down with arms stretched overhead.', 'Lift your arms, chest and legs off the floor together.', 'Hold for a second, then lower.'], tips: ['Keep your neck neutral, looking at the floor.', 'Squeeze your glutes as you lift.'] } }),

  // ---- arms ----------------------------------------------------------------------------
  X('spider-curl', 'Spider Curl (Dumbbell)', 'dumbbell', 'weight', ['biceps'], [], 'upper', { elite: 0.4, pose: 'curl', anim: 'curl', req: [DB, ADJ] }),
  X('bayesian-curl', 'Bayesian Curl (Cable)', 'cable', 'weight', ['biceps'], [], 'upper', { elite: 0.45, pose: 'curl', anim: 'curl', load: 'none', req: [CABLE], aka: ['behind the body cable curl'] }),
  X('drag-curl', 'Drag Curl (Barbell)', 'barbell', 'weight', ['biceps'], ['forearms'], 'upper', { elite: 0.8, pose: 'curl', anim: 'bbcurl', req: [BB] }),
  X('zottman-curl', 'Zottman Curl (Dumbbell)', 'dumbbell', 'weight', ['biceps', 'forearms'], [], 'upper', { elite: 0.42, pose: 'curl', anim: 'curl', req: [DB] }),
  X('cross-body-hammer', 'Cross-Body Hammer Curl', 'dumbbell', 'weight', ['biceps', 'forearms'], [], 'upper', { elite: 0.5, pose: 'curl', anim: 'curl', req: [DB] }),
  X('db-preacher-curl', 'Preacher Curl (Dumbbell)', 'dumbbell', 'weight', ['biceps'], [], 'upper', { elite: 0.4, pose: 'curl', anim: 'curl', req: [DB, ['preacher_bench', 'adjustable_bench']] }),
  X('machine-curl', 'Bicep Curl (Machine)', 'machine', 'weight', ['biceps'], [], 'upper', { elite: 1.0, pose: 'curl', anim: 'curl', load: 'none', req: [['curl_machine']], aka: ['machine preacher curl', 'preacher curl machine'] }),
  X('rope-hammer-curl', 'Hammer Curl (Cable Rope)', 'cable', 'weight', ['biceps', 'forearms'], [], 'upper', { elite: 1.0, pose: 'curl', anim: 'curl', load: 'none', req: [CABLE], aka: ['rope curl'] }),
  X('high-cable-curl', 'High Cable Curl', 'cable', 'weight', ['biceps'], [], 'upper', { elite: 0.5, pose: 'curl', anim: 'curl', load: 'none', req: [CABLE], aka: ['overhead cable curl'] }),
  X('db-reverse-curl', 'Reverse Curl (Dumbbell)', 'dumbbell', 'weight', ['forearms', 'biceps'], [], 'upper', { elite: 0.35, pose: 'curl', anim: 'curl', req: [DB] }),
  X('db-wrist-curl', 'Wrist Curl (Dumbbell)', 'dumbbell', 'weight', ['forearms'], [], 'upper', { elite: 0.35, pose: 'curl', anim: 'curl', req: [DB] }),
  X('reverse-wrist-curl', 'Reverse Wrist Curl (Barbell)', 'barbell', 'weight', ['forearms'], [], 'upper', { elite: 0.5, pose: 'curl', anim: 'bbcurl', req: [BB] }),
  X('dead-hang', 'Dead Hang', 'bodyweight', 'duration', ['forearms'], ['lats', 'shoulders'], 'upper', { pose: 'pullup', anim: 'pullup', req: [BAR], cues: { steps: ['Grab the bar with a shoulder-width grip.', 'Hang with straight arms and relaxed legs.', 'Hold as long as you can keep your grip.'], tips: ['Great for grip strength and shoulder health.', 'Breathe slowly; avoid swinging.'] } }),
  X('jm-press', 'JM Press (Barbell)', 'barbell', 'weight', ['triceps'], ['chest'], 'upper', { elite: 1.3, pose: 'bench', anim: 'skullcrusher', req: [BB, BENCH] }),
  X('tate-press', 'Tate Press (Dumbbell)', 'dumbbell', 'weight', ['triceps'], [], 'upper', { elite: 0.35, pose: 'bench', anim: 'skullcrusher', load: 'db', req: [DB, BENCH] }),
  X('db-skull-crusher', 'Skull Crusher (Dumbbell)', 'dumbbell', 'weight', ['triceps'], [], 'upper', { elite: 0.35, pose: 'bench', anim: 'skullcrusher', load: 'db', req: [DB, BENCH], aka: ['db lying triceps extension'] }),
  X('single-arm-oh-ext', 'Single-Arm Overhead Extension (Dumbbell)', 'dumbbell', 'weight', ['triceps'], [], 'upper', { elite: 0.3, pose: 'press', anim: 'ohtext', req: [DB] }),
  X('db-kickback', 'Triceps Kickback (Dumbbell)', 'dumbbell', 'weight', ['triceps'], [], 'upper', { elite: 0.3, pose: 'row', anim: 'row', load: 'db', req: [DB] }),
  X('cable-triceps-kickback', 'Triceps Kickback (Cable)', 'cable', 'weight', ['triceps'], [], 'upper', { elite: 0.35, pose: 'pushdown', anim: 'pushdown', req: [CABLE] }),
  X('single-arm-pushdown', 'Single-Arm Triceps Pushdown', 'cable', 'weight', ['triceps'], [], 'upper', { elite: 0.55, pose: 'pushdown', anim: 'pushdown', req: [CABLE] }),
  X('reverse-pushdown', 'Reverse-Grip Triceps Pushdown', 'cable', 'weight', ['triceps'], ['forearms'], 'upper', { elite: 0.9, pose: 'pushdown', anim: 'pushdown', req: [CABLE], aka: ['underhand pushdown'] }),
  X('vbar-pushdown', 'Triceps Pushdown (V-Bar)', 'cable', 'weight', ['triceps'], [], 'upper', { elite: 1.1, pose: 'pushdown', anim: 'pushdown', req: [CABLE], aka: ['v bar pushdown'] }),
  X('triceps-ext-machine', 'Triceps Extension (Machine)', 'machine', 'weight', ['triceps'], [], 'upper', { elite: 1.3, pose: 'pushdown', anim: 'pushdown', req: [['triceps_machine']], aka: ['triceps machine'] }),
  X('smith-cg-bench', 'Close-Grip Bench Press (Smith Machine)', 'machine', 'weight', ['triceps', 'chest'], ['shoulders'], 'upper', { elite: 1.7, pose: 'bench', anim: 'bench', load: 'bb', req: [SMITH, BENCH] }),

  // ---- legs ----------------------------------------------------------------------------
  X('high-bar-squat', 'High-Bar Squat', 'barbell', 'weight', ['quads', 'glutes'], ['adductors', 'lower_back'], 'lower', { elite: 2.6, pose: 'squat', anim: 'squat', req: [BB, RACK], aka: ['olympic squat'] }),
  X('low-bar-squat', 'Low-Bar Squat', 'barbell', 'weight', ['glutes', 'quads'], ['hamstrings', 'lower_back', 'adductors'], 'lower', { elite: 2.85, pose: 'squat', anim: 'squat', req: [BB, RACK] }),
  X('pause-squat', 'Paused Squat (Barbell)', 'barbell', 'weight', ['quads', 'glutes'], ['adductors', 'lower_back'], 'lower', { elite: 2.4, pose: 'squat', anim: 'squat', req: [BB, RACK], aka: ['pause squat'] }),
  X('box-squat', 'Box Squat', 'barbell', 'weight', ['glutes', 'quads'], ['hamstrings', 'lower_back'], 'lower', { elite: 2.6, pose: 'squat', anim: 'squat', req: [BB, RACK, ['plyo_box', 'flat_bench']] }),
  X('ssb-squat', 'Safety Bar Squat', 'barbell', 'weight', ['quads', 'glutes'], ['upper_back', 'lower_back'], 'lower', { elite: 2.5, pose: 'squat', anim: 'squat', req: [['safety_squat_bar'], RACK], aka: ['ssb squat'] }),
  X('zercher-squat', 'Zercher Squat', 'barbell', 'weight', ['quads', 'glutes'], ['upper_back', 'abs', 'biceps'], 'lower', { elite: 2.0, pose: 'squat', anim: 'frontsquat', req: [BB, RACK] }),
  X('overhead-squat', 'Overhead Squat', 'barbell', 'weight', ['quads', 'shoulders'], ['glutes', 'abs', 'upper_back'], 'lower', { elite: 1.6, pose: 'olympic', anim: 'snatch', req: [BB] }),
  X('belt-squat', 'Belt Squat (Machine)', 'machine', 'weight', ['quads', 'glutes'], ['adductors'], 'lower', { elite: 2.8, pose: 'squat', anim: 'bwsquat', req: [['belt_squat']] }),
  X('pendulum-squat', 'Pendulum Squat (Machine)', 'machine', 'weight', ['quads'], ['glutes'], 'lower', { elite: 3.0, pose: 'squat', anim: 'squat', load: 'none', req: [['pendulum_squat']] }),
  X('barbell-hack-squat', 'Hack Squat (Barbell)', 'barbell', 'weight', ['quads'], ['glutes', 'forearms'], 'lower', { elite: 1.9, pose: 'squat', anim: 'deadlift', req: [BB] }),
  X('sissy-squat', 'Sissy Squat', 'bodyweight', 'bodyweight', ['quads'], [], 'lower', { bw: 0.7, reps: [3, 10, 18, 28, 40], pose: 'squat', anim: 'bwsquat', aka: ['sissy squat machine'] }),
  X('cossack-squat', 'Cossack Squat', 'bodyweight', 'bodyweight', ['quads', 'adductors'], ['glutes'], 'lower', { bw: 0.8, reps: [3, 8, 15, 22, 30], pose: 'lunge', anim: 'lunge' }),
  X('jump-squat', 'Jump Squat', 'bodyweight', 'reps', ['quads', 'glutes'], ['calves'], 'lower', { pose: 'jump', anim: 'bwsquat' }),
  X('wall-sit', 'Wall Sit', 'bodyweight', 'duration', ['quads'], ['glutes'], 'lower', { pose: 'legext', anim: 'legext', cues: { steps: ['Lean your back flat against a wall.', 'Slide down until your thighs are parallel to the floor, knees over ankles.', 'Hold the position.'], tips: ['Keep your whole back and head on the wall.', 'Push through your heels.'] } }),
  X('sumo-db-squat', 'Sumo Squat (Dumbbell)', 'dumbbell', 'weight', ['quads', 'adductors', 'glutes'], [], 'lower', { elite: 1.0, pose: 'squat', anim: 'goblet', req: [['dumbbells', 'kettlebells']], aka: ['plie squat'] }),
  X('landmine-squat', 'Landmine Squat', 'barbell', 'weight', ['quads', 'glutes'], ['abs'], 'lower', { pose: 'squat', anim: 'goblet', load: 'none', req: [BB, ['landmine']] }),
  X('single-leg-press', 'Single-Leg Leg Press', 'machine', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 2.6, pose: 'legpress', anim: 'legpress', req: [['leg_press']] }),
  X('seated-leg-press', 'Seated Leg Press (Machine)', 'machine', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 4.5, pose: 'legpress', anim: 'legpress', req: [['leg_press']], aka: ['horizontal leg press'] }),
  X('walking-lunge', 'Walking Lunge (Dumbbell)', 'dumbbell', 'weight', ['quads', 'glutes'], ['hamstrings', 'adductors'], 'lower', { elite: 0.65, pose: 'lunge', anim: 'lunge', req: [DB] }),
  X('reverse-lunge', 'Reverse Lunge (Dumbbell)', 'dumbbell', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 0.65, pose: 'lunge', anim: 'lunge', req: [DB] }),
  X('bb-reverse-lunge', 'Reverse Lunge (Barbell)', 'barbell', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 1.9, pose: 'lunge', anim: 'lunge', load: 'none', req: [BB, RACK] }),
  X('smith-lunge', 'Lunge (Smith Machine)', 'machine', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 1.8, pose: 'lunge', anim: 'lunge', load: 'none', req: [SMITH] }),
  X('db-split-squat', 'Split Squat (Dumbbell)', 'dumbbell', 'weight', ['quads', 'glutes'], ['adductors'], 'lower', { elite: 0.65, pose: 'lunge', anim: 'lunge', req: [DB] }),
  X('bb-bulgarian', 'Bulgarian Split Squat (Barbell)', 'barbell', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 1.6, pose: 'lunge', anim: 'splitsquat', load: 'none', req: [BB, RACK, BENCH] }),
  X('smith-bulgarian', 'Bulgarian Split Squat (Smith Machine)', 'machine', 'weight', ['quads', 'glutes'], ['hamstrings'], 'lower', { elite: 1.6, pose: 'lunge', anim: 'splitsquat', load: 'none', req: [SMITH, BENCH] }),
  X('lateral-lunge', 'Lateral Lunge (Dumbbell)', 'dumbbell', 'weight', ['adductors', 'quads', 'glutes'], [], 'lower', { elite: 0.5, pose: 'lunge', anim: 'lunge', req: [DB], aka: ['side lunge'] }),
  X('single-leg-extension', 'Single-Leg Extension (Machine)', 'machine', 'weight', ['quads'], [], 'lower', { elite: 1.0, pose: 'legext', anim: 'legext', req: [['leg_extension']] }),
  X('glute-ham-raise', 'Glute Ham Raise', 'bodyweight', 'bodyweight', ['hamstrings'], ['glutes', 'calves'], 'lower', { bw: 0.6, reps: [1, 4, 8, 14, 20], pose: 'legcurl', anim: 'nordic', req: [['ghd']], aka: ['ghr', 'ghd raise'] }),
  X('standing-leg-curl', 'Standing Leg Curl (Machine)', 'machine', 'weight', ['hamstrings'], [], 'lower', { elite: 0.8, pose: 'legcurl', anim: 'kickback', req: [['leg_curl']] }),
  X('pull-through', 'Cable Pull-Through', 'cable', 'weight', ['glutes', 'hamstrings'], ['lower_back'], 'lower', { elite: 1.4, pose: 'deadlift', anim: 'rdl', load: 'none', req: [CABLE], aka: ['pull through'] }),
  X('hip-thrust-machine', 'Hip Thrust (Machine)', 'machine', 'weight', ['glutes'], ['hamstrings'], 'lower', { elite: 3.6, pose: 'hipthrust', anim: 'hipthrust', load: 'none', req: [['glute_drive']], aka: ['glute drive', 'hip thrust machine'] }),
  X('smith-hip-thrust', 'Hip Thrust (Smith Machine)', 'machine', 'weight', ['glutes'], ['hamstrings'], 'lower', { elite: 3.3, pose: 'hipthrust', anim: 'hipthrust', load: 'bb', req: [SMITH, BENCH] }),
  X('db-hip-thrust', 'Hip Thrust (Dumbbell)', 'dumbbell', 'weight', ['glutes'], ['hamstrings'], 'lower', { elite: 1.6, pose: 'hipthrust', anim: 'hipthrust', load: 'none', req: [DB, BENCH] }),
  X('single-leg-hip-thrust', 'Single-Leg Hip Thrust', 'bodyweight', 'bodyweight', ['glutes'], ['hamstrings'], 'lower', { bw: 0.6, reps: [5, 12, 20, 30, 40], pose: 'hipthrust', anim: 'hipthrust', load: 'none', req: [BENCH] }),
  X('kickback-machine', 'Glute Kickback (Machine)', 'machine', 'weight', ['glutes'], ['hamstrings'], 'lower', { elite: 1.2, pose: 'facepull', anim: 'kickback', req: [['kickback_machine', 'cable_machine']] }),
  X('cable-abduction', 'Hip Abduction (Cable)', 'cable', 'weight', ['glutes'], [], 'lower', { elite: 0.4, pose: 'legspread', anim: 'abduction', req: [CABLE] }),
  X('cable-adduction', 'Hip Adduction (Cable)', 'cable', 'weight', ['adductors'], [], 'lower', { elite: 0.45, pose: 'legspread', anim: 'abduction', req: [CABLE] }),
  X('copenhagen-plank', 'Copenhagen Plank', 'bodyweight', 'duration', ['adductors'], ['obliques'], 'core', { pose: 'plank', anim: 'plank', req: [BENCH], cues: { steps: ['Lie on your side with your top foot or knee on a bench.', 'Lift your hips so your body forms a straight line, bottom leg hanging.', 'Hold, then switch sides.'], tips: ['Start with the knee on the bench, progress to the foot.', 'Keep hips stacked and level.'] } }),
  X('donkey-calf-raise', 'Donkey Calf Raise', 'machine', 'weight', ['calves'], [], 'lower', { elite: 3.0, pose: 'calf', anim: 'calf', req: [['calf_raise', 'smith_machine']] }),
  X('single-leg-calf-raise', 'Single-Leg Calf Raise (Dumbbell)', 'dumbbell', 'weight', ['calves'], [], 'lower', { elite: 0.7, pose: 'calf', anim: 'calf', req: [DB] }),
  X('smith-calf-raise', 'Calf Raise (Smith Machine)', 'machine', 'weight', ['calves'], [], 'lower', { elite: 2.8, pose: 'calf', anim: 'calf', req: [SMITH] }),
  X('tib-raise', 'Tibialis Raise', 'bodyweight', 'reps', ['calves'], [], 'lower', { pose: 'calf', anim: 'calf', aka: ['tib raise', 'toe raise'], cues: { steps: ['Lean your back against a wall, heels about a foot in front.', 'Lift your toes as high as you can, keeping heels down.', 'Lower slowly.'], tips: ['Works the muscles on the front of the shin.', 'Great for knee and ankle resilience.'] } }),

  // ---- core ----------------------------------------------------------------------------
  X('pallof-press', 'Pallof Press', 'cable', 'reps', ['obliques', 'abs'], [], 'core', { pose: 'twist', anim: 'twist', req: [['cable_machine', 'bands']], cues: { steps: ['Stand side-on to a cable at chest height, handle held at your chest.', 'Press the handle straight out in front and resist the pull.', 'Hold briefly, bring it back, then switch sides.'], tips: ['Do not let your torso rotate.', 'Brace like you are about to be pushed.'] } }),
  X('decline-crunch', 'Decline Crunch', 'bodyweight', 'bodyweight', ['abs'], ['obliques'], 'core', { bw: 0.4, reps: [8, 20, 35, 55, 75], pose: 'crunch', anim: 'crunch', req: [['decline_bench', 'adjustable_bench']], aka: ['decline sit up'] }),
  X('captains-chair-raise', "Captain's Chair Knee Raise", 'bodyweight', 'bodyweight', ['abs'], ['obliques'], 'core', { bw: 0.3, reps: [5, 12, 20, 30, 40], pose: 'hangraise', anim: 'kneeraise', req: [['captains_chair', 'dip_station']], aka: ['vertical knee raise', 'roman chair leg raise'] }),
  X('toes-to-bar', 'Toes to Bar', 'bodyweight', 'bodyweight', ['abs'], ['lats', 'forearms'], 'core', { bw: 0.4, reps: [1, 5, 12, 20, 28], pose: 'hangraise', anim: 'hangraise', req: [BAR], aka: ['t2b'] }),
  X('lying-leg-raise', 'Lying Leg Raise', 'bodyweight', 'reps', ['abs'], [], 'core', { pose: 'crunch', anim: 'crunch' }),
  X('reverse-crunch', 'Reverse Crunch', 'bodyweight', 'reps', ['abs'], [], 'core', { pose: 'crunch', anim: 'crunch' }),
  X('bicycle-crunch', 'Bicycle Crunch', 'bodyweight', 'reps', ['abs', 'obliques'], [], 'core', { pose: 'crunch', anim: 'crunch' }),
  X('v-up', 'V-Up', 'bodyweight', 'reps', ['abs'], [], 'core', { pose: 'crunch', anim: 'situp' }),
  X('hollow-hold', 'Hollow Body Hold', 'bodyweight', 'duration', ['abs'], [], 'core', { pose: 'crunch', anim: 'crunch', cues: { steps: ['Lie on your back, arms overhead and legs straight.', 'Press your lower back into the floor and lift shoulders and legs a few centimetres.', 'Hold the banana shape.'], tips: ['Lower back must stay glued to the floor.', 'Bend the knees to make it easier.'] } }),
  X('l-sit', 'L-Sit', 'bodyweight', 'duration', ['abs'], ['triceps', 'quads'], 'core', { pose: 'hangraise', anim: 'hangraise', req: [['dip_station', 'captains_chair']], cues: { steps: ['Support yourself on parallel bars or the floor with straight arms.', 'Lift your legs straight out in front, level with your hips.', 'Hold the position.'], tips: ['Push your shoulders down away from your ears.', 'Tuck the knees to make it easier.'] } }),
  X('dragon-flag', 'Dragon Flag', 'bodyweight', 'reps', ['abs'], ['lats', 'obliques'], 'core', { pose: 'crunch', anim: 'hangraise', req: [BENCH] }),
  X('barbell-rollout', 'Barbell Rollout', 'barbell', 'reps', ['abs'], ['lats', 'shoulders'], 'core', { pose: 'abwheel', anim: 'abwheel', req: [BB] }),
  X('db-side-bend', 'Side Bend (Dumbbell)', 'dumbbell', 'weight', ['obliques'], [], 'core', { elite: 0.6, pose: 'twist', anim: 'twist', load: 'db', req: [DB] }),
  X('landmine-rotation', 'Landmine Rotation', 'barbell', 'weight', ['obliques'], ['shoulders', 'abs'], 'core', { pose: 'twist', anim: 'twist', req: [BB, ['landmine']], aka: ['landmine twist'] }),
  X('torso-rotation', 'Torso Rotation (Machine)', 'machine', 'weight', ['obliques'], ['abs'], 'core', { pose: 'twist', anim: 'twist', req: [['rotary_torso']], aka: ['rotary torso'] }),
  X('ball-slam', 'Medicine Ball Slam', 'other', 'reps', ['abs', 'lats'], ['shoulders'], 'core', { pose: 'jump', anim: 'kbswing', load: 'none', req: [['medicine_ball']], aka: ['slam ball'], cues: { steps: ['Hold the ball overhead on your toes.', 'Slam it into the floor as hard as you can, hinging at the hips.', 'Catch or pick it up and repeat.'], tips: ['Use the whole body, not just the arms.', 'Exhale sharply on each slam.'] } }),
  X('suitcase-carry', 'Suitcase Carry', 'dumbbell', 'weight', ['obliques', 'forearms'], ['traps', 'abs'], 'core', { pose: 'carry', anim: 'carry', req: [['dumbbells', 'kettlebells']] }),
  X('bird-dog', 'Bird Dog', 'bodyweight', 'reps', ['lower_back', 'abs'], ['glutes'], 'core', { pose: 'plank', anim: 'mountainclimber', cues: { steps: ['Start on hands and knees.', 'Extend one arm forward and the opposite leg back until both are level with your torso.', 'Pause, return, and switch sides.'], tips: ['Keep your hips level; do not rotate.', 'Move slowly and with control.'] } }),

  // ---- olympic, strongman & conditioning ---------------------------------------------
  X('hang-clean', 'Hang Clean', 'barbell', 'weight', ['quads', 'glutes', 'traps'], ['hamstrings', 'shoulders'], 'lower', { elite: 1.6, pose: 'olympic', anim: 'clean', req: [BB], aka: ['hang power clean'] }),
  X('power-snatch', 'Power Snatch', 'barbell', 'weight', ['quads', 'shoulders', 'glutes'], ['traps', 'hamstrings'], 'lower', { elite: 1.3, pose: 'olympic', anim: 'snatch', req: [BB] }),
  X('push-jerk', 'Push Jerk', 'barbell', 'weight', ['shoulders', 'quads'], ['triceps', 'glutes'], 'upper', { elite: 1.7, pose: 'press', anim: 'thruster', req: [BB, RACK] }),
  X('kb-clean-press', 'Kettlebell Clean and Press', 'kettlebell', 'weight', ['shoulders', 'glutes'], ['triceps', 'hamstrings'], 'upper', { elite: 0.45, pose: 'kettlebell', anim: 'dbpress', load: 'kb', req: [KB] }),
  X('kb-snatch', 'Kettlebell Snatch', 'kettlebell', 'weight', ['glutes', 'shoulders'], ['hamstrings', 'lower_back'], 'lower', { pose: 'kettlebell', anim: 'kbswing', req: [KB] }),
  X('turkish-get-up', 'Turkish Get-Up', 'kettlebell', 'weight', ['shoulders', 'abs'], ['glutes', 'obliques'], 'core', { pose: 'kettlebell', anim: 'situp', load: 'kb', req: [['kettlebells', 'dumbbells']], aka: ['tgu'], cues: { steps: ['Lie on your back holding a kettlebell straight up in one hand, same-side knee bent.', 'Roll to your elbow, then your hand, lift your hips and sweep the straight leg under you to a kneel.', 'Stand up, then reverse every step back to the floor.'], tips: ['Keep your eyes on the weight and the arm locked.', 'Learn it with a shoe balanced on your fist first.'] } }),
  X('sled-push', 'Sled Push', 'other', 'distance', ['quads', 'glutes'], ['calves', 'shoulders'], 'lower', { pose: 'run', anim: 'run', req: [['sled']], aka: ['prowler push'], cues: { steps: ['Hold the sled handles with arms straight, body leaning at about 45°.', 'Drive with short, powerful steps through the balls of your feet.', 'Keep pushing steadily to the end of the lane.'], tips: ['Keep your back flat and hips low.', 'Load heavier for strength, lighter for conditioning.'] } }),
  X('sled-pull', 'Sled Pull', 'other', 'distance', ['hamstrings', 'glutes'], ['upper_back', 'quads'], 'lower', { pose: 'run', anim: 'run', req: [['sled']], aka: ['sled drag'] }),
  X('battle-ropes', 'Battle Ropes', 'other', 'duration', ['shoulders'], ['abs', 'forearms'], 'upper', { pose: 'rope', anim: 'rope', req: [['battle_ropes']], cues: { steps: ['Hold one rope end in each hand, knees slightly bent.', 'Make fast alternating or double waves by moving your arms up and down.', 'Keep a steady rhythm for the interval.'], tips: ['Stay low with a braced core.', 'Power comes from the shoulders and hips.'] } }),
  X('air-bike', 'Air Bike', 'machine', 'duration', ['quads'], ['shoulders', 'glutes'], 'lower', { pose: 'bike', anim: 'bike', req: [['air_bike']], aka: ['assault bike', 'echo bike', 'fan bike'] }),
  X('ski-erg', 'Ski Erg', 'machine', 'distance', ['lats', 'triceps'], ['abs', 'shoulders'], 'upper', { pose: 'pushdown', anim: 'straightarm', req: [['ski_erg']], aka: ['skierg'] }),
  X('wall-ball', 'Wall Ball', 'other', 'reps', ['quads', 'shoulders'], ['glutes'], 'lower', { pose: 'olympic', anim: 'thruster', load: 'none', req: [['medicine_ball']], aka: ['wall balls'] }),
  X('jumping-jacks', 'Jumping Jacks', 'bodyweight', 'reps', ['calves'], ['shoulders'], 'lower', { pose: 'jump', anim: 'rope' }),
  X('bear-crawl', 'Bear Crawl', 'bodyweight', 'duration', ['shoulders', 'abs'], ['quads'], 'core', { pose: 'plank', anim: 'mountainclimber' }),
  X('walking', 'Walking', 'other', 'distance', ['calves'], ['quads', 'glutes'], 'lower', { pose: 'run', anim: 'carry', load: 'none', aka: ['walk'] }),
  X('incline-walk', 'Incline Treadmill Walk', 'machine', 'duration', ['glutes', 'calves'], ['hamstrings'], 'lower', { pose: 'stairs', anim: 'stairs', req: [['treadmill']], aka: ['12 3 30', 'incline walk'] }),
  X('hiking', 'Hiking', 'other', 'distance', ['quads', 'glutes'], ['calves'], 'lower', { pose: 'stairs', anim: 'stairs' }),
  X('swimming', 'Swimming', 'other', 'distance', ['lats', 'shoulders'], ['triceps', 'quads'], 'upper', { pose: 'run', anim: 'run', aka: ['swim'], cues: { steps: ['Warm up with a few easy lengths.', 'Swim at a steady pace, breathing rhythmically.', 'Cool down with easy lengths.'], tips: ['Log the total distance and time.', 'Mix strokes to work different muscles.'] } }),
]
