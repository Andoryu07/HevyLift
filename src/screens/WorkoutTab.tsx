import { useState } from 'react'
import { Icon } from '../components/Icon'
import { Empty, Sheet, confirmDialog, toast } from '../components/ui'
import { PROGRAMS, type Program } from '../data/templates'
import { fmtDate } from '../lib/calc'
import { uid } from '../lib/id'
import { push } from '../lib/nav'
import { isAvailable } from '../data/gym'
import { deleteRoutine, getExercise, getState, saveRoutine, startWorkout, useActiveGym, useStore } from '../lib/store'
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

function copyRoutine(r: Routine, name = r.name): Routine {
  return {
    ...structuredClone(r),
    id: uid(),
    name,
    updatedAt: Date.now(),
    exercises: r.exercises.map((e) => ({ ...structuredClone(e), id: uid() })),
  }
}

function RoutineCard({ r, onMenu }: { r: Routine; onMenu: () => void }) {
  const gym = useActiveGym()
  const have = gym ? new Set(gym.equipment) : null
  const missing = have ? r.exercises.filter((e) => { const ex = getExercise(e.exerciseId); return ex && !isAvailable(ex, have) }).length : 0
  const lastDone = useStore((s) => {
    for (let i = s.workouts.length - 1; i >= 0; i--) if (s.workouts[i].routineId === r.id) return s.workouts[i].startedAt
    return 0
  })
  return (
    <div className="card col" style={{ gap: 10 }}>
      <div className="row">
        <div className="grow">
          <div className="bold" style={{ fontSize: 17 }}>
            {r.name}
          </div>
          <div className="small muted">
            {r.exercises.length} exercises · {r.exercises.reduce((n, e) => n + e.sets.length, 0)} sets
            {lastDone ? ` · last ${fmtDate(lastDone, { day: 'numeric', month: 'short' })}` : ''}
          </div>
        </div>
        <button className="icon-btn" onClick={onMenu} aria-label="Routine options">
          <Icon name="more" size={26} stroke={3} />
        </button>
      </div>
      {missing > 0 && gym && (
        <div className="small" style={{ color: 'var(--warn)' }}>
          ⚠ {missing} exercise{missing > 1 ? 's' : ''} need equipment not at {gym.name}
        </div>
      )}
      <div className="small muted" style={{ lineHeight: 1.5 }}>
        {r.exercises
          .map((e) => getExercise(e.exerciseId)?.name)
          .filter(Boolean)
          .join(' · ')}
      </div>
      <button className="btn primary block" onClick={() => beginWorkout(r)}>
        <Icon name="play" size={18} /> Start routine
      </button>
    </div>
  )
}

export function WorkoutTab() {
  const active = useStore((s) => s.active)
  const routines = useStore((s) => s.routines)
  const [menuFor, setMenuFor] = useState<Routine | null>(null)
  const [program, setProgram] = useState<Program | null>(null)

  const addProgram = (p: Program) => {
    for (const r of p.routines) saveRoutine(copyRoutine(r))
    toast(`Added ${p.routines.length} routines`)
    setProgram(null)
  }

  return (
    <>
      <div className="screen-title">
        <h1>Workout</h1>
        <button className="icon-btn" onClick={() => push({ name: 'library' })} aria-label="Exercise library">
          <Icon name="search" />
        </button>
      </div>

      <GymChip />

      <button className="btn primary block" style={{ height: 56 }} onClick={() => (active ? push({ name: 'active' }) : beginWorkout())}>
        <Icon name={active ? 'play' : 'plus'} /> {active ? 'Resume workout' : 'Start empty workout'}
      </button>

      <div className="section-title">
        <span>My routines</span>
        <button className="btn ghost sm" onClick={() => push({ name: 'routine' })}>
          <Icon name="plus" size={16} /> New
        </button>
      </div>
      {routines.length === 0 ? (
        <div className="card">
          <Empty icon="note" title="No routines yet">
            Create one, save a finished workout as a routine, or add a program below.
          </Empty>
        </div>
      ) : (
        <div className="col" style={{ gap: 12 }}>
          {routines.map((r) => (
            <RoutineCard key={r.id} r={r} onMenu={() => setMenuFor(r)} />
          ))}
        </div>
      )}

      <div className="section-title">Programs</div>
      <div className="col" style={{ gap: 10 }}>
        {PROGRAMS.map((p) => (
          <button key={p.id} className="card clickable row" style={{ textAlign: 'left' }} onClick={() => setProgram(p)}>
            <div className="grow">
              <div className="bold">{p.name}</div>
              <div className="small muted">
                {p.level} · {p.routines.length} routines
              </div>
            </div>
            <Icon name="chevron" size={18} />
          </button>
        ))}
      </div>

      <Sheet open={!!menuFor} onClose={() => setMenuFor(null)}>
        {menuFor && (
          <>
            <h3>{menuFor.name}</h3>
            <button className="menu-item" onClick={() => (setMenuFor(null), push({ name: 'routine', id: menuFor.id }))}>
              <Icon name="edit" /> Edit routine
            </button>
            <button
              className="menu-item"
              onClick={() => {
                saveRoutine(copyRoutine(menuFor, `${menuFor.name} (copy)`))
                setMenuFor(null)
              }}
            >
              <Icon name="copy" /> Duplicate
            </button>
            <button
              className="menu-item danger"
              onClick={async () => {
                const r = menuFor
                setMenuFor(null)
                if (await confirmDialog({ title: `Delete ${r.name}?`, confirm: 'Delete', danger: true })) deleteRoutine(r.id)
              }}
            >
              <Icon name="trash" /> Delete routine
            </button>
          </>
        )}
      </Sheet>

      <Sheet open={!!program} onClose={() => setProgram(null)}>
        {program && (
          <div className="col" style={{ gap: 12 }}>
            <h3 style={{ marginBottom: 0 }}>{program.name}</h3>
            <p className="muted small">{program.description}</p>
            {program.routines.map((r) => (
              <div key={r.id} className="card tight">
                <div className="bold">{r.name}</div>
                {r.exercises.map((e) => (
                  <div key={e.id} className="small muted">
                    {e.sets.length} × {getExercise(e.exerciseId)?.name}
                    {e.sets[0]?.reps ? ` · ${e.sets[0].reps} reps` : ''}
                  </div>
                ))}
              </div>
            ))}
            <button className="btn primary block" onClick={() => addProgram(program)}>
              Add to my routines
            </button>
          </div>
        )}
      </Sheet>
    </>
  )
}

function GymChip() {
  const gym = useActiveGym()
  return (
    <button className={`gym-toggle ${gym ? 'on' : ''}`} style={{ marginBottom: 12 }} onClick={() => push({ name: 'gyms' })}>
      <Icon name="home" size={16} />
      <span className="grow ellipsis" style={{ textAlign: 'left' }}>
        {gym ? `Training at ${gym.name} · ${gym.equipment.length} items` : 'Set up your gym to see only exercises you can do'}
      </span>
      <Icon name="chevron" size={16} />
    </button>
  )
}
