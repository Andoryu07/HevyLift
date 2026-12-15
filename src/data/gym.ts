import type { Shape } from '../components/Pictogram'
import type { Equipment, Exercise } from '../types'

export type GymCategory = 'free' | 'racks' | 'cable' | 'machines' | 'cardio' | 'accessories'

export const GYM_CATEGORIES: { id: GymCategory; label: string; color: string; deep: string }[] = [
  { id: 'free', label: 'Free weights', color: '#f0507a', deep: '#7a1d3a' },
  { id: 'racks', label: 'Benches & racks', color: '#4d8fff', deep: '#1c3d82' },
  { id: 'cable', label: 'Cables', color: '#15a8b0', deep: '#0a4f54' },
  { id: 'machines', label: 'Machines', color: '#a56cff', deep: '#47228a' },
  { id: 'cardio', label: 'Cardio', color: '#1fae74', deep: '#0d5238' },
  { id: 'accessories', label: 'Accessories', color: '#d98014', deep: '#6b3d06' },
]

export interface GymItem {
  id: string
  name: string
  category: GymCategory
  icon: Shape[]
}

const CHAIR: Shape[] = [['e', '13,6 13,32'], ['p', 13, 30, 15, 4], ['e', '20,34 20,44'], ['e', '12,44 28,44']]

