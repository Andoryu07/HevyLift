import { useMemo, useState } from 'react'
import { ALL_MUSCLES, EQUIPMENT_LABELS, MUSCLE_LABELS } from '../data/exercises'
import { POSES, poseFor } from '../data/exerciseIcons'
import { groupOfMuscle } from '../data/muscleGroups'
import { Pictogram } from './Pictogram'
import { push } from '../lib/nav'
import { isAvailable } from '../data/gym'
import { allExercises, useActiveGym, useStore } from '../lib/store'
import type { Equipment, Exercise, Muscle } from '../types'
import { Icon } from './Icon'
import { Sheet } from './ui'

export function ExerciseAvatar({ ex, size = 40 }: { ex: Exercise; size?: number }) {
  const g = groupOfMuscle(ex.primary[0])
  return (
    <div
      className="ex-avatar"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: `linear-gradient(145deg, ${g.color}, ${g.deep})`,
        boxShadow: `0 4px 14px ${g.color}33, inset 0 1px 0 rgba(255,255,255,0.25)`,
      }}
    >
      <Pictogram shapes={POSES[poseFor(ex)]} size={size * 0.78} color="#fff" />
    </div>
  )
}

export function useExerciseSearch() {
  const custom = useStore((s) => s.customExercises)
  const workouts = useStore((s) => s.workouts)
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState<Muscle | null>(null)
  const [equipment, setEquipment] = useState<Equipment | null>(null)
  const gym = useActiveGym()
  const [gymOnly, setGymOnly] = useState(true)
  const gymSet = useMemo(() => (gym && gymOnly ? new Set(gym.equipment) : null), [gym, gymOnly])

  const usage = useMemo(() => {
    const count = new Map<string, number>()
    const last = new Map<string, number>()
    for (const w of workouts)
      for (const e of w.exercises) {
        count.set(e.exerciseId, (count.get(e.exerciseId) ?? 0) + 1)
        last.set(e.exerciseId, w.startedAt)
      }
    return { count, last }
  }, [workouts])

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const words = q.split(/\s+/).filter(Boolean)
    return allExercises()
      .filter((e) => (!muscle || e.primary.includes(muscle) || e.secondary.includes(muscle)) && (!equipment || e.equipment === equipment))
      .filter((e) => !gymSet || isAvailable(e, gymSet))
      .filter((e) => {
        const hay = `${e.name} ${e.primary.join(' ')} ${e.equipment} ${(e.aliases ?? []).join(' ')}`.toLowerCase().replace(/-/g, ' ')
        return words.every((w) => hay.includes(w.replace(/-/g, ' ')))
      })
      .sort((a, b) => a.name.localeCompare(b.name))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, muscle, equipment, custom, gymSet])

  const recent = useMemo(
    () =>
      [...usage.last.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([id]) => list.find((e) => e.id === id))
        .filter((e): e is Exercise => !!e),
    [usage, list],
  )

  return { query, setQuery, muscle, setMuscle, equipment, setEquipment, list, recent, usage, gym, gymOnly, setGymOnly }
}

export function ExerciseFilters({ s }: { s: ReturnType<typeof useExerciseSearch> }) {
  return (
    <div className="col" style={{ gap: 10 }}>
      {s.gym && (
        <button className={`gym-toggle ${s.gymOnly ? 'on' : ''}`} onClick={() => s.setGymOnly(!s.gymOnly)}>
          <Icon name="home" size={16} />
          <span className="grow ellipsis" style={{ textAlign: 'left' }}>
            {s.gymOnly ? `Only equipment at ${s.gym.name}` : `Showing all exercises`}
          </span>
          <span className={`switch ${s.gymOnly ? 'on' : ''}`} />
        </button>
      )}
      <div className="search">
        <Icon name="search" size={20} />
        <input className="input" placeholder="Search exercises" value={s.query} onChange={(e) => s.setQuery(e.target.value)} />
      </div>
      <div className="chips">
        <button className={`chip ${!s.muscle ? 'on' : ''}`} onClick={() => s.setMuscle(null)}>
          All muscles
        </button>
        {ALL_MUSCLES.map((m) => (
          <button key={m} className={`chip ${s.muscle === m ? 'on' : ''}`} onClick={() => s.setMuscle(s.muscle === m ? null : m)}>
            {MUSCLE_LABELS[m]}
          </button>
        ))}
      </div>
      <div className="chips">
        <button className={`chip ${!s.equipment ? 'on' : ''}`} onClick={() => s.setEquipment(null)}>
          All equipment
        </button>
        {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((e) => (
          <button key={e} className={`chip ${s.equipment === e ? 'on' : ''}`} onClick={() => s.setEquipment(s.equipment === e ? null : e)}>
            {EQUIPMENT_LABELS[e]}
          </button>
        ))}
      </div>
    </div>
  )
}

