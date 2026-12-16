import { useMemo } from 'react'
import { BodyMap } from '../components/BodyMap'
import { Icon } from '../components/Icon'
import { WorkoutCard } from '../components/WorkoutCard'
import { Ring } from '../components/Chart'
import { Empty, StatTile } from '../components/ui'
import { startOfDay, startOfWeek, weekStreak } from '../lib/calc'
import { push, setTab } from '../lib/nav'
import { heat, muscleSets, totalXp } from '../lib/stats'
import { levelFromXp } from '../lib/ranks'
import { getExercise, useStore } from '../lib/store'
import { ExerciseAvatar } from '../components/ExercisePicker'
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
  const lv = levelFromXp(totalXp(workouts))

  const week = startOfWeek(Date.now())
  const thisWeek = workouts.filter((w) => w.startedAt >= week)
  const streak = weekStreak(workouts)
  const dayHas = new Set(thisWeek.map((w) => startOfDay(w.startedAt)))
  const today = startOfDay(Date.now())

  /** The routine done longest ago (or never) comes up next. */
  const upNext = useMemo(() => {
    if (!routines.length) return null
    const last = new Map<string, number>()
    for (const w of workouts) if (w.routineId) last.set(w.routineId, w.startedAt)
    return [...routines].sort((a, b) => (last.get(a.id) ?? 0) - (last.get(b.id) ?? 0))[0]
  }, [routines, workouts])

  const recent = useMemo(() => {
    const since = Date.now() - 7 * 86400000
    const sets = muscleSets(workouts.filter((w) => w.startedAt >= since))
    const max = Math.max(...Object.values(sets))
    return Object.fromEntries(
      Object.entries(sets)
        .map(([m, v]) => [m, heat(v, max)])
        .filter(([, c]) => c),
    )
  }, [workouts])

  return (
    <>
      <div className="home-header">
        <button onClick={() => setTab('profile')} aria-label="Profile">
          <Ring value={lv.into / lv.need} size={54} stroke={4} from="#4f7dff" to="#a56cff">
            <div className="avatar">{(settings.name || 'L')[0].toUpperCase()}</div>
          </Ring>
        </button>
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="small muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1 className="home-greet ellipsis">
            {greeting()}
            {settings.name ? `, ${settings.name}` : ''}
          </h1>
        </div>
        {streak > 0 && (
          <span className="streak-chip" title="Week streak">
            <Icon name="flame" size={16} /> {streak}
          </span>
        )}
      </div>

      <div className="card hero col" style={{ gap: 14 }}>
        <div className="row" style={{ gap: 16 }}>
          <Ring value={thisWeek.length / settings.weeklyGoal} size={88} stroke={9}>
            <div className="center">
              <div style={{ fontSize: 24, fontWeight: 900, lineHeight: 1 }}>{thisWeek.length}</div>
              <div className="tiny muted">of {settings.weeklyGoal}</div>
            </div>
          </Ring>
          <div className="grow">
            <div className="tiny muted bold">WEEKLY GOAL</div>
            <div className="bold" style={{ fontSize: 17 }}>
              {thisWeek.length >= settings.weeklyGoal
                ? 'Goal reached 🎉'
                : `${settings.weeklyGoal - thisWeek.length} workout${settings.weeklyGoal - thisWeek.length > 1 ? 's' : ''} to go`}
            </div>
            <div className="small muted">{thisWeek.length} done this week</div>
          </div>
        </div>
        <div className="row" style={{ justifyContent: 'space-between', padding: '0 4px' }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => {
            const day = startOfDay(week + i * 86400000 + 3600000 * 12)
            const done = dayHas.has(day)
            return (
              <div key={i} className="col" style={{ alignItems: 'center', gap: 4 }}>
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    display: 'grid',
                    placeItems: 'center',
                    background: done ? 'linear-gradient(145deg, #4f7dff, #f0507a)' : 'var(--card-2)',
                    boxShadow: done ? '0 0 10px rgba(240,80,122,0.45)' : undefined,
                    outline: day === today ? '2px solid #8f56ff' : undefined,
                    outlineOffset: 2,
                  }}
                >
                  {done && <Icon name="check" size={13} stroke={3.4} />}
                </div>
                <span className="tiny faint bold" style={{ fontSize: 10 }}>
                  {d}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 10 }}>
        <StatTile icon="dumbbell" color="#4d8fff" label="Workouts logged" value={workouts.length} />
        <StatTile icon="star" color="#a56cff" label={`${lv.into} / ${lv.need} XP`} value={`Level ${lv.level}`} />
      </div>

      <button style={{ display: 'block', width: '100%', textAlign: 'left', marginTop: 14 }} onClick={() => setTab('ranks')}>
        <OverallCard ranks={ranks} compact />
      </button>

      <div className="section-title">Up next</div>
      {upNext ? (
        <div className="card upnext col" style={{ gap: 12 }}>
          <div className="row">
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="bold ellipsis" style={{ fontSize: 20 }}>
                {upNext.name}
              </div>
              <div className="small muted">
                {upNext.exercises.length} exercises · {upNext.exercises.reduce((n, e) => n + e.sets.length, 0)} sets · ~
                {Math.max(20, upNext.exercises.reduce((n, e) => n + e.sets.length, 0) * 3)} min
              </div>
            </div>
            <button className="play-fab" onClick={() => beginWorkout(upNext)} aria-label={`Start ${upNext.name}`}>
              <Icon name="play" size={22} fill="currentColor" stroke={0} />
            </button>
          </div>
          <div className="avatar-stack">
            {upNext.exercises.slice(0, 7).map((e) => {
              const ex = getExercise(e.exerciseId)
              return ex ? <ExerciseAvatar key={e.id} ex={ex} size={36} /> : null
            })}
            {upNext.exercises.length > 7 && <span className="more">+{upNext.exercises.length - 7}</span>}
          </div>
        </div>
      ) : (
        <button className="card clickable row" style={{ textAlign: 'left', width: '100%' }} onClick={() => setTab('workout')}>
          <span className="stat-icon" style={{ ['--tile' as string]: '#4d8fff', marginBottom: 0 }}>
            <Icon name="note" size={18} />
          </span>
          <div className="grow">
            <div className="bold">Pick a program</div>
            <div className="small muted">Full body, 5×5, push pull legs and more</div>
          </div>
          <Icon name="chevron" size={18} />
        </button>
      )}
      <button className="btn block" style={{ height: 52, marginTop: 10 }} onClick={() => (active ? push({ name: 'active' }) : beginWorkout())}>
        <Icon name={active ? 'play' : 'plus'} /> {active ? 'Resume workout' : 'Start empty workout'}
      </button>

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