export const GYM_ITEMS: GymItem[] = [
  // free weights
  { id: 'barbell', name: 'Barbell & plates', category: 'free', icon: [['l', '4,24 44,24'], ['p', 7, 14, 4, 20], ['p', 37, 14, 4, 20], ['p', 12, 17, 3, 14], ['p', 33, 17, 3, 14]] },
  { id: 'ez_bar', name: 'EZ curl bar', category: 'free', icon: [['l', '4,24 14,24 18,19 22,29 26,19 30,29 34,24 44,24'], ['p', 6, 15, 3, 18], ['p', 39, 15, 3, 18]] },
  { id: 'trap_bar', name: 'Trap / hex bar', category: 'free', icon: [['E', 'M16,15 L32,15 L39,24 L32,33 L16,33 L9,24 Z'], ['e', '2,24 9,24'], ['e', '39,24 46,24'], ['l', '20,20 20,28'], ['l', '28,20 28,28']] },
  { id: 'dumbbells', name: 'Dumbbells', category: 'free', icon: [['l', '10,16 30,16'], ['p', 5, 9, 5, 14], ['p', 30, 9, 5, 14], ['l', '18,32 38,32'], ['p', 13, 25, 5, 14], ['p', 38, 25, 5, 14]] },
  { id: 'kettlebells', name: 'Kettlebells', category: 'free', icon: [['C', 24, 31, 11], ['E', 'M16,23 Q15,8 24,8 Q33,8 32,23']] },
  // benches & racks
  { id: 'flat_bench', name: 'Flat bench', category: 'racks', icon: [['p', 5, 18, 38, 6], ['e', '11,24 11,40'], ['e', '37,24 37,40'], ['e', '6,40 16,40'], ['e', '32,40 42,40']] },
  { id: 'adjustable_bench', name: 'Adjustable bench', category: 'racks', icon: [['p', 5, 27, 20, 5], ['l', '26,28 39,10'], ['e', '9,32 9,42'], ['e', '30,32 30,42'], ['e', '5,42 40,42']] },
  { id: 'squat_rack', name: 'Squat rack / cage', category: 'racks', icon: [['e', '12,4 12,44'], ['e', '36,4 36,44'], ['e', '12,4 36,4'], ['e', '6,44 18,44'], ['e', '30,44 42,44'], ['l', '2,18 46,18'], ['p', 3, 11, 3, 14], ['p', 42, 11, 3, 14]] },
  { id: 'smith_machine', name: 'Smith machine', category: 'racks', icon: [['e', '8,4 8,44'], ['e', '40,4 40,44'], ['e', '8,4 40,4'], ['l', '4,26 44,26'], ['p', 11, 19, 3, 14], ['p', 34, 19, 3, 14], ['e', '4,44 44,44']] },
  { id: 'pullup_bar', name: 'Pull-up bar', category: 'racks', icon: [['l', '5,12 43,12'], ['e', '9,4 9,12'], ['e', '39,4 39,12'], ['e', '15,12 13,20'], ['e', '33,12 35,20']] },
  { id: 'dip_station', name: 'Dip station', category: 'racks', icon: [['e', '10,18 10,44'], ['e', '38,18 38,44'], ['l', '5,18 18,18'], ['l', '30,18 43,18'], ['e', '5,44 15,44'], ['e', '33,44 43,44']] },
  { id: 'preacher_bench', name: 'Preacher bench', category: 'racks', icon: [['l', '10,16 28,26'], ['e', '22,24 22,44'], ['e', '14,44 30,44'], ['p', 28, 32, 12, 4], ['e', '34,36 34,44']] },
  { id: 'hyperextension', name: 'Back extension bench', category: 'racks', icon: [['e', '8,44 28,20 38,44'], ['p', 22, 15, 12, 5], ['p', 32, 33, 8, 4]] },
  // cables
  { id: 'cable_machine', name: 'Cable machine', category: 'cable', icon: [['r', 4, 4, 8, 40], ['r', 36, 4, 8, 40], ['c', 12, 9, 2.5], ['c', 36, 9, 2.5], ['e', '14,11 21,27'], ['e', '34,11 27,27'], ['l', '19,28 23,28'], ['l', '25,28 29,28']] },
  { id: 'lat_pulldown', name: 'Lat pulldown', category: 'cable', icon: [['e', '32,4 32,44'], ['e', '32,4 14,4'], ['c', 14, 7, 2], ['e', '14,9 14,17'], ['l', '4,18 24,18'], ['p', 20, 34, 14, 4], ['p', 20, 26, 11, 3], ['e', '20,44 40,44']] },
  { id: 'seated_row', name: 'Seated cable row', category: 'cable', icon: [['e', '4,41 44,41'], ['e', '35,28 38,41'], ['p', 6, 33, 13, 4], ['c', 41, 29, 2.2], ['e', '39,29 26,28'], ['l', '24,24 24,32']] },
  // machines
  { id: 'leg_press', name: 'Leg press', category: 'machines', icon: [['e', '10,42 34,12'], ['l', '29,8 41,20'], ['p', 35, 4, 5, 9], ['e', '6,42 14,30'], ['p', 10, 37, 14, 4], ['e', '4,44 44,44']] },
  { id: 'hack_squat', name: 'Hack squat', category: 'machines', icon: [['e', '10,44 32,6'], ['e', '18,44 40,6'], ['p', 24, 14, 10, 4], ['l', '6,40 22,40']] },
  { id: 'leg_extension', name: 'Leg extension', category: 'machines', icon: [...CHAIR, ['e', '28,31 38,36'], ['C', 39, 36, 3.5]] },
  { id: 'leg_curl', name: 'Leg curl', category: 'machines', icon: [['p', 4, 22, 30, 5], ['e', '8,27 8,42'], ['e', '30,27 30,42'], ['e', '34,24 40,13'], ['C', 40, 12, 3.5]] },
  { id: 'chest_press', name: 'Chest press', category: 'machines', icon: [...CHAIR, ['e', '17,17 36,17'], ['l', '36,11 36,23'], ['e', '43,4 43,44']] },
  { id: 'pec_deck', name: 'Pec deck / rear delt', category: 'machines', icon: [['e', '24,6 24,32'], ['p', 17, 30, 14, 4], ['e', '24,34 24,44'], ['p', 5, 9, 5, 15], ['p', 38, 9, 5, 15], ['e', '10,11 22,7'], ['e', '38,11 26,7']] },
  { id: 'shoulder_press', name: 'Shoulder press', category: 'machines', icon: [...CHAIR, ['e', '22,14 36,14'], ['l', '22,4 22,14'], ['l', '36,4 36,14']] },
  { id: 'calf_raise', name: 'Calf raise machine', category: 'machines', icon: [['p', 14, 37, 20, 6], ['e', '9,4 9,44'], ['p', 9, 10, 16, 4], ['a', 'M38,32 L38,16 M35,19 L38,16 L41,19']] },
  { id: 'hip_abduction', name: 'Hip abductor / adductor', category: 'machines', icon: [['p', 14, 22, 20, 5], ['e', '24,4 24,22'], ['p', 6, 24, 5, 15], ['p', 37, 24, 5, 15], ['e', '24,27 24,44'], ['a', 'M4,18 L1,21 L4,24 M44,18 L47,21 L44,24']] },
  { id: 'assisted_pullup', name: 'Assisted pull-up', category: 'machines', icon: [['e', '10,4 10,44'], ['e', '38,4 38,44'], ['l', '6,6 42,6'], ['p', 17, 30, 14, 4], ['e', '24,34 24,44'], ['e', '14,40 20,40']] },
  { id: 't_bar', name: 'T-bar row', category: 'machines', icon: [['l', '6,40 36,14'], ['C', 6, 40, 3], ['p', 33, 6, 5, 15], ['l', '28,19 34,25'], ['e', '2,44 46,44']] },
  { id: 'ab_crunch', name: 'Ab crunch machine', category: 'machines', icon: [...CHAIR, ['e', '13,10 26,15'], ['C', 27, 16, 3]] },
  // cardio
  { id: 'treadmill', name: 'Treadmill', category: 'cardio', icon: [['e', '4,37 40,37'], ['e', '4,42 40,42'], ['c', 6, 39.5, 2.5], ['c', 38, 39.5, 2.5], ['l', '38,36 34,12'], ['l', '28,12 42,12']] },
  { id: 'bike', name: 'Exercise bike', category: 'cardio', icon: [['c', 34, 32, 8], ['e', '34,32 22,22 31,10'], ['l', '17,20 27,20'], ['e', '22,22 20,44'], ['e', '10,44 40,44'], ['l', '28,10 34,10']] },
  { id: 'rower', name: 'Rowing machine', category: 'cardio', icon: [['e', '4,40 44,40'], ['c', 38, 30, 6.5], ['p', 10, 34, 10, 4], ['e', '28,31 31,39'], ['e', '32,30 22,28']] },
  { id: 'elliptical', name: 'Elliptical', category: 'cardio', icon: [['c', 33, 35, 7], ['e', '12,43 33,35'], ['l', '22,6 27,30'], ['l', '28,6 23,30'], ['p', 8, 34, 9, 3], ['e', '4,44 44,44']] },
  { id: 'stair_climber', name: 'Stair climber', category: 'cardio', icon: [['e', '4,44 4,36 14,36 14,28 24,28 24,20 34,20 34,12 44,12'], ['l', '6,22 34,4']] },
  { id: 'jump_rope', name: 'Jump rope', category: 'cardio', icon: [['E', 'M10,14 Q24,54 38,14'], ['l', '10,5 10,14'], ['l', '38,5 38,14']] },
  // accessories
  { id: 'bands', name: 'Resistance bands', category: 'accessories', icon: [['E', 'M6,22 C6,10 42,10 42,22 C42,34 6,34 6,22 Z'], ['E', 'M12,28 C12,20 36,20 36,28 C36,38 12,38 12,28 Z']] },
  { id: 'ab_wheel', name: 'Ab wheel', category: 'accessories', icon: [['c', 24, 26, 11], ['C', 24, 26, 3.5], ['l', '6,26 42,26']] },
  { id: 'plyo_box', name: 'Plyo box', category: 'accessories', icon: [['r', 6, 18, 30, 25], ['E', 'M6,18 L14,9 L43,9 L36,18 M43,9 L43,34 L36,43']] },
]

