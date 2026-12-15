import { useMemo, useState } from 'react'
import { BodyMap } from '../components/BodyMap'
import { ExerciseAvatar } from '../components/ExercisePicker'
import { Icon } from '../components/Icon'
import { RankBadge, RankLabel } from '../components/RankBadge'
import { Page, ProgressBar, Segmented, TopBar } from '../components/ui'
import { ALL_MUSCLES, MUSCLE_LABELS } from '../data/exercises'
import { fmtDate } from '../lib/calc'
import { fmtSet } from '../lib/format'
import { push } from '../lib/nav'
import { TIERS, computeRanks, levelFromXp, rankFromScore, scoreToValue, standardsFor, type Rank, type RankSummary } from '../lib/ranks'
import { toUnit } from '../lib/calc'
import { totalXp } from '../lib/stats'
import { allExercises, getExercise, useStore } from '../lib/store'
import type { Muscle } from '../types'

export function useRanks(): RankSummary {
  const workouts = useStore((s) => s.workouts)
  const sex = useStore((s) => s.settings.sex)
  const custom = useStore((s) => s.customExercises)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => computeRanks(workouts, getExercise, sex), [workouts, sex, custom])
}

export function rankFills(r: RankSummary): Partial<Record<Muscle, string>> {
  const out: Partial<Record<Muscle, string>> = {}
  for (const m of ALL_MUSCLES) if (r.muscles[m].rank.score > 0) out[m] = r.muscles[m].rank.tier.color
  return out
}

function RankProgress({ rank }: { rank: Rank }) {
  return <ProgressBar value={rank.progress} color={`linear-gradient(90deg, ${rank.tier.from}, ${rank.tier.to})`} />
}

export function tierBg(r: Rank): string {
  const c = r.score > 0 ? r.tier.color : '#5b8cff'
  return `radial-gradient(120% 110% at 100% 0%, ${c}40, transparent 60%), radial-gradient(90% 90% at 0% 100%, ${c}22, transparent 60%), linear-gradient(160deg, rgba(31,36,52,0.94), rgba(19,22,31,0.94))`
}

export function OverallCard({ ranks, compact = false }: { ranks: RankSummary; compact?: boolean }) {
  const workouts = useStore((s) => s.workouts)
  const lv = levelFromXp(totalXp(workouts))
  const r = ranks.overall
  return (
    <div className="card col" style={{ gap: 14, background: tierBg(r) }}>
      <div className="row" style={{ gap: 16 }}>
        <RankBadge rank={r} size={compact ? 76 : 96} />
        <div className="grow">
          <div className="tiny muted bold">OVERALL RANK</div>
          <div style={{ fontSize: compact ? 22 : 26, lineHeight: 1.15 }}>
            <RankLabel rank={r} />
          </div>
          <div className="small muted">
            {r.score > 0 ? `${r.points} strength points` : 'Finish a workout to get ranked'}
          </div>
        </div>
      </div>
      {r.score > 0 && <RankProgress rank={r} />}
      {!compact && (
        <div className="row small">
          <span className="badge" style={{ background: 'rgba(91,140,255,0.16)', color: '#b8ccff' }}>
            LVL {lv.level}
          </span>
          <div className="grow">
            <ProgressBar value={lv.into / lv.need} />
          </div>
          <span className="tiny muted">
            {lv.into}/{lv.need} XP
          </span>
        </div>
      )}
    </div>
  )
}

