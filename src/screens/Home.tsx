import { useMemo } from 'react'
import { BodyMap } from '../components/BodyMap'
import { Icon } from '../components/Icon'
import { WorkoutCard } from '../components/WorkoutCard'
import { Empty } from '../components/ui'
import { startOfDay, startOfWeek, weekStreak } from '../lib/calc'
import { push, setTab } from '../lib/nav'
import { heat, muscleSets } from '../lib/stats'
import { useStore } from '../lib/store'
import { OverallCard, useRanks } from './Ranks'
import { beginWorkout } from './WorkoutTab'

function greeting(): string {
  const h = new Date().getHours()
  if (h < 5) return 'Late night'
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export function HomeTab() {
  const workouts = useStore((s) => s.workouts)
  const settings = useStore((s) => s.settings)
  const routines = useStore((s) => s.routines)
  const active = useStore((s) => s.active)
  const ranks = useRanks()

  const week = startOfWeek(Date.now())
  const thisWeek = workouts.filter((w) => w.startedAt >= week)
  const streak = weekStreak(workouts)
  const dayHas = new Set(thisWeek.map((w) => startOfDay(w.startedAt)))
  const today = startOfDay(Date.now())

  const recent = useMemo(() => {
    const since = Date.now() - 7 * 86400000
    const sets = muscleSets(workouts.filter((w) => w.startedAt >= since))
    const max = Math.max(...Object.values(sets))
    return Object.fromEntries(Object.entries(sets).map(([m, v]) => [m, heat(v, max)]).filter(([, c]) => c))
  }, [workouts])

  return (
    <>
      <div className="screen-title">
        <div>
          <div className="small muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1>
            {greeting()}
            {settings.name ? `, ${settings.name}` : ''}
          </h1>
        </div>
      </div>

      <div className="grid-2">
        <div className="card col" style={{ gap: 6 }}>
          <div className="row tiny muted bold" style={{ gap: 6 }}>
            <Icon name="flame" size={16} style={{ color: '#ff8a3d' }} /> STREAK
          </div>
          <div style={{ fontSize: 26, fontWeight: 900 }}>
            {streak} <span className="small muted">week{streak === 1 ? '' : 's'}</span>
          </div>
        </div>
        <div className="card col" style={{ gap: 6 }}>
          <div className="row tiny muted bold" style={{ gap: 6 }}>
            <Icon name="calendar" size={16} style={{ color: 'var(--accent)' }} /> THIS WEEK
          </div>
          <div style={{ fontSize: 26, fontWeight: 900 }}>
            {thisWeek.length}
            <span className="small muted">/{settings.weeklyGoal}</span>
          </div>
        </div>
      </div>

      <div className="card row" style={{ marginTop: 10, justifyContent: 'space-between' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
          const day = startOfDay(week + i * 86400000 + 3600000 * 12)
          const done = dayHas.has(day)
          return (
            <div key={i} className="col" style={{ alignItems: 'center', gap: 6 }}>
              <span className="tiny faint bold">{d}</span>
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  display: 'grid',
                  placeItems: 'center',
                  background: done ? 'var(--accent-grad)' : 'var(--card-2)',
                  outline: day === today ? '2px solid var(--accent)' : undefined,
                  outlineOffset: 2,
                }}
              >
                {done && <Icon name="check" size={16} stroke={3} />}
              </div>
            </div>
          )
        })}
      </div>

      <button style={{ display: 'block', width: '100%', textAlign: 'left', marginTop: 14 }} onClick={() => setTab('ranks')}>
        <OverallCard ranks={ranks} compact />
      </button>

      <div className="section-title">Quick start</div>
      <div className="col" style={{ gap: 10 }}>
        <button className="btn primary block" style={{ height: 54 }} onClick={() => (active ? push({ name: 'active' }) : beginWorkout())}>
          <Icon name={active ? 'play' : 'plus'} /> {active ? 'Resume workout' : 'Start empty workout'}
        </button>
        {routines.slice(0, 3).map((r) => (
          <button key={r.id} className="card clickable row" style={{ textAlign: 'left', padding: '12px 16px' }} onClick={() => beginWorkout(r)}>
            <Icon name="play" size={18} style={{ color: 'var(--accent)' }} />
            <div className="grow bold ellipsis">{r.name}</div>
            <span className="small muted">{r.exercises.length} exercises</span>
          </button>
        ))}
        {routines.length === 0 && (
          <button className="btn block" onClick={() => setTab('workout')}>
            Browse programs
          </button>
        )}
      </div>

      <div className="section-title">Last 7 days</div>
      <div className="card">
        {Object.keys(recent).length ? (
          <BodyMap fills={recent} height={240} />
        ) : (
          <Empty icon="body" title="No training this week">
            Muscles you train light up here.
          </Empty>
        )}
      </div>

      <div className="section-title">
        <span>Recent workouts</span>
        {workouts.length > 3 && (
          <button className="btn ghost sm" onClick={() => setTab('history')}>
            See all
          </button>
        )}
      </div>
      <div className="col" style={{ gap: 10 }}>
        {workouts.length === 0 && (
          <div className="card">
            <Empty icon="dumbbell" title="Your first workout awaits">
              Start a workout to begin climbing the ranks.
            </Empty>
          </div>
        )}
        {[...workouts]
          .reverse()
          .slice(0, 3)
          .map((w) => (
            <WorkoutCard key={w.id} w={w} />
          ))}
      </div>
    </>
  )
}
