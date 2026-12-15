import type { Exercise, SetEntry, Unit } from '../types'
import { fmtDuration, toUnit } from './calc'

function w(kg: number, unit: Unit): string {
  return String(+toUnit(kg, unit).toFixed(1))
}

/** Human readable set, e.g. "80 kg × 5", "+10 kg × 8", "1:30", "5 km · 25m". */
export function fmtSet(ex: Exercise | undefined, s: SetEntry, unit: Unit): string {
  const log = ex?.log ?? 'weight'
  const rpe = s.rpe ? ` @${s.rpe}` : ''
  switch (log) {
    case 'weight':
      return `${w(s.weight ?? 0, unit)} ${unit} × ${s.reps ?? 0}${rpe}`
    case 'bodyweight':
      if (s.weight) return `${s.weight > 0 ? '+' : ''}${w(s.weight, unit)} ${unit} × ${s.reps ?? 0}${rpe}`
      return `${s.reps ?? 0} reps${rpe}`
    case 'reps':
      return `${s.reps ?? 0} reps`
    case 'duration':
      return fmtDuration(s.duration ?? 0)
    case 'distance':
      return `${+(s.distance ?? 0).toFixed(2)} km · ${fmtDuration(s.duration ?? 0)}`
  }
}
