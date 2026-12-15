import { useState } from 'react'
import { uid } from '../lib/id'
import { toast } from './ui'
import { workoutExerciseFor } from '../lib/store'
import type { SetEntry, WorkoutExercise } from '../types'
import { ExerciseCard, SUPERSET_COLORS, type CardMode } from './ExerciseCard'
import { ExercisePicker } from './ExercisePicker'
import { Icon } from './Icon'

/** Editable list of exercises, shared by the live logger, workout editing and routines. */
export function ExerciseList({
  exercises,
  setExercises,
  mode,
  startedAt,
  onSetDone,
}: {
  exercises: WorkoutExercise[]
  setExercises: (fn: (list: WorkoutExercise[]) => WorkoutExercise[]) => void
  mode: CardMode
  startedAt: number
  onSetDone?: (we: WorkoutExercise, set: SetEntry) => void
}) {
  const [picker, setPicker] = useState<{ replace?: string } | null>(null)

  const colors = new Map<string, string>()
  for (const e of exercises) {
    if (e.supersetId && !colors.has(e.supersetId)) colors.set(e.supersetId, SUPERSET_COLORS[colors.size % SUPERSET_COLORS.length])
  }

  const onPick = (ids: string[]) => {
    if (picker?.replace) {
      const target = picker.replace
      setExercises((list) =>
        list.map((e) => (e.id === target ? { ...workoutExerciseFor(ids[0]), id: e.id, supersetId: e.supersetId, restSeconds: e.restSeconds } : e)),
      )
    } else {
      setExercises((list) => [...list, ...ids.map((id) => workoutExerciseFor(id))])
      setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }), 50)
    }
  }

  const toggleSuperset = (i: number) =>
    setExercises((list) => {
      const next = list.map((e) => ({ ...e }))
      const cur = next[i]
      if (cur.supersetId) {
        const sid = cur.supersetId
        cur.supersetId = undefined
        const rest = next.filter((e) => e.supersetId === sid)
        if (rest.length === 1) rest[0].supersetId = undefined
        return next
      }
      const other = next[i + 1] ?? next[i - 1]
      if (!other) {
        toast('Add another exercise to make a superset')
        return list
      }
      const sid = other.supersetId ?? uid()
      cur.supersetId = sid
      other.supersetId = sid
      return next
    })

  return (
    <>
      <div className="col" style={{ gap: 12 }}>
        {exercises.map((we, i) => (
          <ExerciseCard
            key={we.id}
            we={we}
            mode={mode}
            startedAt={startedAt}
            index={i}
            total={exercises.length}
            supersetColor={we.supersetId ? colors.get(we.supersetId) : undefined}
            onChange={(n) => setExercises((list) => list.map((e) => (e.id === n.id ? n : e)))}
            onRemove={() => setExercises((list) => list.filter((e) => e.id !== we.id))}
            onMove={(dir) =>
              setExercises((list) => {
                const next = [...list]
                const j = i + dir
                if (j < 0 || j >= next.length) return list
                ;[next[i], next[j]] = [next[j], next[i]]
                return next
              })
            }
            onReplace={() => setPicker({ replace: we.id })}
            onSuperset={() => toggleSuperset(i)}
            onSetDone={(set) => onSetDone?.(we, set)}
          />
        ))}
      </div>
      <button className="btn primary block" style={{ marginTop: 16 }} onClick={() => setPicker({})}>
        <Icon name="plus" /> Add exercises
      </button>
      <ExercisePicker
        open={!!picker}
        multi={!picker?.replace}
        title={picker?.replace ? 'Replace exercise' : 'Add exercises'}
        onClose={() => setPicker(null)}
        onPick={onPick}
      />
    </>
  )
}
