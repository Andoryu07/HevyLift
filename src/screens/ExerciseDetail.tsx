import { useMemo, useState } from 'react'
import { BodyMap } from '../components/BodyMap'
import { LineChart, type Point } from '../components/Chart'
import { Icon } from '../components/Icon'
import { RankBadge, RankLabel } from '../components/RankBadge'
import { Page, ProgressBar, Segmented, TopBar, confirmDialog } from '../components/ui'
import { EQUIPMENT_LABELS, MUSCLE_LABELS } from '../data/exercises'
import { e1rm, fmtDate, fmtDuration, fmtNumber, setLoad, toUnit } from '../lib/calc'
import { back, push } from '../lib/nav'
import {
  computeRanks,
  nextRankScore,
  competitorPercentile,
  setValue,
  standardsFor,
  rankFromScore,
  scoreToValue,
} from '../lib/ranks'
import { deleteCustomExercise, getExercise, useStore } from '../lib/store'
import type { Exercise, SetEntry, Unit } from '../types'
import { fmtSet } from '../lib/format'
import { GYM_ITEM, isAvailable, requirementsFor } from '../data/gym'
import { useActiveGym } from '../lib/store'
import { EquipmentTile } from './Gyms'
import { tierBg } from './Ranks'
import { FormGuide } from '../components/FormGuide'

const METRIC_COLOR: Record<string, string> = {
  e1rm: '#4d8fff',
  weight: '#f0507a',
  volume: '#1fae74',
  reps: '#d98014',
  duration: '#15a8b0',
  distance: '#a56cff',
}

const COMPETITION_LIFTS = ['squat', 'bench-press', 'deadlift', 'sumo-deadlift']
const LEVEL_NOTES = ['', '', 'Weakest 5% of competitors', 'Median competitor', 'Top 10% of competitors']

const LEVEL_NAMES = ['Beginner', 'Novice', 'Intermediate', 'Advanced', 'Elite']

type Metric = 'e1rm' | 'weight' | 'volume' | 'reps' | 'duration' | 'distance'

function metricsFor(ex: Exercise): { id: Metric; label: string }[] {
  switch (ex.log) {
    case 'weight':
      return [
        { id: 'e1rm', label: 'Est. 1RM' },
        { id: 'weight', label: 'Heaviest' },
        { id: 'volume', label: 'Volume' },
      ]
    case 'bodyweight':
      return [
        { id: 'reps', label: 'Most reps' },
        { id: 'e1rm', label: 'Est. 1RM' },
        { id: 'volume', label: 'Volume' },
      ]
    case 'reps':
      return [{ id: 'reps', label: 'Most reps' }]
    case 'duration':
      return [{ id: 'duration', label: 'Longest' }]
    case 'distance':
      return [
        { id: 'distance', label: 'Distance' },
        { id: 'duration', label: 'Time' },
      ]
  }
}

function sessionValue(ex: Exercise, sets: SetEntry[], bw: number, m: Metric): number {
  let v = 0
  for (const s of sets) {
    if (!s.done || s.kind === 'warmup') continue
    const load = setLoad(ex, s, bw)
    switch (m) {
      case 'e1rm':
        v = Math.max(v, e1rm(load, s.reps ?? 0))
        break
      case 'weight':
        v = Math.max(v, s.weight ?? 0)
        break
      case 'volume':
        v += load * (s.reps ?? 0)
        break
      case 'reps':
        v = Math.max(v, s.reps ?? 0)
        break
      case 'duration':
        v = Math.max(v, s.duration ?? 0)
        break
      case 'distance':
        v = Math.max(v, s.distance ?? 0)
        break
    }
  }
  return v
}

function fmtMetric(v: number, m: Metric, unit: Unit): string {
  if (m === 'e1rm' || m === 'weight') return `${+toUnit(v, unit).toFixed(1)} ${unit}`
  if (m === 'volume') return `${fmtNumber(toUnit(v, unit))} ${unit}`
  if (m === 'duration') return fmtDuration(v)
  if (m === 'distance') return `${+v.toFixed(2)} km`
  return `${v} reps`
}