export function RanksTab() {
  const ranks = useRanks()
  const [view, setView] = useState<'muscles' | 'exercises'>('muscles')
  const muscles = [...ALL_MUSCLES].sort((a, b) => ranks.muscles[b].rank.score - ranks.muscles[a].rank.score)
  const exercises = [...ranks.exercises.values()].sort((a, b) => b.rank.score - a.rank.score)

  return (
    <>
      <div className="screen-title">
        <h1>Ranks</h1>
        <button className="icon-btn" onClick={() => push({ name: 'allRanks' })} aria-label="How ranks work">
          <Icon name="info" />
        </button>
      </div>

      <OverallCard ranks={ranks} />

      <div className="card" style={{ marginTop: 14, paddingBottom: 8 }}>
        <BodyMap fills={rankFills(ranks)} height={330} onSelect={(m) => push({ name: 'muscle', muscle: m })} />
        <div className="chips" style={{ justifyContent: 'center', marginTop: 8, flexWrap: 'wrap', rowGap: 6 }}>
          {TIERS.map((t) => (
            <span key={t.id} className="row tiny muted" style={{ gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 4, background: t.color }} />
              {t.name}
            </span>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 18 }}>
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'muscles', label: 'Muscles' },
            { value: 'exercises', label: `Exercises (${exercises.length})` },
          ]}
        />
      </div>

      <div className="list" style={{ marginTop: 12 }}>
        {view === 'muscles' &&
          muscles.map((m) => {
            const r = ranks.muscles[m].rank
            return (
              <button key={m} className="list-item" onClick={() => push({ name: 'muscle', muscle: m })}>
                <RankBadge rank={r} size={44} />
                <div className="grow col" style={{ gap: 5 }}>
                  <div className="row">
                    <span className="bold grow">{MUSCLE_LABELS[m]}</span>
                    <RankLabel rank={r} small />
                  </div>
                  {r.score > 0 ? <RankProgress rank={r} /> : <span className="tiny faint">Train {MUSCLE_LABELS[m].toLowerCase()} to rank up</span>}
                </div>
              </button>
            )
          })}
        {view === 'exercises' &&
          (exercises.length ? (
            exercises.map((e) => {
              const ex = getExercise(e.exerciseId)!
              return (
                <button key={e.exerciseId} className="list-item" onClick={() => push({ name: 'exercise', id: e.exerciseId })}>
                  <RankBadge rank={e.rank} size={44} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="bold ellipsis">{ex.name}</div>
                    <div className="small">
                      <RankLabel rank={e.rank} small /> <span className="muted">· {e.rank.points} pts</span>
                    </div>
                  </div>
                  <Icon name="chevron" size={18} className="faint" />
                </button>
              )
            })
          ) : (
            <div className="empty small">Log ranked exercises like bench press, squat or pull ups to see exercise ranks.</div>
          ))}
      </div>
    </>
  )
}

export function MuscleDetail({ muscle }: { muscle: Muscle }) {
  const ranks = useRanks()
  const unit = useStore((s) => s.settings.unit)
  const mr = ranks.muscles[muscle]
  const related = allExercises()
    .filter((e) => e.standard && (e.primary.includes(muscle) || e.secondary.includes(muscle)))
    .map((e) => ({ ex: e, r: ranks.exercises.get(e.id), primary: e.primary.includes(muscle) }))
    .sort((a, b) => (b.r?.rank.score ?? -1) - (a.r?.rank.score ?? -1) || Number(b.primary) - Number(a.primary))
  const from = mr.from ? ranks.exercises.get(mr.from) : undefined

  return (
    <Page>
      <TopBar title={MUSCLE_LABELS[muscle]} />
      <div className="page-body col" style={{ gap: 14 }}>
        <div className="card row" style={{ gap: 14, background: tierBg(mr.rank) }}>
          <div style={{ width: 130 }}>
            <BodyMap
              labels={false}
              height={150}
              fills={{ [muscle]: mr.rank.score > 0 ? mr.rank.tier.color : '#5b8cff' }}
              highlight={{ [muscle]: '#ffffff' }}
            />
          </div>
          <div className="col grow" style={{ gap: 8, alignItems: 'flex-start' }}>
            <RankBadge rank={mr.rank} size={64} />
            <div style={{ fontSize: 20 }}>
              <RankLabel rank={mr.rank} />
            </div>
            {mr.rank.score > 0 && <span className="small muted">{mr.rank.points} pts</span>}
          </div>
        </div>
        {mr.rank.score > 0 && <RankProgress rank={mr.rank} />}
        {from && (
          <div className="card small">
            Rank set by <b>{getExercise(from.exerciseId)?.name}</b>: {fmtSet(getExercise(from.exerciseId), from.bestSet, unit)} on{' '}
            {fmtDate(from.date)}
            {!getExercise(from.exerciseId)?.primary.includes(muscle) && <span className="muted"> (secondary muscle, counts 75%)</span>}
          </div>
        )}
        <div className="section-title" style={{ marginTop: 8 }}>
          Exercises
        </div>
        <div className="list">
          {related.map(({ ex, r, primary }) => (
            <button key={ex.id} className="list-item" onClick={() => push({ name: 'exercise', id: ex.id })}>
              <ExerciseAvatar ex={ex} size={38} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="bold ellipsis">{ex.name}</div>
                <div className="small muted">{primary ? 'Primary' : 'Secondary'}</div>
              </div>
              {r ? <RankBadge rank={r.rank} size={34} /> : <span className="tiny faint">Not ranked</span>}
            </button>
          ))}
        </div>
      </div>
    </Page>
  )
}

