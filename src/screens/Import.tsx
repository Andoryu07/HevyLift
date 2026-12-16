import { useMemo, useRef, useState } from 'react'
import { ExerciseAvatar, ExercisePicker } from '../components/ExercisePicker'
import { Icon } from '../components/Icon'
import { Page, Segmented, TopBar, toast } from '../components/ui'
import { fmtDate, startOfDay, toUnit } from '../lib/calc'
import { uid } from '../lib/id'
import { matchExercise, normalizeName, parseWorkoutText, type ParsedSet, type SetOrder } from '../lib/importText'
import { setTab } from '../lib/nav'
import { allExercises, bodyweightAt, getExercise, importWorkouts, saveCustomExercise, useStore } from '../lib/store'
import type { Exercise, SetEntry, Unit, Workout } from '../types'

const EXAMPLE = `15.12. Push day
Bench press
8x80, 8x80, 6x85
Incline DB press 3x10x26
Lateral raises 15x10 15x10 12x10
Dips 12 10 8

16.12.
Squat 5x100 5x100 5x105
Deadlift 140kg x 5
Pull ups 10, 8, 6
Plank 1:30`

function toInputDate(d: Date): string {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}

function fromInputDate(s: string): Date | null {
  const [y, m, d] = s.split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d, 18, 0, 0)
}

/** Turns parsed numbers into sets that fit how the exercise is logged. */
function toSets(ex: Exercise, sets: ParsedSet[]): SetEntry[] {
  const out: SetEntry[] = []
  for (const s of sets) {
    const base: SetEntry = { id: uid(), kind: s.warmup ? 'warmup' : 'normal', done: true }
    switch (ex.log) {
      case 'weight':
        if (s.reps) out.push({ ...base, reps: s.reps, weight: s.weight ?? 0 })
        break
      case 'bodyweight':
        if (s.reps) out.push({ ...base, reps: s.reps, weight: s.weight || undefined })
        break
      case 'reps':
        if (s.reps) out.push({ ...base, reps: s.reps })
        break
      case 'duration':
        if (s.duration) out.push({ ...base, duration: s.duration })
        else if (s.reps) out.push({ ...base, duration: s.reps })
        break
      case 'distance':
        if (s.duration) out.push({ ...base, duration: s.duration })
        break
    }
  }
  return out
}

function fmtParsed(s: ParsedSet, unit: Unit): string {
  if (s.duration) return `${Math.floor(s.duration / 60)}:${String(s.duration % 60).padStart(2, '0')}`
  if (s.weight) return `${s.reps ?? '?'} × ${+toUnit(s.weight, unit).toFixed(1)}`
  return `${s.reps ?? '?'} reps`
}

