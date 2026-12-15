import { useState } from 'react'
import { ExerciseList } from '../components/ExerciseList'
import { Page, TopBar, confirmDialog, toast } from '../components/ui'
import { uid } from '../lib/id'
import { back } from '../lib/nav'
import { deleteRoutine, getState, saveRoutine } from '../lib/store'
import type { Routine, WorkoutExercise } from '../types'

function toWorkoutExercises(r: Routine): WorkoutExercise[] {
  return r.exercises.map((e) => ({
    id: e.id,
    exerciseId: e.exerciseId,
    notes: e.notes,
    restSeconds: e.restSeconds,
    supersetId: e.supersetId,
    sets: e.sets.map((s) => ({ ...s, id: uid(), done: false })),
  }))
}

export function RoutineEditor({ id }: { id?: string }) {
  const existing = id ? getState().routines.find((r) => r.id === id) : undefined
  const [name, setName] = useState(existing?.name ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [exercises, setExercisesState] = useState<WorkoutExercise[]>(() => (existing ? toWorkoutExercises(existing) : []))

  const save = () => {
    const r: Routine = {
      id: existing?.id ?? uid(),
      name: name.trim() || 'Routine',
      notes: notes.trim() || undefined,
      updatedAt: Date.now(),
      exercises: exercises.map((e) => ({
        id: e.id,
        exerciseId: e.exerciseId,
        notes: e.notes,
        restSeconds: e.restSeconds,
        supersetId: e.supersetId,
        sets: e.sets.map(({ kind, weight, reps, duration, distance }) => ({ kind, weight, reps, duration, distance })),
      })),
    }
    saveRoutine(r)
    toast(existing ? 'Routine updated' : 'Routine created')
    back()
  }

  return (
    <Page>
      <TopBar
        title={existing ? 'Edit routine' : 'New routine'}
        backIcon="x"
        right={
          <button className="btn sm primary" disabled={!exercises.length} onClick={save}>
            Save
          </button>
        }
      />
      <div className="page-body col" style={{ gap: 14 }}>
        <input className="input" style={{ fontSize: 18, fontWeight: 700 }} placeholder="Routine name (e.g. Push Day)" value={name} onChange={(e) => setName(e.target.value)} />
        <textarea className="input" style={{ minHeight: 50 }} placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <p className="tiny muted">Leave weight and reps empty to use what you lifted last time.</p>
        <ExerciseList exercises={exercises} setExercises={(fn) => setExercisesState(fn)} mode="routine" startedAt={Date.now()} />
        {existing && (
          <button
            className="btn danger block"
            onClick={async () => {
              if (await confirmDialog({ title: 'Delete routine?', confirm: 'Delete', danger: true })) {
                deleteRoutine(existing.id)
                back()
              }
            }}
          >
            Delete routine
          </button>
        )}
      </div>
    </Page>
  )
}