export function RanksInfo() {
  const ranks = useRanks()
  const settings = useStore((s) => s.settings)
  const counts = TIERS.map((_, i) => [...ranks.exercises.values()].filter((e) => e.rank.tierIndex === i).length)
  const big3 = (['squat', 'bench-press', 'deadlift'] as const).map((id) => {
    const ex = getExercise(id)!
    return { id, s: standardsFor(ex, settings.sex, settings.bodyweight)! }
  })
  const kg = (v: number) => Math.round(toUnit(v, settings.unit) / 2.5) * 2.5
  return (
    <Page>
      <TopBar title="How ranks work" />
      <div className="page-body col" style={{ gap: 14 }}>
        <p className="muted">
          Each ranked exercise compares your best set, as an estimated one-rep max (or reps for bodyweight moves), with strength standards
          for your sex and the bodyweight you had that day. Muscles take the rank of the best exercise that trains them, and your overall
          rank averages all muscles, so a balanced program climbs fastest.
        </p>
        <div className="card small col" style={{ gap: 8 }}>
          <div className="bold">Where the standards come from</div>
          <div className="muted">
            Squat, bench press and deadlift are calibrated on more than a million raw (unequipped) lifters aged 18+ from{' '}
            <b style={{ color: 'var(--text)' }}>OpenPowerlifting</b>, a public-domain archive of powerlifting meet results. Intermediate
            matches the weakest 5% of competitors at your bodyweight, Advanced the median competitor and Elite the top 10%.
          </div>
          <div className="muted">
            Other weighted exercises are scaled from the closest of those three lifts. Bodyweight and core exercises use simpler estimated
            standards.
          </div>
        </div>
        <div className="section-title" style={{ marginTop: 6 }}>
          1RM needed at {Math.round(toUnit(settings.bodyweight, settings.unit))} {settings.unit} · squat / bench / deadlift
        </div>
        <div className="list">
          {TIERS.map((t, i) => {
            const r = rankFromScore(i === TIERS.length - 1 ? t.min : t.min + 0.0001)
            const need = big3.map(({ s }) => kg(scoreToValue(t.min, s)))
            return (
              <div key={t.id} className="list-item">
                <RankBadge rank={{ ...r, division: i === TIERS.length - 1 ? '' : 'I' }} size={44} />
                <div className="grow">
                  <div className="bold" style={{ color: t.color }}>
                    {t.name}
                  </div>
                  <div className="small muted">{i === 0 ? 'Starting out' : `${need.join(' / ')} ${settings.unit}`}</div>
                </div>
                <span className="small muted">{counts[i] ? `${counts[i]} lifts` : ''}</span>
              </div>
            )
          })}
        </div>
        <p className="tiny faint">Every tier has three divisions: III → II → I. Olympian is the top.</p>
      </div>
    </Page>
  )
}
