import { useState } from 'react'
import { fmtClock, fmtWeight, fromUnit, platesFor, toUnit } from '../lib/calc'
import { fmtSet } from '../lib/format'
import { push } from '../lib/nav'
import { getExercise, newSet, previousSets, useStore } from '../lib/store'
import type { SetEntry, SetKind, WorkoutExercise } from '../types'
import { ExerciseAvatar } from './ExercisePicker'
import { FormGuide } from './FormGuide'
import { Icon } from './Icon'
import { NumInput, TimeInput } from './inputs'
import { Sheet } from './ui'

export type CardMode = 'live' | 'edit' | 'routine'

const KIND_LABEL: Record<SetKind, string> = { normal: '', warmup: 'W', drop: 'D', failure: 'F' }
const KIND_NAME: Record<SetKind, string> = { normal: 'Normal set', warmup: 'Warm-up', drop: 'Drop set', failure: 'Failure' }
const KIND_COLOR: Record<SetKind, string> = { normal: 'var(--text)', warmup: 'var(--warn)', drop: '#b06bff', failure: 'var(--bad)' }
const REST_OPTIONS = [0, 30, 45, 60, 90, 120, 150, 180, 240, 300]
const RPE_OPTIONS = [6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10]

export const SUPERSET_COLORS = ['#ffb547', '#3ddc97', '#ff5d6c', '#4fd1c5', '#b06bff', '#5aa9ff']

