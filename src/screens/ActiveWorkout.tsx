import { useEffect, useState } from 'react'
import { ExerciseList } from '../components/ExerciseList'
import { Icon } from '../components/Icon'
import { RestTimerBar, primeAudio } from '../components/RestTimer'
import { enableRestAlerts } from '../lib/restAlerts'
import { Page, Sheet, confirmDialog, toast, useTick } from '../components/ui'
import { fmtClock, fmtNumber, toUnit, workoutVolume } from '../lib/calc'
import { back, push, replace } from '../lib/nav'
import {
  discardWorkout,
  finishWorkout,
  getExercise,
  startRest,
  updateActive,
  useStore,
} from '../lib/store'
import type { WorkoutExercise } from '../types'

/** Ask for notification permission once, on the first completed set (needs a tap). */
let askedForAlerts = false

function useWakeLock(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    let cancelled = false
    const acquire = async () => {
      try {
        lock = await navigator.wakeLock.request('screen')
        if (cancelled) lock.release()
      } catch {
        /* not allowed */
      }
    }
    acquire()
    const onVis = () => document.visibilityState === 'visible' && acquire()
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVis)
      lock?.release().catch(() => {})
    }
  }, [enabled])
}

export function ActiveWorkout() {
  const w = useStore((s) => s.active)
  const settings = useStore((s) => s.settings)
  const now = useTick(1000)
  const [editName, setEditName] = useState(false)
  useWakeLock(settings.keepScreenOn && !!w)

  useEffect(() => {
    // Leaving the page after the workout ended elsewhere
    if (!w) back()
  }, [w])

  if (!w) return null

  const volume = workoutVolume(w, getExercise)
  const sets = w.exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0)
  const totalSets = w.exercises.reduce((n, e) => n + e.sets.length, 0)

  const setExercises = (fn: (list: WorkoutExercise[]) => WorkoutExercise[]) =>
    updateActive((draft) => {
      draft.exercises = fn(draft.exercises)
    })

  const finish = async () => {
    const pending = w.exercises.reduce((n, e) => n + e.sets.filter((s) => !s.done).length, 0)
    if (!sets) {
      toast('Complete at least one set first')
      return
    }
    if (pending > 0) {
      const ok = await confirmDialog({
        title: 'Finish workout?',
        message: `${pending} unfinished set${pending > 1 ? 's' : ''} will be discarded.`,
        confirm: 'Finish',
      })
      if (!ok) return
    }
    const saved = finishWorkout()
    if (saved) replace({ name: 'summary', id: saved.id })
  }

  const discard = async () => {
    if (await confirmDialog({ title: 'Discard workout?', message: 'Everything logged in this workout will be lost.', confirm: 'Discard', danger: true })) {
      discardWorkout()
    }
  }

  return (
    <Page>
      <div className="topbar">
        <button className="icon-btn" onClick={back} aria-label="Minimise">
          <Icon name="down" />
        </button>
        <div className="grow" style={{ minWidth: 0 }}>
          <button className="bold ellipsis" style={{ fontSize: 16, maxWidth: '100%' }} onClick={() => setEditName(true)}>
            {w.name}
          </button>
          <div className="small muted" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {fmtClock((now - w.startedAt) / 1000)}
          </div>
        </div>
        <button className="btn sm good" onClick={finish}>
          Finish
        </button>
      </div>

      <div className="workout-progress" aria-label={`${sets} of ${totalSets} sets done`}>
        <div style={{ width: `${totalSets ? (sets / totalSets) * 100 : 0}%` }} />
      </div>
      <div className="page-body" onPointerDown={primeAudio} style={{ paddingBottom: 120 }}>
        <div className="grid-3 card tight" style={{ marginBottom: 14 }}>
          <div className="stat">
            <span className="label">Duration</span>
            <span className="value" style={{ fontSize: 17 }}>
              {fmtClock((now - w.startedAt) / 1000)}
            </span>
          </div>
          <div className="stat">
            <span className="label">Volume</span>
            <span className="value" style={{ fontSize: 17 }}>
              {fmtNumber(toUnit(volume, settings.unit))} {settings.unit}
            </span>
          </div>
          <div className="stat">
            <span className="label">Sets</span>
            <span className="value" style={{ fontSize: 17 }}>
              {sets}
            </span>
          </div>
        </div>

        {w.exercises.length === 0 && (
          <div className="empty">
            <Icon name="dumbbell" size={40} stroke={1.5} />
            <p className="bold" style={{ color: 'var(--text)' }}>
              Get started
            </p>
            <p className="small">Add an exercise to start logging sets.</p>
          </div>
        )}

        <ExerciseList
          exercises={w.exercises}
          setExercises={setExercises}
          mode="live"
          startedAt={w.startedAt}
          onSetDone={(we, set) => {
            if (set.kind === 'warmup' && !we.restSeconds) return
            const i = w.exercises.findIndex((e) => e.id === we.id)
            const nextInSuperset = we.supersetId && w.exercises[i + 1]?.supersetId === we.supersetId
            if (nextInSuperset) return
            const ex = getExercise(we.exerciseId)
            const done = we.sets.filter((s) => s.done).length + 1
            const label = ex ? (done < we.sets.length ? `${ex.name} · set ${done + 1} of ${we.sets.length}` : `${ex.name} done`) : undefined
            if (settings.restAlerts && !askedForAlerts) {
              askedForAlerts = true
              enableRestAlerts()
            }
            startRest(we.restSeconds ?? settings.restSeconds, label)
          }}
        />

        <div className="grid-2" style={{ marginTop: 12 }}>
          <button className="btn" onClick={() => push({ name: 'settings' })}>
            <Icon name="settings" size={18} /> Settings
          </button>
          <button className="btn danger" onClick={discard}>
            <Icon name="trash" size={18} /> Discard
          </button>
        </div>
      </div>

      <RestTimerBar />

      <Sheet open={editName} onClose={() => setEditName(false)}>
        <h3>Workout</h3>
        <div className="col" style={{ gap: 12 }}>
          <div className="field">
            <label>Name</label>
            <input
              className="input"
              value={w.name}
              onChange={(e) => updateActive((d) => void (d.name = e.target.value))}
            />
          </div>
          <div className="field">
            <label>Notes</label>
            <textarea
              className="input"
              value={w.notes ?? ''}
              placeholder="How did it go?"
              onChange={(e) => updateActive((d) => void (d.notes = e.target.value))}
            />
          </div>
          <button className="btn primary block" onClick={() => setEditName(false)}>
            Done
          </button>
        </div>
      </Sheet>
    </Page>
  )
}

export function MiniWorkout() {
  const w = useStore((s) => s.active)
  const rest = useStore((s) => s.rest)
  const now = useTick(1000, !!w)
  if (!w) return null
  return (
    <button className="mini-workout" onClick={() => push({ name: 'active' })}>
      <span className="pulse" />
      <div className="grow">
        <div className="bold ellipsis">{w.name}</div>
        <div className="small" style={{ opacity: 0.85, fontVariantNumeric: 'tabular-nums' }}>
          {fmtClock((now - w.startedAt) / 1000)}
          {rest ? ` · Rest ${fmtClock(Math.max(0, (rest.endsAt - now) / 1000))}` : ''}
        </div>
      </div>
      <Icon name="chevron" />
    </button>
  )
}
