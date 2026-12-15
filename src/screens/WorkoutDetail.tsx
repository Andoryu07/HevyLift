import { useState } from 'react'
import { BodyMap } from '../components/BodyMap'
import { ExerciseAvatar } from '../components/ExercisePicker'
import { ExerciseList } from '../components/ExerciseList'
import { Icon } from '../components/Icon'
import { Page, Sheet, TopBar, confirmDialog, toast } from '../components/ui'
import { completedSets, fmtDate, fmtDuration, fmtNumber, toUnit, workoutVolume } from '../lib/calc'
import { fmtSet } from '../lib/format'
import { back, push } from '../lib/nav'
import { PR_LABEL, heat, muscleSets } from '../lib/stats'
import { deleteWorkout, detectPRs, getExercise, getState, routineFromWorkout, saveRoutine, saveWorkout, useStore } from '../lib/store'
import type { Workout, WorkoutExercise } from '../types'
import { beginWorkout } from './WorkoutTab'

export function WorkoutDetail({ id }: { id: string }) {
  const w = useStore((s) => s.workouts.find((x) => x.id === id))
  const unit = useStore((s) => s.settings.unit)
  const [menu, setMenu] = useState(false)
  if (!w) {
    return (
      <Page>
        <TopBar title="Workout" />
        <div className="empty">This workout was deleted.</div>
      </Page>
    )
  }
  const sets = muscleSets([w])
  const max = Math.max(...Object.values(sets))
  const fills = Object.fromEntries(Object.entries(sets).map(([m, v]) => [m, heat(v, max)]).filter(([, c]) => c))

  return (
    <Page>
      <TopBar
        title={w.name}
        right={
          <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Options">
            <Icon name="more" size={26} stroke={3} />
          </button>
        }
      />
      <div className="page-body col" style={{ gap: 14 }}>
        <div className="muted small">
          {fmtDate(w.startedAt, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} ·{' '}
          {new Date(w.startedAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </div>
        <div className="grid-3 card tight">
          <div className="stat">
            <span className="label">Duration</span>
            <span className="value" style={{ fontSize: 17 }}>
              {fmtDuration(((w.endedAt ?? w.startedAt) - w.startedAt) / 1000)}
            </span>
          </div>
          <div className="stat">
            <span className="label">Volume</span>
            <span className="value" style={{ fontSize: 17 }}>
              {fmtNumber(toUnit(workoutVolume(w, getExercise), unit))} {unit}
            </span>
          </div>
          <div className="stat">
            <span className="label">Sets</span>
            <span className="value" style={{ fontSize: 17 }}>
              {completedSets(w)}
            </span>
          </div>
        </div>
        {w.notes && <div className="card small">{w.notes}</div>}

        {w.exercises.map((we) => {
          const ex = getExercise(we.exerciseId)
          const prs = (w.prs ?? []).filter((p) => p.exerciseId === we.exerciseId)
          let n = 0
          return (
            <button key={we.id} className="card clickable" style={{ textAlign: 'left' }} onClick={() => ex && push({ name: 'exercise', id: ex.id })}>
              <div className="row" style={{ marginBottom: 8 }}>
                {ex && <ExerciseAvatar ex={ex} size={34} />}
                <div className="bold grow ellipsis">{ex?.name ?? 'Unknown exercise'}</div>
              </div>
              {we.notes && <div className="small muted" style={{ marginBottom: 6 }}>{we.notes}</div>}
              {we.sets.map((s) => {
                if (s.kind !== 'warmup') n++
                return (
                  <div key={s.id} className="row small" style={{ padding: '3px 0' }}>
                    <span className="bold" style={{ width: 22, color: s.kind === 'warmup' ? 'var(--warn)' : s.kind === 'drop' ? '#b06bff' : s.kind === 'failure' ? 'var(--bad)' : 'var(--faint)' }}>
                      {s.kind === 'warmup' ? 'W' : s.kind === 'drop' ? 'D' : s.kind === 'failure' ? 'F' : n}
                    </span>
                    <span>{fmtSet(ex, s, unit)}</span>
                  </div>
                )
              })}
              {prs.length > 0 && (
                <div className="row" style={{ flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                  {prs.map((p) => (
                    <span key={p.kind} className="badge pr">
                      <Icon name="medal" size={12} /> {PR_LABEL[p.kind]}
                    </span>
                  ))}
                </div>
              )}
            </button>
          )
        })}

        <div className="section-title" style={{ marginTop: 8 }}>
          Muscles worked
        </div>
        <div className="card">
          <BodyMap fills={fills} height={240} />
        </div>
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)}>
        <h3>{w.name}</h3>
        <button className="menu-item" onClick={() => (setMenu(false), beginWorkout(routineFromWorkout(w)))}>
          <Icon name="play" /> Repeat workout
        </button>
        <button className="menu-item" onClick={() => (setMenu(false), push({ name: 'editWorkout', id: w.id }))}>
          <Icon name="edit" /> Edit workout
        </button>
        <button
          className="menu-item"
          onClick={() => {
            saveRoutine(routineFromWorkout(w))
            setMenu(false)
            toast('Saved as routine')
          }}
        >
          <Icon name="copy" /> Save as routine
        </button>
        <button
          className="menu-item danger"
          onClick={async () => {
            setMenu(false)
            if (await confirmDialog({ title: 'Delete workout?', message: 'This cannot be undone.', confirm: 'Delete', danger: true })) {
              deleteWorkout(w.id)
              back()
            }
          }}
        >
          <Icon name="trash" /> Delete workout
        </button>
      </Sheet>
    </Page>
  )
}

function toLocalInput(ts: number): string {
  const d = new Date(ts)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function EditWorkout({ id }: { id: string }) {
  const original = getState().workouts.find((x) => x.id === id)
  const [w, setW] = useState<Workout | undefined>(() => (original ? structuredClone(original) : undefined))
  if (!w) {
    return (
      <Page>
        <TopBar title="Edit workout" />
      </Page>
    )
  }
  const duration = Math.round(((w.endedAt ?? w.startedAt) - w.startedAt) / 60000)
  const setExercises = (fn: (list: WorkoutExercise[]) => WorkoutExercise[]) =>
    setW((cur) => (cur ? { ...cur, exercises: fn(cur.exercises) } : cur))

  const save = () => {
    const cleaned: Workout = {
      ...w,
      exercises: w.exercises.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })).filter((e) => e.sets.length),
    }
    cleaned.prs = detectPRs(cleaned, getState().workouts)
    saveWorkout(cleaned)
    toast('Workout saved')
    back()
  }

  return (
    <Page>
      <TopBar
        title="Edit workout"
        backIcon="x"
        right={
          <button className="btn sm primary" onClick={save}>
            Save
          </button>
        }
      />
      <div className="page-body col" style={{ gap: 14 }}>
        <div className="field">
          <label>Name</label>
          <input className="input" value={w.name} onChange={(e) => setW({ ...w, name: e.target.value })} />
        </div>
        <div className="grid-2">
          <div className="field">
            <label>Start</label>
            <input
              className="input"
              type="datetime-local"
              value={toLocalInput(w.startedAt)}
              onChange={(e) => {
                const ts = new Date(e.target.value).getTime()
                if (!Number.isNaN(ts)) setW({ ...w, startedAt: ts, endedAt: ts + duration * 60000 })
              }}
            />
          </div>
          <div className="field">
            <label>Duration (min)</label>
            <input
              className="input"
              inputMode="numeric"
              value={duration}
              onChange={(e) => {
                const m = parseInt(e.target.value, 10)
                setW({ ...w, endedAt: w.startedAt + (Number.isNaN(m) ? 0 : m) * 60000 })
              }}
            />
          </div>
        </div>
        <div className="field">
          <label>Notes</label>
          <textarea className="input" value={w.notes ?? ''} onChange={(e) => setW({ ...w, notes: e.target.value })} />
        </div>
        <p className="tiny muted">Only checked sets are kept.</p>
        <ExerciseList exercises={w.exercises} setExercises={setExercises} mode="edit" startedAt={w.startedAt} />
      </div>
    </Page>
  )
}
