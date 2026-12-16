import { completedSets, fmtDate, fmtDuration, fmtNumber, toUnit, workoutVolume } from '../lib/calc'
import { push } from '../lib/nav'
import { getExercise, useStore } from '../lib/store'
import type { Workout } from '../types'
import { ExerciseAvatar } from './ExercisePicker'
import { Icon } from './Icon'
import { useMemo } from 'react'
import { BodyMap } from './BodyMap'
import { GROUPS, GROUP_OF } from '../data/muscleGroups'
import { heat, muscleSets } from '../lib/stats'
import type { Muscle } from '../types'

export function WorkoutCard({ w }: { w: Workout }) {
  const unit = useStore((s) => s.settings.unit)
  const prs = w.prs?.length ?? 0
  const { fills, color } = useMemo(() => {
    const sets = muscleSets([w])
    const max = Math.max(...Object.values(sets))
    const byGroup: Record<string, number> = {}
    for (const [m, v] of Object.entries(sets)) byGroup[GROUP_OF[m as Muscle]] = (byGroup[GROUP_OF[m as Muscle]] ?? 0) + v
    const top = Object.entries(byGroup).sort((a, b) => b[1] - a[1])[0]?.[0]
    return {
      fills: Object.fromEntries(Object.entries(sets).map(([m, v]) => [m, heat(v, max)]).filter(([, c]) => c)),
      color: GROUPS.find((g) => g.id === top)?.color ?? '#4d8fff',
    }
  }, [w])
  return (
    <button
      className="card clickable col workout-card"
      style={{ textAlign: 'left', gap: 10, ['--accent-c' as string]: color }}
      onClick={() => push({ name: 'workout', id: w.id })}
    >
      <div className="workout-map" aria-hidden>
        <BodyMap fills={fills} height={74} labels={false} />
      </div>
      <div className="row">
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="bold ellipsis" style={{ fontSize: 16 }}>
            {w.name}
          </div>
          <div className="small muted">{fmtDate(w.startedAt, { weekday: 'short', day: 'numeric', month: 'short' })}</div>
        </div>
        {prs > 0 && (
          <span className="badge pr">
            <Icon name="medal" size={12} /> {prs} PR{prs > 1 ? 's' : ''}
          </span>
        )}
      </div>
      <div className="row small" style={{ gap: '4px 14px', flexWrap: 'wrap', whiteSpace: 'nowrap' }}>
        <span>
          <span className="muted">Time </span>
          <b>{fmtDuration(((w.endedAt ?? w.startedAt) - w.startedAt) / 1000)}</b>
        </span>
        <span>
          <span className="muted">Volume </span>
          <b>
            {fmtNumber(toUnit(workoutVolume(w, getExercise), unit))} {unit}
          </b>
        </span>
        <span>
          <span className="muted">Sets </span>
          <b>{completedSets(w)}</b>
        </span>
      </div>
      <div className="col" style={{ gap: 6 }}>
        {w.exercises.slice(0, 4).map((e) => {
          const ex = getExercise(e.exerciseId)
          return (
            <div key={e.id} className="row small" style={{ gap: 8 }}>
              {ex && <ExerciseAvatar ex={ex} size={24} />}
              <span className="ellipsis">
                <span className="muted">{e.sets.length} × </span>
                {ex?.name ?? 'Unknown exercise'}
              </span>
            </div>
          )
        })}
        {w.exercises.length > 4 && <div className="tiny faint">+{w.exercises.length - 4} more</div>}
      </div>
    </button>
  )
}
