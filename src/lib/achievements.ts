import type { IconName } from '../components/Icon'
import type { Workout } from '../types'
import { completedSets, weekStreak, workoutVolume } from './calc'
import type { RankSummary } from './ranks'
import { getExercise } from './store'

export interface Achievement {
  id: string
  title: string
  detail: string
  icon: IconName
  color: string
  /** 0..1 */
  progress: number
  label: string
}

function step(id: string, title: string, detail: string, icon: IconName, color: string, value: number, goal: number, unit = ''): Achievement {
  const v = Math.min(value, goal)
  return { id, title, detail, icon, color, progress: goal ? v / goal : 0, label: `${Math.floor(v).toLocaleString()}${unit} / ${goal.toLocaleString()}${unit}` }
}

/** Badges computed from the training log; nothing is stored. */
export function achievements(workouts: Workout[], ranks: RankSummary): Achievement[] {
  const sets = workouts.reduce((n, w) => n + completedSets(w), 0)
  const volume = workouts.reduce((n, w) => n + workoutVolume(w, getExercise), 0)
  const prs = workouts.reduce((n, w) => n + (w.prs?.length ?? 0), 0)
  const streak = weekStreak(workouts)
  const early = workouts.some((w) => new Date(w.startedAt).getHours() < 7)
  const late = workouts.some((w) => new Date(w.startedAt).getHours() >= 21)
  const tier = ranks.overall.score > 0 ? ranks.overall.tierIndex : -1
  return [
    step('first', 'First rep', 'Finish your first workout', 'play', '#4d8fff', workouts.length, 1),
    step('w10', 'Regular', 'Finish 10 workouts', 'dumbbell', '#4d8fff', workouts.length, 10),
    step('w50', 'Dedicated', 'Finish 50 workouts', 'dumbbell', '#a56cff', workouts.length, 50),
    step('w100', 'Centurion', 'Finish 100 workouts', 'trophy', '#d98014', workouts.length, 100),
    step('streak4', 'On a roll', 'Train 4 weeks in a row', 'flame', '#f0507a', streak, 4),
    step('streak12', 'Unstoppable', 'Train 12 weeks in a row', 'flame', '#d98014', streak, 12),
    step('sets500', 'Set machine', 'Log 500 working sets', 'layers', '#15a8b0', sets, 500),
    step('vol10', '10 tonnes', 'Lift 10,000 kg in total', 'chart', '#1fae74', volume, 10000, ' kg'),
    step('vol100', '100 tonnes', 'Lift 100,000 kg in total', 'chart', '#1fae74', volume, 100000, ' kg'),
    step('pr1', 'New best', 'Set a personal record', 'medal', '#d98014', prs, 1),
    step('pr25', 'Record breaker', 'Set 25 personal records', 'medal', '#f0507a', prs, 25),
    step('gold', 'Gold standard', 'Reach Gold overall', 'star', '#f2c94c', tier >= 3 ? 1 : 0, 1),
    step('diamond', 'Diamond hands', 'Reach Diamond overall', 'star', '#5aa9ff', tier >= 5 ? 1 : 0, 1),
    step('early', 'Early bird', 'Start a workout before 7:00', 'clock', '#15a8b0', early ? 1 : 0, 1),
    step('late', 'Night owl', 'Start a workout after 21:00', 'clock', '#a56cff', late ? 1 : 0, 1),
  ]
}