export function ExerciseDetail({ id }: { id: string }) {
  const ex = getExercise(id)
  const workouts = useStore((s) => s.workouts)
  const settings = useStore((s) => s.settings)
  const unit = settings.unit
  const metrics = ex ? metricsFor(ex) : []
  const [metric, setMetric] = useState<Metric>(metrics[0]?.id ?? 'e1rm')

  const history = useMemo(
    () =>
      workouts
        .map((w) => ({ w, sets: w.exercises.filter((e) => e.exerciseId === id).flatMap((e) => e.sets) }))
        .filter((h) => h.sets.length > 0),
    [workouts, id],
  )

  const ranks = useMemo(() => computeRanks(workouts, getExercise, settings.sex), [workouts, settings.sex])

  if (!ex) {
    return (
      <Page>
        <TopBar title="Exercise" />
        <div className="empty">This exercise no longer exists.</div>
      </Page>
    )
  }

  const er = ranks.exercises.get(ex.id)
  const rank = er?.rank ?? rankFromScore(0)
  const bw = settings.bodyweight
  const levels = standardsFor(ex, settings.sex, bw)
  const pct = er ? competitorPercentile(ex, setValue(ex, er.bestSet, er.bodyweight), er.bodyweight, settings.sex) : null

  const points: Point[] = history
    .map((h) => ({ x: h.w.startedAt, y: sessionValue(ex, h.sets, h.w.bodyweight, metric) }))
    .filter((p) => p.y > 0)
    .map((p) => ({ x: p.x, y: metric === 'distance' || metric === 'duration' || metric === 'reps' ? p.y : toUnit(p.y, unit) }))

  const records = metrics.map((m) => {
    let best = 0
    let when = 0
    for (const h of history) {
      const v = sessionValue(ex, h.sets, h.w.bodyweight, m.id)
      if (v > best) {
        best = v
        when = h.w.startedAt
      }
    }
    return { ...m, best, when }
  })

  /** Load or reps needed for a given strength score at today's bodyweight. */
  const targetFor = (score: number): string => {
    if (!levels || !ex.standard) return ''
    const v = scoreToValue(score, levels)
    if (levels.unit === 'reps') return `${Math.ceil(v)} reps`
    const kg = v
    const load = ex.log === 'bodyweight' ? kg - bw * (ex.bwFactor ?? 1) : kg
    if (ex.log === 'bodyweight') return `${load >= 0 ? '+' : ''}${+toUnit(load, unit).toFixed(1)} ${unit} 1RM`
    return `${+toUnit(load, unit).toFixed(1)} ${unit} 1RM`
  }

  const next = nextRankScore(rank.score)

  return (
    <Page>
      <TopBar
        title={ex.name}
        right={
          ex.custom ? (
            <button className="icon-btn" onClick={() => push({ name: 'customExercise', id: ex.id })} aria-label="Edit">
              <Icon name="edit" />
            </button>
          ) : undefined
        }
      />
      <div className="page-body col" style={{ gap: 14 }}>
        <div className="card row" style={{ alignItems: 'center' }}>
          <div style={{ width: 140 }}>
            <BodyMap
              height={150}
              labels={false}
              fills={Object.fromEntries([
                ...ex.secondary.map((m) => [m, 'rgba(91,140,255,0.45)']),
                ...ex.primary.map((m) => [m, '#5b8cff']),
              ])}
            />
          </div>
          <div className="col grow" style={{ gap: 8 }}>
            <div>
              <div className="tiny muted bold">PRIMARY</div>
              <div className="bold">{ex.primary.map((m) => MUSCLE_LABELS[m]).join(', ') || '—'}</div>
            </div>
            {ex.secondary.length > 0 && (
              <div>
                <div className="tiny muted bold">SECONDARY</div>
                <div className="small">{ex.secondary.map((m) => MUSCLE_LABELS[m]).join(', ')}</div>
              </div>
            )}
            <div>
              <div className="tiny muted bold">EQUIPMENT</div>
              <div className="small">{EQUIPMENT_LABELS[ex.equipment]}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <FormGuide ex={ex} />
        </div>

        <EquipmentNeeded ex={ex} />

        {levels && (
          <div className="card col" style={{ gap: 12, background: tierBg(rank) }}>
            <div className="row">
              <RankBadge rank={rank} size={72} />
              <div className="grow">
                <div className="tiny muted bold">EXERCISE RANK</div>
                <div style={{ fontSize: 22 }}>
                  <RankLabel rank={rank} />
                </div>
                {er ? (
                  <div className="small muted">
                    {pct !== null
                      ? `Stronger than ${pct < 1 ? '<1' : pct > 99 ? '99+' : Math.round(pct)}% of raw powerlifters at your bodyweight · `
                      : ''}
                    {rank.points} pts
                  </div>
                ) : (
                  <div className="small muted">Log a set to get ranked</div>
                )}
              </div>
            </div>
            {er && next !== null && (
              <>
                <ProgressBar value={rank.progress} color={`linear-gradient(90deg, ${rank.tier.from}, ${rank.tier.to})`} />
                <div className="small muted">
                  Best set: <b style={{ color: 'var(--text)' }}>{fmtSet(ex, er.bestSet, unit)}</b> · next rank at{' '}
                  <b style={{ color: 'var(--text)' }}>{targetFor(next)}</b>
                </div>
              </>
            )}
          </div>
        )}

        {levels && ex.standard && (
          <>
            <div className="section-title" style={{ marginTop: 10 }}>
              Strength standards · {fmtNumber(toUnit(bw, unit))} {unit} bodyweight
            </div>
            <div className="list">
              {LEVEL_NAMES.map((name, i) => {
                const r = rankFromScore(i + 1)
                const note = COMPETITION_LIFTS.includes(ex.id) ? LEVEL_NOTES[i] : ''
                return (
                  <div key={name} className="list-item" style={{ padding: '10px 14px' }}>
                    <RankBadge rank={r} size={30} />
                    <div className="grow">
                      <div className="bold small">{name}</div>
                      <div className="tiny muted">
                        {r.label}
                        {note && ` · ${note}`}
                      </div>
                    </div>
                    <div className="bold small">{targetFor(i + 1)}</div>
                  </div>
                )
              })}
            </div>
            <p className="tiny faint" style={{ margin: '0 4px' }}>
              {levels.base
                ? `Calibrated on raw powerlifting results from OpenPowerlifting (public domain)${
                    levels.base && !COMPETITION_LIFTS.includes(ex.id)
                      ? `, scaled from the ${levels.base === 'bench' ? 'bench press' : levels.base}`
                      : ''
                  }.`
                : 'Estimated standard; no competition data exists for this exercise.'}
            </p>
          </>
        )}

        <div className="section-title" style={{ marginTop: 10 }}>
          Progress
        </div>
        <div className="card col" style={{ gap: 12 }}>
          {metrics.length > 1 && (
            <Segmented value={metric} onChange={setMetric} options={metrics.map((m) => ({ value: m.id, label: m.label }))} />
          )}
          <LineChart
            points={points}
            color={METRIC_COLOR[metric]}
            format={(v) =>
              metric === 'duration'
                ? fmtDuration(v)
                : metric === 'distance'
                  ? `${v.toFixed(2)} km`
                  : metric === 'reps'
                    ? `${v} reps`
                    : `${+v.toFixed(1)} ${unit}`
            }
          />
        </div>

        <div className="section-title" style={{ marginTop: 10 }}>
          Personal records
        </div>
        <div className="grid-2">
          {records.map((r) => (
            <div key={r.id} className="card tight stat">
              <span className="label">{r.label}</span>
              <span className="value" style={{ fontSize: 18 }}>
                {r.best ? fmtMetric(r.best, r.id, unit) : '—'}
              </span>
              {r.when > 0 && <span className="tiny faint">{fmtDate(r.when)}</span>}
            </div>
          ))}
        </div>

        <div className="section-title" style={{ marginTop: 10 }}>
          History · {history.length} sessions
        </div>
        {history.length === 0 && <div className="empty small">You haven't logged this exercise yet.</div>}
        {[...history].reverse().slice(0, 50).map((h) => (
          <button key={h.w.id} className="card clickable" style={{ textAlign: 'left' }} onClick={() => push({ name: 'workout', id: h.w.id })}>
            <div className="row" style={{ marginBottom: 6 }}>
              <div className="bold grow">{h.w.name}</div>
              <div className="small muted">{fmtDate(h.w.startedAt)}</div>
            </div>
            {h.sets.map((s, i) => (
              <div key={s.id} className="row small" style={{ padding: '2px 0' }}>
                <span className="faint" style={{ width: 22 }}>
                  {s.kind === 'warmup' ? 'W' : i + 1}
                </span>
                <span>{fmtSet(ex, s, unit)}</span>
              </div>
            ))}
          </button>
        ))}

        {ex.custom && (
          <button
            className="btn danger block"
            style={{ marginTop: 20 }}
            onClick={async () => {
              if (await confirmDialog({ title: 'Delete exercise?', message: 'Logged history stays, but the exercise will show as unknown.', confirm: 'Delete', danger: true })) {
                deleteCustomExercise(ex.id)
                back()
              }
            }}
          >
            Delete custom exercise
          </button>
        )}
      </div>
    </Page>
  )
}

function EquipmentNeeded({ ex }: { ex: Exercise }) {
  const gym = useActiveGym()
  const req = requirementsFor(ex)
  const have = gym ? new Set(gym.equipment) : null
  const ok = !have || isAvailable(ex, have)
  return (
    <div className="card col" style={{ gap: 10 }}>
      <div className="row">
        <div className="tiny muted bold grow">EQUIPMENT NEEDED</div>
        {gym && (
          <span className="badge" style={ok ? { background: 'rgba(31,174,116,0.18)', color: '#5ee0a8' } : { background: 'rgba(255,93,108,0.16)', color: 'var(--bad)' }}>
            {ok ? `Available at ${gym.name}` : `Not at ${gym.name}`}
          </span>
        )}
      </div>
      {req.length === 0 ? (
        <div className="small muted">None – bodyweight only.</div>
      ) : (
        req.map((group, i) => (
          <div key={i} className="row" style={{ flexWrap: 'wrap', gap: 10 }}>
            {group.map((id, j) => {
              const item = GYM_ITEM[id]
              if (!item) return null
              const on = !have || have.has(id)
              return (
                <div key={id} className="row" style={{ gap: 8 }}>
                  {j > 0 && <span className="tiny faint">or</span>}
                  <EquipmentTile item={item} on={on} size={34} />
                  <span className="small" style={{ color: on ? 'var(--text)' : 'var(--faint)' }}>
                    {item.name}
                  </span>
                </div>
              )
            })}
          </div>
        ))
      )}
    </div>
  )
}