export function ExerciseCard({
  we,
  mode,
  startedAt,
  index,
  total,
  supersetColor,
  onChange,
  onRemove,
  onMove,
  onReplace,
  onSuperset,
  onSetDone,
}: {
  we: WorkoutExercise
  mode: CardMode
  startedAt: number
  index: number
  total: number
  supersetColor?: string
  onChange: (we: WorkoutExercise) => void
  onRemove: () => void
  onMove: (dir: -1 | 1) => void
  onReplace: () => void
  onSuperset: () => void
  onSetDone?: (set: SetEntry) => void
}) {
  const settings = useStore((s) => s.settings)
  const unit = settings.unit
  const ex = getExercise(we.exerciseId)
  const [menu, setMenu] = useState(false)
  const [setMenuFor, setSetMenuFor] = useState<string | null>(null)
  const [showNotes, setShowNotes] = useState(!!we.notes)
  const [plates, setPlates] = useState(false)
  const [howTo, setHowTo] = useState(false)
  const prev = previousSets(we.exerciseId, startedAt)
  const log = ex?.log ?? 'weight'
  const showDone = mode !== 'routine'
  const doneCount = we.sets.filter((s) => s.done).length

  const patchSet = (id: string, patch: Partial<SetEntry>) =>
    onChange({ ...we, sets: we.sets.map((s) => (s.id === id ? { ...s, ...patch } : s)) })

  const toggleDone = (s: SetEntry, i: number) => {
    // Empty fields take the last session's value, else the set above.
    const p = prev[i] ?? we.sets[i - 1]
    const filled: Partial<SetEntry> = { done: !s.done }
    if (!s.done) {
      if (s.weight === undefined && p?.weight !== undefined) filled.weight = p.weight
      if (s.reps === undefined && p?.reps !== undefined) filled.reps = p.reps
      if (s.duration === undefined && p?.duration !== undefined) filled.duration = p.duration
      if (s.distance === undefined && p?.distance !== undefined) filled.distance = p.distance
      if (log === 'weight' && (filled.reps ?? s.reps) === undefined) return
      if ((log === 'bodyweight' || log === 'reps') && (filled.reps ?? s.reps) === undefined) return
      if (log === 'duration' && (filled.duration ?? s.duration) === undefined) return
      if (log === 'distance' && (filled.distance ?? s.distance) === undefined) return
    }
    patchSet(s.id, filled)
    if (!s.done) {
      navigator.vibrate?.(15)
      onSetDone?.({ ...s, ...filled })
    }
  }

  const addSet = () => {
    const last = we.sets[we.sets.length - 1]
    onChange({ ...we, sets: [...we.sets, { ...newSet(last), kind: last?.kind === 'warmup' ? 'normal' : last?.kind ?? 'normal' }] })
  }

  let workingIndex = 0
  const menuSet = we.sets.find((s) => s.id === setMenuFor)
  const heaviest = Math.max(0, ...we.sets.map((s) => s.weight ?? 0))

  const cols =
    log === 'weight'
      ? [unit, 'Reps']
      : log === 'bodyweight'
        ? [`+${unit}`, 'Reps']
        : log === 'reps'
          ? ['Reps']
          : log === 'duration'
            ? ['Time']
            : ['km', 'Time']

  return (
    <div className="card exercise-card" style={supersetColor ? { boxShadow: `inset 3px 0 0 ${supersetColor}` } : undefined}>
      <div className="row" style={{ marginBottom: 10 }}>
        {ex ? (
          <button onClick={() => setHowTo(true)} aria-label="How to do it" style={{ position: 'relative' }}>
            <ExerciseAvatar ex={ex} size={38} />
            <span className="avatar-play">
              <Icon name="play" size={9} fill="currentColor" stroke={0} />
            </span>
          </button>
        ) : null}
        <button className="grow" style={{ textAlign: 'left' }} onClick={() => ex && push({ name: 'exercise', id: ex.id })}>
          <div className="bold ellipsis" style={{ color: 'var(--accent)' }}>
            {ex?.name ?? 'Unknown exercise'}
          </div>
          <div className="tiny muted">
            {supersetColor && <span style={{ color: supersetColor, fontWeight: 700 }}>Superset · </span>}
            Rest {fmtClock(we.restSeconds ?? settings.restSeconds)}
          </div>
        </button>
        {mode === 'live' && we.sets.length > 0 && (
          <span className={`sets-badge ${doneCount === we.sets.length ? 'all' : ''}`}>
            {doneCount === we.sets.length ? <Icon name="check" size={13} stroke={3.2} /> : null}
            {doneCount}/{we.sets.length}
          </span>
        )}
        <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Exercise options">
          <Icon name="more" size={26} stroke={3} />
        </button>
      </div>

      {showNotes && (
        <textarea
          className="input"
          style={{ minHeight: 44, marginBottom: 10, fontSize: 14 }}
          placeholder="Notes"
          value={we.notes ?? ''}
          onChange={(e) => onChange({ ...we, notes: e.target.value })}
        />
      )}

      <div className={`set-grid head cols-${cols.length} ${showDone ? '' : 'no-done'}`}>
        <span>Set</span>
        <span>Previous</span>
        {cols.map((c) => (
          <span key={c}>{c.toUpperCase()}</span>
        ))}
        {showDone && (
          <span>
            <Icon name="check" size={16} />
          </span>
        )}
      </div>

      {we.sets.map((s, i) => {
        if (s.kind !== 'warmup') workingIndex++
        const p = prev[i]
        const label = KIND_LABEL[s.kind] || String(workingIndex)
        const ph = p ?? we.sets[i - 1]
        const wPh = ph?.weight !== undefined ? String(+toUnit(ph.weight, unit).toFixed(1)) : ''
        const rPh = ph?.reps !== undefined ? String(ph.reps) : ''
        return (
          <div key={s.id} className={`set-grid cols-${cols.length} ${s.done ? 'done' : ''} ${showDone ? '' : 'no-done'}`}>
            <button className="set-label" style={{ color: KIND_COLOR[s.kind] }} onClick={() => setSetMenuFor(s.id)}>
              {label}
              {s.rpe ? <sup>{s.rpe}</sup> : null}
            </button>
            <button
              className="prev ellipsis"
              onClick={() =>
                p &&
                patchSet(s.id, { weight: p.weight, reps: p.reps, duration: p.duration, distance: p.distance })
              }
            >
              {p ? fmtSet(ex, p, unit) : '—'}
            </button>
            {(log === 'weight' || log === 'bodyweight') && (
              <>
                <NumInput
                  value={s.weight === undefined ? undefined : +toUnit(s.weight, unit).toFixed(2)}
                  placeholder={wPh || (log === 'bodyweight' ? '0' : '')}
                  allowNegative={log === 'bodyweight'}
                  onChange={(v) => patchSet(s.id, { weight: v === undefined ? undefined : fromUnit(v, unit) })}
                />
                <NumInput integer value={s.reps} placeholder={rPh} onChange={(v) => patchSet(s.id, { reps: v })} />
              </>
            )}
            {log === 'reps' && <NumInput integer value={s.reps} placeholder={rPh} onChange={(v) => patchSet(s.id, { reps: v })} />}
            {log === 'duration' && (
              <TimeInput value={s.duration} placeholder={p?.duration ? fmtClock(p.duration) : '0:00'} onChange={(v) => patchSet(s.id, { duration: v })} />
            )}
            {log === 'distance' && (
              <>
                <NumInput value={s.distance} placeholder={p?.distance ? String(p.distance) : ''} onChange={(v) => patchSet(s.id, { distance: v })} />
                <TimeInput value={s.duration} placeholder={p?.duration ? fmtClock(p.duration) : '0:00'} onChange={(v) => patchSet(s.id, { duration: v })} />
              </>
            )}
            {showDone && (
              <button className={`check ${s.done ? 'on' : ''}`} onClick={() => toggleDone(s, i)} aria-label="Complete set">
                <Icon name="check" size={18} stroke={3} />
              </button>
            )}
          </div>
        )
      })}

      <button className="btn sm block" style={{ marginTop: 10 }} onClick={addSet}>
        <Icon name="plus" size={18} /> Add set
      </button>

      <Sheet open={menu} onClose={() => setMenu(false)}>
        <h3>{ex?.name}</h3>
        {ex && (
          <button className="menu-item" onClick={() => (setHowTo(true), setMenu(false))}>
            <Icon name="play" /> How to do it
          </button>
        )}
        <button className="menu-item" onClick={() => (setShowNotes(true), setMenu(false))}>
          <Icon name="note" /> Add note
        </button>
        <div className="menu-item" style={{ display: 'block' }}>
          <div className="row" style={{ marginBottom: 10 }}>
            <Icon name="timer" /> Rest timer
          </div>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {REST_OPTIONS.map((r) => (
              <button
                key={r}
                className={`chip ${(we.restSeconds ?? settings.restSeconds) === r ? 'on' : ''}`}
                onClick={() => onChange({ ...we, restSeconds: r })}
              >
                {r ? fmtClock(r) : 'Off'}
              </button>
            ))}
          </div>
        </div>
        {ex?.equipment === 'barbell' && heaviest > 0 && (
          <button className="menu-item" onClick={() => (setPlates(true), setMenu(false))}>
            <Icon name="layers" /> Plate calculator
          </button>
        )}
        <button className="menu-item" onClick={() => (onReplace(), setMenu(false))}>
          <Icon name="swap" /> Replace exercise
        </button>
        <button className="menu-item" onClick={() => (onSuperset(), setMenu(false))}>
          <Icon name="link" /> {we.supersetId ? 'Remove from superset' : 'Superset with next'}
        </button>
        {index > 0 && (
          <button className="menu-item" onClick={() => (onMove(-1), setMenu(false))}>
            <Icon name="upload" /> Move up
          </button>
        )}
        {index < total - 1 && (
          <button className="menu-item" onClick={() => (onMove(1), setMenu(false))}>
            <Icon name="download" /> Move down
          </button>
        )}
        <button className="menu-item danger" onClick={() => (onRemove(), setMenu(false))}>
          <Icon name="trash" /> Remove exercise
        </button>
      </Sheet>

      <Sheet open={!!menuSet} onClose={() => setSetMenuFor(null)}>
        {menuSet && (
          <>
            <h3>Set options</h3>
            <div className="grid-2" style={{ marginBottom: 14 }}>
              {(Object.keys(KIND_NAME) as SetKind[]).map((k) => (
                <button
                  key={k}
                  className={`chip ${menuSet.kind === k ? 'on' : ''}`}
                  style={{ height: 44, justifyContent: 'center' }}
                  onClick={() => {
                    patchSet(menuSet.id, { kind: k })
                    setSetMenuFor(null)
                  }}
                >
                  <b style={{ color: KIND_COLOR[k] }}>{KIND_LABEL[k] || '1'}</b> {KIND_NAME[k]}
                </button>
              ))}
            </div>
            {(log === 'weight' || log === 'bodyweight') && (
              <>
                <div className="small muted bold" style={{ marginBottom: 8 }}>
                  RPE (effort)
                </div>
                <div className="chips" style={{ flexWrap: 'wrap', marginBottom: 14 }}>
                  <button className={`chip ${!menuSet.rpe ? 'on' : ''}`} onClick={() => patchSet(menuSet.id, { rpe: undefined })}>
                    None
                  </button>
                  {RPE_OPTIONS.map((r) => (
                    <button key={r} className={`chip ${menuSet.rpe === r ? 'on' : ''}`} onClick={() => patchSet(menuSet.id, { rpe: r })}>
                      {r}
                    </button>
                  ))}
                </div>
              </>
            )}
            <button
              className="menu-item danger"
              onClick={() => {
                onChange({ ...we, sets: we.sets.filter((s) => s.id !== menuSet.id) })
                setSetMenuFor(null)
              }}
            >
              <Icon name="trash" /> Delete set
            </button>
          </>
        )}
      </Sheet>

      <Sheet open={howTo} onClose={() => setHowTo(false)}>
        {ex && howTo && (
          <>
            <h3>{ex.name}</h3>
            <FormGuide ex={ex} compact />
          </>
        )}
      </Sheet>

      <Sheet open={plates} onClose={() => setPlates(false)}>
        <h3>Plates for {fmtWeight(heaviest, unit)}</h3>
        <p className="small muted" style={{ marginBottom: 12 }}>
          Per side, with a {unit === 'kg' ? '20 kg' : '45 lb'} bar.
        </p>
        <div className="row" style={{ flexWrap: 'wrap', gap: 8 }}>
          {platesFor(heaviest, unit === 'kg' ? 20 : fromUnit(45, 'lb'), unit).map((p, i) => (
            <div
              key={i}
              className="center bold"
              style={{
                width: 44 + p,
                height: 44 + p * 1.2,
                borderRadius: 8,
                display: 'grid',
                placeItems: 'center',
                background: 'var(--card-2)',
                border: '2px solid var(--accent)',
              }}
            >
              {p}
            </div>
          ))}
        </div>
      </Sheet>
    </div>
  )
}