export function ImportScreen() {
  const settings = useStore((s) => s.settings)
  const workouts = useStore((s) => s.workouts)
  const aliases = useStore((s) => s.importAliases)
  const custom = useStore((s) => s.customExercises)
  const [text, setText] = useState('')
  const [order, setOrder] = useState<SetOrder>('auto')
  const [unit, setUnit] = useState<Unit>(settings.unit)
  const [fallbackDate, setFallbackDate] = useState(toInputDate(new Date()))
  const [choice, setChoice] = useState<Record<string, string | null>>({})
  const [dates, setDates] = useState<Record<number, string>>({})
  const [picking, setPicking] = useState<string | null>(null)
  const [showIgnored, setShowIgnored] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const parsed = useMemo(() => parseWorkoutText(text, unit, order), [text, unit, order])

  const usage = useMemo(() => {
    const m = new Map<string, number>()
    for (const w of workouts) for (const e of w.exercises) m.set(e.exerciseId, (m.get(e.exerciseId) ?? 0) + 1)
    return m
  }, [workouts])

  const resolved = useMemo(() => {
    const all = allExercises()
    return parsed.workouts.map((w, wi) =>
      w.exercises.map((e, ei) => {
        const key = `${wi}:${ei}`
        if (key in choice) return { key, exercise: choice[key] ? getExercise(choice[key]!) ?? null : null, score: 1, chosen: true }
        const m = matchExercise(e.raw, all, usage, aliases)
        return { key, exercise: m.exercise, score: m.score, chosen: false }
      }),
    )
    // custom exercises change the library
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parsed, choice, usage, aliases, custom])

  const workoutDate = (wi: number): Date => {
    if (dates[wi]) return fromInputDate(dates[wi]) ?? new Date()
    return parsed.workouts[wi].date ?? fromInputDate(fallbackDate) ?? new Date()
  }

  const daysWithWorkouts = useMemo(() => new Set(workouts.map((w) => startOfDay(w.startedAt))), [workouts])

  let matchedSets = 0
  let unmatched = 0
  parsed.workouts.forEach((w, wi) =>
    w.exercises.forEach((e, ei) => {
      if (resolved[wi]?.[ei]?.exercise) matchedSets += e.sets.length
      else unmatched++
    }),
  )

  const createCustom = (key: string, raw: string, sets: ParsedSet[]) => {
    const name = raw.replace(/\b\w/g, (c) => c.toUpperCase())
    const hasWeight = sets.some((s) => s.weight)
    const hasTime = sets.some((s) => s.duration)
    const ex: Exercise = {
      id: `custom-${uid()}`,
      name,
      equipment: 'other',
      log: hasTime ? 'duration' : hasWeight ? 'weight' : 'reps',
      primary: [],
      secondary: [],
      region: 'upper',
      custom: true,
    }
    saveCustomExercise(ex)
    setChoice((c) => ({ ...c, [key]: ex.id }))
    toast(`Created "${name}"`)
  }

  const doImport = () => {
    const list: Workout[] = []
    const learned: Record<string, string> = {}
    const perDay = new Map<number, number>()
    parsed.workouts.forEach((w, wi) => {
      const date = workoutDate(wi)
      const day = startOfDay(date.getTime())
      const n = perDay.get(day) ?? 0
      perDay.set(day, n + 1)
      const startedAt = date.getTime() + n * 2 * 3600000
      const exercises = w.exercises
        .map((e, ei) => {
          const r = resolved[wi][ei]
          if (!r.exercise) return null
          if (r.chosen) learned[normalizeName(e.raw)] = r.exercise.id
          const sets = toSets(r.exercise, e.sets)
          return sets.length ? { id: uid(), exerciseId: r.exercise.id, sets } : null
        })
        .filter((e): e is NonNullable<typeof e> => !!e)
      if (!exercises.length) return
      const setCount = exercises.reduce((s, e) => s + e.sets.length, 0)
      list.push({
        id: uid(),
        name: w.title || `Workout ${fmtDate(startedAt, { day: 'numeric', month: 'short' })}`,
        startedAt,
        endedAt: startedAt + Math.max(20, setCount * 3) * 60000,
        exercises,
        bodyweight: bodyweightAt(startedAt),
        notes: 'Imported from notes',
      })
    })
    if (!list.length) {
      toast('Nothing to import yet')
      return
    }
    importWorkouts(list, learned)
    toast(`Imported ${list.length} workout${list.length > 1 ? 's' : ''}`)
    // leaves the import page and switches tab in one history step
    setTab('history')
  }

  const readFile = async (f: File | undefined) => {
    if (!f) return
    setText(await f.text())
    if (fileRef.current) fileRef.current.value = ''
  }

  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText()
      if (t) setText(t)
    } catch {
      toast('Long-press the box and choose Paste')
    }
  }

  return (
    <Page>
      <TopBar title="Import from notes" />
      <div className="page-body col" style={{ gap: 14, paddingBottom: 120 }}>
        <div className="card col import-hero" style={{ gap: 10 }}>
          <div className="row" style={{ gap: 12 }}>
            <span className="stat-icon" style={{ ['--tile' as string]: '#a56cff', marginBottom: 0 }}>
              <Icon name="note" size={18} />
            </span>
            <div className="grow">
              <div className="bold">Paste your workout notes</div>
              <div className="small muted">From Samsung Notes, Google Keep or any text. Write exercise names and sets like 8x80.</div>
            </div>
          </div>
          <textarea
            className="input mono"
            style={{ minHeight: 190 }}
            placeholder={EXAMPLE}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              setChoice({})
              setDates({})
            }}
          />
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button className="chip" onClick={paste}>
              <Icon name="copy" size={14} /> Paste
            </button>
            <button className="chip" onClick={() => fileRef.current?.click()}>
              <Icon name="upload" size={14} /> Open .txt
            </button>
            <button className="chip" onClick={() => setText(EXAMPLE)}>
              <Icon name="info" size={14} /> Example
            </button>
            {text && (
              <button className="chip" onClick={() => setText('')}>
                <Icon name="x" size={14} /> Clear
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept=".txt,text/plain" hidden onChange={(e) => readFile(e.target.files?.[0])} />
        </div>

        <div className="card col" style={{ gap: 12 }}>
          <div className="field">
            <label>Sets are written as</label>
            <Segmented
              value={order}
              onChange={setOrder}
              options={[
                { value: 'auto', label: 'Auto' },
                { value: 'reps-weight', label: 'reps × kg' },
                { value: 'weight-reps', label: 'kg × reps' },
              ]}
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label>Weights in</label>
              <Segmented
                value={unit}
                onChange={setUnit}
                options={[
                  { value: 'kg', label: 'kg' },
                  { value: 'lb', label: 'lb' },
                ]}
              />
            </div>
            <div className="field">
              <label>Date if none written</label>
              <input className="input" type="date" value={fallbackDate} onChange={(e) => setFallbackDate(e.target.value)} style={{ height: 44 }} />
            </div>
          </div>
        </div>

        {parsed.workouts.length > 0 && (
          <div className="section-title" style={{ marginTop: 6 }}>
            Preview · {parsed.workouts.length} workout{parsed.workouts.length > 1 ? 's' : ''}
          </div>
        )}

        {parsed.workouts.map((w, wi) => {
          const date = workoutDate(wi)
          const dup = daysWithWorkouts.has(startOfDay(date.getTime()))
          return (
            <div key={wi} className="card col" style={{ gap: 10 }}>
              <div className="row" style={{ gap: 10 }}>
                <div className="grow">
                  <div className="bold">{w.title || `Workout ${wi + 1}`}</div>
                  {dup && <div className="tiny" style={{ color: 'var(--warn)' }}>You already have a workout on this day</div>}
                </div>
                <input
                  className="input"
                  type="date"
                  style={{ height: 36, width: 150, fontSize: 13 }}
                  value={toInputDate(date)}
                  onChange={(e) => setDates((d) => ({ ...d, [wi]: e.target.value }))}
                />
              </div>
              {w.exercises.map((e, ei) => {
                const r = resolved[wi][ei]
                const ex = r.exercise
                const weak = ex && !r.chosen && r.score < 0.7
                return (
                  <div key={ei} className={`import-row ${!ex ? 'missing' : weak ? 'weak' : ''}`}>
                    <div className="row" style={{ gap: 10 }}>
                      {ex ? (
                        <ExerciseAvatar ex={ex} size={34} />
                      ) : (
                        <span className="ex-avatar" style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255,181,71,0.15)', color: 'var(--warn)' }}>
                          <Icon name="info" size={18} />
                        </span>
                      )}
                      <div className="grow" style={{ minWidth: 0 }}>
                        <div className="bold ellipsis small">{ex ? ex.name : 'Not recognised'}</div>
                        <div className="tiny muted ellipsis">“{e.raw}”{weak ? ' · check this match' : ''}</div>
                      </div>
                      <button className="btn sm" onClick={() => setPicking(r.key)}>
                        {ex ? 'Change' : 'Choose'}
                      </button>
                    </div>
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                      {e.sets.map((s, si) => (
                        <span key={si} className={`set-chip ${s.warmup ? 'warm' : ''}`}>
                          {fmtParsed(s, unit)}
                        </span>
                      ))}
                    </div>
                    {!ex && (
                      <div className="row" style={{ gap: 8, marginTop: 8 }}>
                        <button className="btn sm ghost" onClick={() => createCustom(r.key, e.raw, e.sets)}>
                          <Icon name="plus" size={14} /> Create “{e.raw}”
                        </button>
                        <span className="tiny faint">or it will be skipped</span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )
        })}

        {text.trim() && parsed.workouts.length === 0 && (
          <div className="card small muted">No sets found yet. Write sets like “8x80”, “3x10x26” or “10, 8, 6” after an exercise name.</div>
        )}

        {parsed.ignored.length > 0 && (
          <div className="card small col" style={{ gap: 6 }}>
            <button className="row" style={{ justifyContent: 'space-between', width: '100%' }} onClick={() => setShowIgnored((s) => !s)}>
              <span className="muted">
                {parsed.ignored.length} line{parsed.ignored.length > 1 ? 's' : ''} skipped
              </span>
              <Icon name="down" size={16} />
            </button>
            {showIgnored &&
              parsed.ignored.map((l) => (
                <div key={l.line} className="tiny faint mono">
                  {l.line}: {l.text}
                </div>
              ))}
          </div>
        )}
      </div>

      {parsed.workouts.length > 0 && (
        <div className="gym-footer">
          <div className="grow">
            <div className="bold">
              {parsed.workouts.length} workout{parsed.workouts.length > 1 ? 's' : ''} · {matchedSets} sets
            </div>
            <div className="tiny muted">{unmatched ? `${unmatched} unrecognised exercise${unmatched > 1 ? 's' : ''} will be skipped` : 'Everything recognised'}</div>
          </div>
          <button className="btn primary" disabled={!matchedSets} onClick={doImport}>
            Import
          </button>
        </div>
      )}

      <ExercisePicker
        open={!!picking}
        multi={false}
        title="Which exercise is this?"
        onClose={() => setPicking(null)}
        onPick={(ids) => picking && setChoice((c) => ({ ...c, [picking]: ids[0] }))}
      />
    </Page>
  )
}
