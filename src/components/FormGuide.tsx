import { useMemo, useState } from 'react'
import { MUSCLE_LABELS } from '../data/exercises'
import { poseFor } from '../data/exerciseIcons'
import { animKeyFor, buildAnim, highlightSegments } from '../data/formAnimations'
import { FALLBACK_GUIDE, GUIDES } from '../data/formGuides'
import { groupOfMuscle } from '../data/muscleGroups'
import type { Exercise } from '../types'
import { FormAnimation } from './FormAnimation'
import { Icon } from './Icon'

/** Animated demonstration plus written steps and tips for an exercise. */
export function FormGuide({ ex, compact = false }: { ex: Exercise; compact?: boolean }) {
  const [playing, setPlaying] = useState(true)
  const [slow, setSlow] = useState(false)
  const { key, load } = animKeyFor(ex, poseFor(ex))
  const g = groupOfMuscle(ex.primary[0])
  const anim = useMemo(() => {
    const a = buildAnim(key, load)
    return slow ? { ...a, speed: (a.speed ?? 1.1) * 2.2, hold: (a.hold ?? 0.35) * 2 } : a
  }, [key, load, slow])
  const guide = GUIDES[key] ?? FALLBACK_GUIDE

  return (
    <div className="col" style={{ gap: 14 }}>
      <div className="form-stage" style={{ ['--glow' as string]: g.color }}>
        <FormAnimation anim={anim} highlight={highlightSegments(ex, g.color)} height={compact ? 210 : 250} playing={playing} />
        <div className="form-controls">
          <button className="chip" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>
            <Icon name={playing ? 'pause' : 'play'} size={14} /> {playing ? 'Pause' : 'Play'}
          </button>
          <button className={`chip ${slow ? 'on' : ''}`} onClick={() => setSlow((s) => !s)}>
            <Icon name="timer" size={14} /> Slow
          </button>
        </div>
        <div className="form-muscles">
          {ex.primary.map((m) => (
            <span key={m} className="badge" style={{ background: `${groupOfMuscle(m).color}33`, color: '#fff' }}>
              <span style={{ width: 7, height: 7, borderRadius: 4, background: groupOfMuscle(m).color }} />
              {MUSCLE_LABELS[m]}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="tiny muted bold" style={{ marginBottom: 8 }}>
          HOW TO DO IT
        </div>
        <ol className="form-steps">
          {guide.steps.map((s, i) => (
            <li key={i}>
              <span className="step-num" style={{ background: `linear-gradient(145deg, ${g.color}, ${g.deep})` }}>
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <div className="tiny muted bold" style={{ marginBottom: 8 }}>
          FORM TIPS
        </div>
        <ul className="form-tips">
          {guide.tips.map((t, i) => (
            <li key={i}>
              <Icon name="check" size={14} stroke={3} style={{ color: '#5ee0a8', flexShrink: 0, marginTop: 3 }} />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
