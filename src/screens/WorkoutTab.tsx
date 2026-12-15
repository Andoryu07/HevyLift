import { Icon } from '../components/Icon'
import { confirmDialog } from '../components/ui'
import { push } from '../lib/nav'
import { getState, startWorkout, useStore } from '../lib/store'
import type { Routine } from '../types'

export async function beginWorkout(routine?: Routine) {
  if (getState().active) {
    const ok = await confirmDialog({
      title: 'Workout in progress',
      message: 'Discard the current workout and start a new one?',
      confirm: 'Start new',
      danger: true,
    })
    if (!ok) {
      push({ name: 'active' })
      return
    }
  }
  startWorkout(routine)
  push({ name: 'active' })
}

export function WorkoutTab() {
  const active = useStore((s) => s.active)
  return (
    <>
      <div className="screen-title">
        <h1>Workout</h1>
      </div>
      <button className="btn primary block" onClick={() => (active ? push({ name: 'active' }) : beginWorkout())}>
        <Icon name={active ? 'play' : 'plus'} /> {active ? 'Resume workout' : 'Start empty workout'}
      </button>
    </>
  )
}
