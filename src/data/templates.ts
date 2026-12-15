import type { Routine, SetKind } from '../types'

type T = [exerciseId: string, sets: number, reps: number]

function routine(id: string, name: string, notes: string, items: T[]): Routine {
  return {
    id,
    name,
    notes,
    updatedAt: 0,
    exercises: items.map(([exerciseId, sets, reps], i) => ({
      id: `${id}-${i}`,
      exerciseId,
      sets: Array.from({ length: sets }, () => ({ kind: 'normal' as SetKind, reps: reps || undefined })),
    })),
  }
}

export interface Program {
  id: string
  name: string
  description: string
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  routines: Routine[]
}

export const PROGRAMS: Program[] = [
  {
    id: 'full-body',
    name: 'Full Body Starter',
    description: '3 days a week, two alternating full-body sessions built around the big lifts.',
    level: 'Beginner',
    routines: [
      routine('fb-a', 'Full Body A', 'Add weight when you hit all reps.', [
        ['squat', 3, 8],
        ['bench-press', 3, 8],
        ['barbell-row', 3, 8],
        ['plank', 3, 0],
      ]),
      routine('fb-b', 'Full Body B', 'Add weight when you hit all reps.', [
        ['deadlift', 3, 5],
        ['overhead-press', 3, 8],
        ['lat-pulldown', 3, 10],
        ['db-lunge', 3, 10],
      ]),
    ],
  },
  {
    id: 'five-by-five',
    name: 'Strength 5×5',
    description: 'Classic linear progression: heavy fives on the compound lifts, alternating A/B.',
    level: 'Beginner',
    routines: [
      routine('55-a', '5×5 Workout A', '', [
        ['squat', 5, 5],
        ['bench-press', 5, 5],
        ['barbell-row', 5, 5],
      ]),
      routine('55-b', '5×5 Workout B', '', [
        ['squat', 5, 5],
        ['overhead-press', 5, 5],
        ['deadlift', 1, 5],
      ]),
    ],
  },
  {
    id: 'upper-lower',
    name: 'Upper / Lower',
    description: '4 days a week split balancing strength and size.',
    level: 'Intermediate',
    routines: [
      routine('ul-u1', 'Upper 1', '', [
        ['bench-press', 4, 6],
        ['barbell-row', 4, 6],
        ['db-shoulder-press', 3, 10],
        ['lat-pulldown', 3, 10],
        ['db-curl', 3, 12],
        ['triceps-pushdown', 3, 12],
      ]),
      routine('ul-l1', 'Lower 1', '', [
        ['squat', 4, 6],
        ['romanian-deadlift', 3, 8],
        ['leg-press', 3, 10],
        ['lying-leg-curl', 3, 12],
        ['standing-calf-raise', 4, 12],
      ]),
      routine('ul-u2', 'Upper 2', '', [
        ['overhead-press', 4, 6],
        ['pull-up', 4, 8],
        ['incline-db-press', 3, 10],
        ['seated-cable-row', 3, 10],
        ['lateral-raise', 3, 15],
        ['hammer-curl', 3, 12],
      ]),
      routine('ul-l2', 'Lower 2', '', [
        ['deadlift', 3, 5],
        ['front-squat', 3, 8],
        ['bulgarian-split-squat', 3, 10],
        ['leg-extension', 3, 12],
        ['hanging-leg-raise', 3, 12],
      ]),
    ],
  },
  {
    id: 'ppl',
    name: 'Push Pull Legs',
    description: 'High-frequency bodybuilding split, run 3 or 6 days a week.',
    level: 'Intermediate',
    routines: [
      routine('ppl-push', 'Push', '', [
        ['bench-press', 4, 8],
        ['overhead-press', 3, 8],
        ['incline-db-press', 3, 10],
        ['lateral-raise', 4, 15],
        ['triceps-pushdown', 3, 12],
        ['overhead-triceps-ext', 3, 12],
      ]),
      routine('ppl-pull', 'Pull', '', [
        ['deadlift', 3, 5],
        ['pull-up', 3, 8],
        ['barbell-row', 3, 8],
        ['face-pull', 3, 15],
        ['barbell-curl', 3, 10],
        ['hammer-curl', 3, 12],
      ]),
      routine('ppl-legs', 'Legs', '', [
        ['squat', 4, 8],
        ['romanian-deadlift', 3, 10],
        ['leg-press', 3, 12],
        ['seated-leg-curl', 3, 12],
        ['standing-calf-raise', 4, 15],
        ['cable-crunch', 3, 15],
      ]),
    ],
  },
  {
    id: 'bodyweight',
    name: 'Bodyweight Basics',
    description: 'No gym needed. Builds the base for pull-ups, dips and pistols.',
    level: 'Beginner',
    routines: [
      routine('bw-a', 'Bodyweight A', '', [
        ['push-up', 3, 12],
        ['pull-up', 3, 5],
        ['bodyweight-squat', 3, 20],
        ['plank', 3, 0],
      ]),
      routine('bw-b', 'Bodyweight B', '', [
        ['dip', 3, 8],
        ['inverted-row', 3, 10],
        ['pistol-squat', 3, 5],
        ['hanging-knee-raise', 3, 12],
      ]),
    ],
  },
]