export const GYM_ITEM = Object.fromEntries(GYM_ITEMS.map((g) => [g.id, g])) as Record<string, GymItem>

const BENCH = ['flat_bench', 'adjustable_bench']
const CABLE = ['cable_machine']
const DB = ['dumbbells']
const BB = ['barbell']
const HANG = ['pullup_bar', 'squat_rack', 'assisted_pullup', 'dip_station']

/** Equipment each exercise needs: every inner list must be matched by at least one item. */
const REQUIRES: Record<string, string[][]> = {
  'bench-press': [BB, BENCH],
  'incline-bench-press': [BB, ['adjustable_bench']],
  'decline-bench-press': [BB, ['adjustable_bench']],
  'db-bench-press': [DB, BENCH],
  'incline-db-press': [DB, ['adjustable_bench']],
  'db-fly': [DB, BENCH],
  'chest-press-machine': [['chest_press']],
  'pec-deck': [['pec_deck']],
  'cable-fly': [CABLE],
  'smith-bench-press': [['smith_machine'], BENCH],
  dip: [['dip_station', 'assisted_pullup']],
  'overhead-press': [BB],
  'push-press': [BB],
  'db-shoulder-press': [DB],
  'arnold-press': [DB],
  'machine-shoulder-press': [['shoulder_press']],
  'lateral-raise': [DB],
  'cable-lateral-raise': [CABLE],
  'front-raise': [DB],
  'rear-delt-fly': [DB],
  'reverse-pec-deck': [['pec_deck']],
  'face-pull': [CABLE],
  'upright-row': [['barbell', 'ez_bar']],
  deadlift: [BB],
  'sumo-deadlift': [BB],
  'trap-bar-deadlift': [['trap_bar']],
  'rack-pull': [BB, ['squat_rack']],
  'barbell-row': [BB],
  'pendlay-row': [BB],
  't-bar-row': [['t_bar', 'barbell']],
  'db-row': [DB],
  'lat-pulldown': [['lat_pulldown', 'cable_machine']],
  'seated-cable-row': [['seated_row', 'cable_machine']],
  'machine-row': [['seated_row']],
  'straight-arm-pulldown': [['cable_machine', 'lat_pulldown']],
  'db-pullover': [DB, BENCH],
  'barbell-shrug': [BB],
  'db-shrug': [DB],
  'good-morning': [BB, ['squat_rack', 'smith_machine']],
  'pull-up': [HANG.slice(0, 3)],
  'chin-up': [HANG.slice(0, 3)],
  'inverted-row': [['squat_rack', 'smith_machine']],
  'back-extension': [['hyperextension']],
  'assisted-pull-up': [['assisted_pullup']],
  'barbell-curl': [BB],
  'ez-bar-curl': [['ez_bar']],
  'db-curl': [DB],
  'hammer-curl': [DB],
  'incline-db-curl': [DB, ['adjustable_bench']],
  'concentration-curl': [DB],
  'preacher-curl': [['ez_bar', 'dumbbells'], ['preacher_bench']],
  'cable-curl': [CABLE],
  'close-grip-bench': [BB, BENCH],
  'skull-crusher': [['ez_bar', 'barbell'], BENCH],
  'triceps-pushdown': [CABLE],
  'rope-pushdown': [CABLE],
  'overhead-triceps-ext': [DB],
  'cable-overhead-ext': [CABLE],
  'wrist-curl': [['barbell', 'dumbbells']],
  'reverse-curl': [['barbell', 'ez_bar']],
  'bench-dip': [BENCH],
  'triceps-dip': [['dip_station', 'assisted_pullup']],
  'farmers-walk': [['dumbbells', 'kettlebells', 'trap_bar']],
  squat: [BB, ['squat_rack']],
  'front-squat': [BB, ['squat_rack']],
  'smith-squat': [['smith_machine']],
  'hack-squat': [['hack_squat']],
  'leg-press': [['leg_press']],
  'goblet-squat': [['dumbbells', 'kettlebells']],
  'bulgarian-split-squat': [DB, BENCH],
  'barbell-lunge': [BB],
  'db-lunge': [DB],
  'step-up': [DB, ['plyo_box', 'flat_bench', 'adjustable_bench']],
  'leg-extension': [['leg_extension']],
  'romanian-deadlift': [BB],
  'db-romanian-deadlift': [DB],
  'lying-leg-curl': [['leg_curl']],
  'seated-leg-curl': [['leg_curl']],
  'hip-thrust': [BB, BENCH],
  'glute-bridge': [BB],
  'cable-kickback': [CABLE],
  'hip-abduction': [['hip_abduction']],
  'hip-adduction': [['hip_abduction']],
  'standing-calf-raise': [['calf_raise', 'smith_machine']],
  'seated-calf-raise': [['calf_raise']],
  'leg-press-calf-raise': [['leg_press']],
  'cable-crunch': [CABLE],
  'ab-crunch-machine': [['ab_crunch']],
  woodchopper: [CABLE],
  'hanging-leg-raise': [HANG],
  'hanging-knee-raise': [HANG],
  'ab-wheel': [['ab_wheel']],
  'power-clean': [BB],
  'clean-and-jerk': [BB],
  snatch: [BB],
  thruster: [BB],
  'kb-swing': [['kettlebells']],
  'box-jump': [['plyo_box']],
  cycling: [['bike']],
  'rowing-machine': [['rower']],
  elliptical: [['elliptical']],
  'stair-climber': [['stair_climber']],
  'jump-rope': [['jump_rope']],
}

