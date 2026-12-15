import { useMemo } from 'react'
import { BodyMap } from '../components/BodyMap'
import { Icon } from '../components/Icon'
import { RankBadge, RankLabel } from '../components/RankBadge'
import { Page, ProgressBar, toast } from '../components/ui'
import { MUSCLE_LABELS } from '../data/exercises'
import { completedSets, fmtDuration, fmtNumber, toUnit, workoutVolume } from '../lib/calc'
import { back, replace } from '../lib/nav'
import { computeRanks, levelFromXp } from '../lib/ranks'
import { PR_LABEL, heat, muscleSets, totalXp } from '../lib/stats'
import { getExercise, routineFromWorkout, saveRoutine, useStore } from '../lib/store'
import type { Muscle } from '../types'

export function Summary({ id }: { id: string }) {
  const workouts = useStore((s) => s.workouts)
  const settings = useStore((s) => s.settings)
  const unit = settings.unit
  const w = workouts.find((x) => x.id === id)

  const data = useMemo(() => {
    if (!w) return null
    const others = workouts.filter((x) => x.id !== id)
    const before = computeRanks(others, getExercise, settings.sex)
    const after = computeRanks(workouts, getExercise, settings.sex)
    const muscleUps = (Object.keys(after.muscles) as Muscle[])
      .filter((m) => after.muscles[m].rank.label !== before.muscles[m].rank.label && after.muscles[m].rank.score > before.muscles[m].rank.score)
      .map((m) => ({ m, from: before.muscles[m].rank, to: after.muscles[m].rank }))
    const exerciseUps = [...after.exercises.values()]
      .filter((e) => {
        const b = before.exercises.get(e.exerciseId)
        return !b || b.rank.label !== e.rank.label
      })
      .filter((e) => w.exercises.some((we) => we.exerciseId === e.exerciseId))
      .map((e) => ({ id: e.exerciseId, from: before.exercises.get(e.exerciseId)?.rank, to: e.rank }))
    const xpAfter = totalXp(workouts)
    const lvBefore = levelFromXp(xpAfter - (w.xp ?? 0))
    const lvAfter = levelFromXp(xpAfter)
    return { before, after, muscleUps, exerciseUps, lvBefore, lvAfter, sets: muscleSets([w]) }
  }, [w, workouts, id, settings.sex])

  if (!w || !data) {
    return (
      <Page>
        <div className="empty">Workout not found.</div>
      </Page>
    )
  }

  const maxSets = Math.max(...Object.values(data.sets))
  const fills = Object.fromEntries(Object.entries(data.sets).map(([m, v]) => [m, heat(v, maxSets)]).filter(([, c]) => c))
  const overallUp = data.after.overall.label !== data.before.overall.label

  return (
    <Page>
      <div className="page-body col" style={{ gap: 14, paddingTop: 'calc(var(--safe-top) + 24px)' }}>
        <div className="center col" style={{ alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 44 }}>🏆</div>
          <h1 style={{ fontSize: 28, fontWeight: 900 }}>Workout complete!</h1>
          <p className="muted">{w.name}</p>
        </div>

        <div className="grid-3 card tight">
          <div className="stat center">
            <span className="value" style={{ fontSize: 18 }}>
              {fmtDuration(((w.endedAt ?? w.startedAt) - w.startedAt) / 1000)}
            </span>
            <span className="label">Duration</span>
          </div>
          <div className="stat center">
            <span className="value" style={{ fontSize: 18 }}>
              {fmtNumber(toUnit(workoutVolume(w, getExercise), unit))}
            </span>
            <span className="label">Volume ({unit})</span>
          </div>
          <div className="stat center">
            <span className="value" style={{ fontSize: 18 }}>
              {completedSets(w)}
            </span>
            <span className="label">Sets</span>
          </div>
        </div>

        <div className="card hero col" style={{ gap: 10 }}>
          <div className="row">
            <div className="grow">
              <div className="tiny muted bold">EXPERIENCE</div>
              <div style={{ fontSize: 22, fontWeight: 900 }} className="gradient-text">
                +{w.xp ?? 0} XP
              </div>
            </div>
            <div className="center">
              <div className="tiny muted bold">LEVEL</div>
              <div style={{ fontSize: 22, fontWeight: 900 }}>
                {data.lvAfter.level > data.lvBefore.level && <span className="small" style={{ color: 'var(--good)' }}>▲ </span>}
                {data.lvAfter.level}
              </div>
            </div>
          </div>
          <ProgressBar value={data.lvAfter.into / data.lvAfter.need} />
          <div className="tiny muted">
            {data.lvAfter.into} / {data.lvAfter.need} XP to level {data.lvAfter.level + 1}
          </div>
        </div>

        {(overallUp || data.muscleUps.length > 0 || data.exerciseUps.length > 0) && (
          <>
            <div className="section-title" style={{ marginTop: 8 }}>
              Rank ups
            </div>
            {overallUp && (
              <div className="card row" style={{ borderColor: data.after.overall.tier.color }}>
                <RankBadge rank={data.after.overall} size={56} />
                <div className="grow">
                  <div className="tiny muted bold">OVERALL RANK</div>
                  <div style={{ fontSize: 20 }}>
                    <RankLabel rank={data.after.overall} />
                  </div>
                </div>
              </div>
            )}
            <div className="list">
              {data.muscleUps.map(({ m, from, to }) => (
                <div key={m} className="list-item">
                  <RankBadge rank={to} size={40} />
                  <div className="grow">
                    <div className="bold">{MUSCLE_LABELS[m]}</div>
                    <div className="small muted">
                      {from.score > 0 ? from.label : 'Unranked'} → <RankLabel rank={to} small />
                    </div>
                  </div>
                </div>
              ))}
              {data.exerciseUps.map((e) => (
                <div key={e.id} className="list-item">
                  <RankBadge rank={e.to} size={40} />
                  <div className="grow">
                    <div className="bold ellipsis">{getExercise(e.id)?.name}</div>
                    <div className="small muted">
                      {e.from ? e.from.label : 'Unranked'} → <RankLabel rank={e.to} small />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {w.prs && w.prs.length > 0 && (
          <>
            <div className="section-title" style={{ marginTop: 8 }}>
              Personal records · {w.prs.length}
            </div>
            <div className="list">
              {w.prs.map((pr, i) => (
                <div key={i} className="list-item">
                  <span style={{ color: 'var(--warn)' }}>
                    <Icon name="medal" />
                  </span>
                  <div className="grow">
                    <div className="bold ellipsis">{getExercise(pr.exerciseId)?.name}</div>
                    <div className="small muted">{PR_LABEL[pr.kind]}</div>
                  </div>
                  <div className="bold">
                    {pr.kind === 'e1rm' || pr.kind === 'weight' || pr.kind === 'volume'
                      ? `${+toUnit(pr.value, unit).toFixed(1)} ${unit}`
                      : pr.kind === 'duration'
                        ? fmtDuration(pr.value)
                        : pr.kind === 'distance'
                          ? `${pr.value} km`
                          : pr.value}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="section-title" style={{ marginTop: 8 }}>
          Muscles worked
        </div>
        <div className="card">
          <BodyMap fills={fills} height={260} />
        </div>

        <div className="grid-2" style={{ marginTop: 8 }}>
          <button
            className="btn"
            onClick={() => {
              saveRoutine(routineFromWorkout(w))
              toast('Saved as routine')
            }}
          >
            <Icon name="copy" size={18} /> Save routine
          </button>
          <button className="btn" onClick={() => replace({ name: 'workout', id: w.id })}>
            <Icon name="note" size={18} /> Details
          </button>
        </div>
        <button className="btn primary block" onClick={back}>
          Done
        </button>
      </div>
    </Page>
  )
}
