import { useState } from 'react'
import { ExerciseFilters, ExerciseRow, useExerciseSearch } from '../components/ExercisePicker'
import { Page, TopBar, toast } from '../components/ui'
import { ALL_MUSCLES, EQUIPMENT_LABELS, MUSCLE_LABELS } from '../data/exercises'
import { uid } from '../lib/id'
import { POSES, type Pose } from '../data/exerciseIcons'
import { groupOfMuscle } from '../data/muscleGroups'
import { Pictogram } from '../components/Pictogram'
import { back, push } from '../lib/nav'
import { getExercise, saveCustomExercise } from '../lib/store'
import type { Equipment, Exercise, LogType, Muscle } from '../types'

export function Library() {
  const s = useExerciseSearch()
  return (
    <Page>
      <TopBar
        title="Exercises"
        right={
          <button className="btn ghost sm" onClick={() => push({ name: 'customExercise' })}>
            New
          </button>
        }
      />
      <div className="page-body">
        <ExerciseFilters s={s} />
        <div className="section-title">{s.list.length} exercises</div>
        <div className="list">
          {s.list.map((ex) => (
            <ExerciseRow
              key={ex.id}
              ex={ex}
              onClick={() => push({ name: 'exercise', id: ex.id })}
              right={<span className="small faint">{s.usage.count.get(ex.id) ?? ''}</span>}
            />
          ))}
        </div>
      </div>
    </Page>
  )
}

const LOG_TYPES: { value: LogType; label: string }[] = [
  { value: 'weight', label: 'Weight & reps' },
  { value: 'bodyweight', label: 'Bodyweight (+/- weight) & reps' },
  { value: 'reps', label: 'Reps only' },
  { value: 'duration', label: 'Duration' },
  { value: 'distance', label: 'Distance & time' },
]

export function CustomExerciseEditor({ id }: { id?: string }) {
  const existing = id ? getExercise(id) : undefined
  const [name, setName] = useState(existing?.name ?? '')
  const [equipment, setEquipment] = useState<Equipment>(existing?.equipment ?? 'barbell')
  const [log, setLog] = useState<LogType>(existing?.log ?? 'weight')
  const [primary, setPrimary] = useState<Muscle[]>(existing?.primary ?? [])
  const [secondary, setSecondary] = useState<Muscle[]>(existing?.secondary ?? [])
  const [icon, setIcon] = useState<string | undefined>(existing?.icon)

  const g = groupOfMuscle(primary[0])
  const toggle = (list: Muscle[], set: (m: Muscle[]) => void, m: Muscle) =>
    set(list.includes(m) ? list.filter((x) => x !== m) : [...list, m])

  const save = () => {
    const ex: Exercise = {
      id: existing?.id ?? `custom-${uid()}`,
      name: name.trim(),
      equipment,
      log,
      primary,
      secondary: secondary.filter((m) => !primary.includes(m)),
      region: primary.some((m) => ['quads', 'hamstrings', 'glutes', 'calves', 'adductors'].includes(m))
        ? 'lower'
        : primary.some((m) => ['abs', 'obliques'].includes(m))
          ? 'core'
          : 'upper',
      bwFactor: log === 'bodyweight' ? 1 : undefined,
      custom: true,
      icon,
    }
    saveCustomExercise(ex)
    toast(existing ? 'Exercise updated' : 'Exercise created')
    back()
  }

  return (
    <Page>
      <TopBar title={existing ? 'Edit exercise' : 'New exercise'} backIcon="x" />
      <div className="page-body col" style={{ gap: 18 }}>
        <div className="field">
          <label>Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Landmine Press" autoFocus />
        </div>
        <div className="field">
          <label>Icon</label>
          <div className="icon-grid">
            {(Object.keys(POSES) as Pose[]).map((k) => (
              <button
                key={k}
                className={`icon-pick ${icon === k ? 'on' : ''}`}
                style={icon === k ? { background: `linear-gradient(145deg, ${g.color}, ${g.deep})` } : undefined}
                onClick={() => setIcon(k)}
                aria-label={k}
              >
                <Pictogram shapes={POSES[k]} size={30} color={icon === k ? '#fff' : '#8d94a6'} />
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Equipment</label>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {(Object.keys(EQUIPMENT_LABELS) as Equipment[]).map((e) => (
              <button key={e} className={`chip ${equipment === e ? 'on' : ''}`} onClick={() => setEquipment(e)}>
                {EQUIPMENT_LABELS[e]}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Tracking</label>
          <select className="input" value={log} onChange={(e) => setLog(e.target.value as LogType)}>
            {LOG_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Primary muscles</label>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {ALL_MUSCLES.map((m) => (
              <button key={m} className={`chip ${primary.includes(m) ? 'on' : ''}`} onClick={() => toggle(primary, setPrimary, m)}>
                {MUSCLE_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>Secondary muscles</label>
          <div className="chips" style={{ flexWrap: 'wrap' }}>
            {ALL_MUSCLES.filter((m) => !primary.includes(m)).map((m) => (
              <button key={m} className={`chip ${secondary.includes(m) ? 'on' : ''}`} onClick={() => toggle(secondary, setSecondary, m)}>
                {MUSCLE_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
        <p className="small muted">Custom exercises are tracked with full history and records but don't count towards strength ranks.</p>
        <button className="btn primary block" disabled={!name.trim() || !primary.length} onClick={save}>
          Save
        </button>
      </div>
    </Page>
  )
}
