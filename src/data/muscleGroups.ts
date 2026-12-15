import type { Muscle } from '../types'

export type MuscleGroup = 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core'

/**
 * Identity colours for muscle groups, in fixed order.
 * Validated for the dark card surface (#151821): lightness band, chroma,
 * colour-blind separation of neighbours and 3:1 contrast all pass.
 */
export const GROUPS: { id: MuscleGroup; label: string; color: string; deep: string }[] = [
  { id: 'chest', label: 'Chest', color: '#f0507a', deep: '#7a1d3a' },
  { id: 'back', label: 'Back', color: '#4d8fff', deep: '#1c3d82' },
  { id: 'legs', label: 'Legs', color: '#1fae74', deep: '#0d5238' },
  { id: 'shoulders', label: 'Shoulders', color: '#d98014', deep: '#6b3d06' },
  { id: 'arms', label: 'Arms', color: '#a56cff', deep: '#47228a' },
  { id: 'core', label: 'Core', color: '#15a8b0', deep: '#0a4f54' },
]

export const GROUP_OF: Record<Muscle, MuscleGroup> = {
  chest: 'chest',
  lats: 'back',
  upper_back: 'back',
  traps: 'back',
  lower_back: 'back',
  quads: 'legs',
  hamstrings: 'legs',
  glutes: 'legs',
  adductors: 'legs',
  calves: 'legs',
  shoulders: 'shoulders',
  biceps: 'arms',
  triceps: 'arms',
  forearms: 'arms',
  abs: 'core',
  obliques: 'core',
}

export function groupInfo(g: MuscleGroup) {
  return GROUPS.find((x) => x.id === g)!
}

export function groupOfMuscle(m: Muscle | undefined) {
  return groupInfo(m ? GROUP_OF[m] : 'core')
}