const BY_EQUIPMENT: Partial<Record<Equipment, string[][]>> = {
  barbell: [BB],
  dumbbell: [DB],
  kettlebell: [['kettlebells']],
  cable: [CABLE],
  band: [['bands']],
}

export function requirementsFor(ex: Exercise): string[][] {
  return REQUIRES[ex.id] ?? (ex.custom ? BY_EQUIPMENT[ex.equipment] ?? [] : [])
}

export function isAvailable(ex: Exercise, equipment: Set<string>): boolean {
  return requirementsFor(ex).every((group) => group.some((id) => equipment.has(id)))
}

export const GYM_PRESETS: { id: string; name: string; items: string[] }[] = [
  { id: 'full', name: 'Commercial gym', items: GYM_ITEMS.map((g) => g.id) },
  {
    id: 'garage',
    name: 'Garage gym',
    items: ['barbell', 'ez_bar', 'dumbbells', 'kettlebells', 'flat_bench', 'adjustable_bench', 'squat_rack', 'pullup_bar', 'dip_station', 'bands', 'plyo_box', 'ab_wheel'],
  },
  { id: 'home', name: 'Home dumbbells', items: ['dumbbells', 'adjustable_bench', 'pullup_bar', 'bands', 'ab_wheel', 'jump_rope'] },
  { id: 'bodyweight', name: 'Bodyweight / park', items: ['pullup_bar', 'dip_station'] },
]
