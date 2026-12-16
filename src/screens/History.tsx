import { useMemo, useState } from 'react'
import { BarChart, DonutChart } from '../components/Chart'
import { GROUPS, GROUP_OF } from '../data/muscleGroups'
import { muscleSets } from '../lib/stats'
import type { Muscle } from '../types'
import { Icon } from '../components/Icon'
import { WorkoutCard } from '../components/WorkoutCard'
import { Empty, Segmented } from '../components/ui'
import { startOfDay, startOfWeek, toUnit, workoutVolume } from '../lib/calc'
import { getExercise, useStore } from '../lib/store'
import { push } from '../lib/nav'

const WEEK = 7 * 86400000

function Calendar({ days, onPick, selected }: { days: Set<number>; onPick: (d: number | null) => void; selected: number | null }) {
  const [month, setMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1).getTime()
  })
  const first = new Date(month)
  const offset = (first.getDay() + 6) % 7
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const today = startOfDay(Date.now())
  const cells: (number | null)[] = [...Array(offset).fill(null)]
  for (let i = 1; i <= count; i++) cells.push(new Date(first.getFullYear(), first.getMonth(), i).getTime())
  const shift = (n: number) => setMonth(new Date(first.getFullYear(), first.getMonth() + n, 1).getTime())
  const inMonth = cells.filter((c) => c && days.has(c)).length

  return (
    <div className="card">
      <div className="row" style={{ marginBottom: 10 }}>
        <button className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
          <Icon name="back" size={18} />
        </button>
        <div className="grow center">
          <div className="bold">{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</div>
          <div className="tiny muted">
            {inMonth} workout{inMonth === 1 ? '' : 's'}
          </div>
        </div>
        <button className="icon-btn" onClick={() => shift(1)} aria-label="Next month">
          <Icon name="chevron" size={18} />
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
          <div key={i} className="tiny faint bold" style={{ paddingBottom: 4 }}>
            {d}
          </div>
        ))}
        {cells.map((c, i) =>
          c === null ? (
            <div key={i} />
          ) : (
            <button
              key={i}
              onClick={() => onPick(days.has(c) ? (selected === c ? null : c) : null)}
              style={{
                aspectRatio: '1',
                borderRadius: 10,
                fontSize: 13,
                fontWeight: days.has(c) ? 800 : 500,
                background: days.has(c) ? (selected === c ? 'var(--accent-2)' : 'var(--accent-grad)') : 'transparent',
                color: days.has(c) ? 'white' : c > today ? 'var(--faint)' : 'var(--muted)',
                outline: c === today ? '1.5px solid var(--accent)' : undefined,
              }}
            >
              {new Date(c).getDate()}
            </button>
          ),
        )}
      </div>
    </div>
  )
}

export function HistoryTab() {
  const workouts = useStore((s) => s.workouts)
  const unit = useStore((s) => s.settings.unit)
  const [day, setDay] = useState<number | null>(null)
  const [chart, setChart] = useState<'count' | 'volume'>('count')

  const days = useMemo(() => new Set(workouts.map((w) => startOfDay(w.startedAt))), [workouts])

  const weeks = useMemo(() => {
    const out: { label: string; value: number; highlight?: boolean }[] = []
    const thisWeek = startOfWeek(Date.now())
    for (let i = 11; i >= 0; i--) {
      const start = startOfWeek(thisWeek - i * WEEK + 12 * 3600000)
      const end = start + WEEK
      const ws = workouts.filter((w) => w.startedAt >= start && w.startedAt < end)
      out.push({
        label: new Date(start).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' }),
        value: chart === 'count' ? ws.length : Math.round(toUnit(ws.reduce((n, w) => n + workoutVolume(w, getExercise), 0), unit)),
        highlight: i === 0,
      })
    }
    return out
  }, [workouts, chart, unit])

  const list = [...workouts].reverse().filter((w) => day === null || startOfDay(w.startedAt) === day)
  const groups: { label: string; items: typeof list }[] = []
  for (const w of list) {
    const label = new Date(w.startedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    const g = groups[groups.length - 1]
    if (g?.label === label) g.items.push(w)
    else groups.push({ label, items: [w] })
  }

  return (
    <>
      <div className="screen-title">
        <h1>History</h1>
        <button className="btn sm" onClick={() => push({ name: 'import' })}>
          <Icon name="upload" size={16} /> Import
        </button>
      </div>
      {workouts.length === 0 ? (
        <div className="card">
          <Empty icon="calendar" title="No workouts yet">
            Finished workouts show up here. Already have a training log in your notes app?
          </Empty>
          <button className="btn primary block" onClick={() => push({ name: 'import' })}>
            <Icon name="upload" size={18} /> Import from notes
          </button>
        </div>
      ) : (
        <>
          <Calendar days={days} onPick={setDay} selected={day} />
          <div className="card col" style={{ marginTop: 12, gap: 12 }}>
            <Segmented
              value={chart}
              onChange={setChart}
              options={[
                { value: 'count', label: 'Workouts / week' },
                { value: 'volume', label: `Volume (${unit})` },
              ]}
            />
            <BarChart
              bars={weeks}
              color={chart === 'count' ? '#a56cff' : '#1fae74'}
              format={(v) => (chart === 'count' ? String(v) : `${v >= 10000 ? `${(v / 1000).toFixed(1)}k` : v}`)}
            />
          </div>
          <MuscleSplit />
          {day !== null && (
            <button className="chip on" style={{ marginTop: 14 }} onClick={() => setDay(null)}>
              {new Date(day).toLocaleDateString()} <Icon name="x" size={14} />
            </button>
          )}
          {groups.map((g) => (
            <div key={g.label}>
              <div className="section-title">
                {g.label} · {g.items.length}
              </div>
              <div className="col" style={{ gap: 10 }}>
                {g.items.map((w) => (
                  <WorkoutCard key={w.id} w={w} />
                ))}
              </div>
            </div>
          ))}
        </>
      )}
    </>
  )
}

function MuscleSplit() {
  const workouts = useStore((s) => s.workouts)
  const [days, setDays] = useState<30 | 90>(30)
  const slices = useMemo(() => {
    const since = Date.now() - days * 86400000
    const sets = muscleSets(workouts.filter((w) => w.startedAt >= since))
    const by: Record<string, number> = {}
    for (const [m, v] of Object.entries(sets)) by[GROUP_OF[m as Muscle]] = (by[GROUP_OF[m as Muscle]] ?? 0) + v
    return GROUPS.map((g) => ({ label: g.label, color: g.color, value: by[g.id] ?? 0 }))
  }, [workouts, days])
  const total = Math.round(slices.reduce((n, s) => n + s.value, 0))
  return (
    <div className="card col" style={{ marginTop: 12, gap: 14 }}>
      <div className="row">
        <div className="grow">
          <div className="bold">Muscle split</div>
          <div className="tiny muted">Working sets by muscle group</div>
        </div>
        <div className="segmented" style={{ width: 120 }}>
          {([30, 90] as const).map((d) => (
            <button key={d} className={days === d ? 'on' : ''} style={{ height: 30, fontSize: 12 }} onClick={() => setDays(d)}>
              {d}d
            </button>
          ))}
        </div>
      </div>
      <DonutChart slices={slices} center={total} sub="sets" />
    </div>
  )
}