export function ExerciseRow({
  ex,
  selected,
  onClick,
  right,
}: {
  ex: Exercise
  selected?: boolean
  onClick: () => void
  right?: React.ReactNode
}) {
  return (
    <button className="list-item" onClick={onClick} style={selected ? { background: 'rgba(91,140,255,0.12)' } : undefined}>
      <ExerciseAvatar ex={ex} />
      <div className="grow">
        <div className="bold ellipsis">{ex.name}</div>
        <div className="small muted ellipsis">
          {ex.primary.map((m) => MUSCLE_LABELS[m]).join(', ')}
          {ex.custom ? ' · Custom' : ''}
        </div>
      </div>
      {selected ? (
        <span style={{ color: 'var(--accent)' }}>
          <Icon name="check" />
        </span>
      ) : (
        right
      )}
    </button>
  )
}

export function ExercisePicker({
  open,
  onClose,
  onPick,
  multi = true,
  title = 'Add exercises',
}: {
  open: boolean
  onClose: () => void
  onPick: (ids: string[]) => void
  multi?: boolean
  title?: string
}) {
  const s = useExerciseSearch()
  const [picked, setPicked] = useState<string[]>([])

  const toggle = (id: string) => {
    if (!multi) {
      onPick([id])
      onClose()
      return
    }
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  }

  const close = () => {
    setPicked([])
    onClose()
  }

  const showRecent = !s.query && !s.muscle && !s.equipment && s.recent.length > 0

  return (
    <Sheet open={open} onClose={close} full>
      <div className="topbar" style={{ padding: '10px 0', margin: '0 -4px' }}>
        <button className="icon-btn" onClick={close} aria-label="Close">
          <Icon name="x" />
        </button>
        <h2>{title}</h2>
        <button className="btn ghost sm" onClick={() => push({ name: 'customExercise' })}>
          New
        </button>
      </div>
      <ExerciseFilters s={s} />
      {showRecent && (
        <>
          <div className="section-title">Recent</div>
          <div className="list">
            {s.recent.map((ex) => (
              <ExerciseRow key={ex.id} ex={ex} selected={picked.includes(ex.id)} onClick={() => toggle(ex.id)} />
            ))}
          </div>
        </>
      )}
      <div className="section-title">
        {showRecent ? 'All exercises' : `${s.list.length} exercises`}
      </div>
      <div className="list" style={{ marginBottom: 90 }}>
        {s.list.map((ex) => (
          <ExerciseRow key={ex.id} ex={ex} selected={picked.includes(ex.id)} onClick={() => toggle(ex.id)} />
        ))}
        {!s.list.length && <div className="empty">No exercises match.</div>}
      </div>
      {multi && picked.length > 0 && (
        <div
          style={{
            position: 'sticky',
            bottom: 0,
            margin: '-80px -16px 0',
            padding: '24px 16px calc(var(--safe-bottom) + 14px)',
            background: 'linear-gradient(transparent, var(--bg-2) 30%)',
          }}
        >
          <button
            className="btn primary block"
            onClick={() => {
              onPick(picked)
              close()
            }}
          >
            Add {picked.length} exercise{picked.length > 1 ? 's' : ''}
          </button>
        </div>
      )}
    </Sheet>
  )
}
