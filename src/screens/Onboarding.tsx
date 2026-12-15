import { useState } from 'react'
import { Icon } from '../components/Icon'
import { RankBadge } from '../components/RankBadge'
import { Segmented } from '../components/ui'
import { fromUnit, toUnit } from '../lib/calc'
import { rankFromScore } from '../lib/ranks'
import { logBodyweight, setSettings, useStore } from '../lib/store'
import type { Sex, Unit } from '../types'

export function Onboarding() {
  const settings = useStore((s) => s.settings)
  const [step, setStep] = useState(0)
  const [name, setName] = useState(settings.name)
  const [sex, setSex] = useState<Sex>(settings.sex)
  const [unit, setUnit] = useState<Unit>(settings.unit)
  const [weight, setWeight] = useState(String(Math.round(toUnit(settings.bodyweight, settings.unit))))
  const [goal, setGoal] = useState(settings.weeklyGoal)

  const bw = parseFloat(weight.replace(',', '.'))
  const valid = bw > 20 && bw < 700

  const finish = () => {
    const kg = fromUnit(bw, unit)
    setSettings({ name: name.trim(), sex, unit, weeklyGoal: goal, onboarded: true })
    logBodyweight(kg)
  }

  return (
    <div className="screen" style={{ display: 'flex', flexDirection: 'column', paddingBottom: 32 }}>
      {step === 0 ? (
        <div className="col" style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18, textAlign: 'center' }}>
          <div className="row" style={{ gap: 4, marginBottom: 8 }}>
            {[1.2, 2.5, 3.6, 4.4, 5.6].map((s, i) => (
              <RankBadge key={i} rank={rankFromScore(s)} size={i === 2 ? 84 : 58} />
            ))}
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 900, letterSpacing: '-0.03em' }}>
            Hevy<span className="gradient-text">Lift</span>
          </h1>
          <p className="muted" style={{ maxWidth: 300 }}>
            Log every set, climb the strength ranks and watch your body map light up. Works fully offline.
          </p>
          <button className="btn primary block" style={{ marginTop: 20 }} onClick={() => setStep(1)}>
            Get started <Icon name="chevron" size={18} />
          </button>
        </div>
      ) : (
        <div className="col" style={{ gap: 18, flex: 1 }}>
          <div className="screen-title" style={{ marginBottom: 0 }}>
            <h1>About you</h1>
          </div>
          <p className="muted small" style={{ marginTop: -8 }}>
            Ranks compare your lifts to strength standards for your bodyweight and sex. You can change this later.
          </p>
          <div className="field">
            <label>Name</label>
            <input className="input" value={name} placeholder="Your name" onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>Sex (for strength standards)</label>
            <Segmented
              value={sex}
              onChange={setSex}
              options={[
                { value: 'male', label: 'Male' },
                { value: 'female', label: 'Female' },
              ]}
            />
          </div>
          <div className="field">
            <label>Units</label>
            <Segmented
              value={unit}
              onChange={(u) => {
                if (valid) setWeight(String(Math.round(toUnit(fromUnit(bw, unit), u))))
                setUnit(u)
              }}
              options={[
                { value: 'kg', label: 'kg' },
                { value: 'lb', label: 'lb' },
              ]}
            />
          </div>
          <div className="field">
            <label>Bodyweight ({unit})</label>
            <input className="input" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
          </div>
          <div className="field">
            <label>Weekly goal: {goal} workouts</label>
            <Segmented
              value={goal}
              onChange={setGoal}
              options={[2, 3, 4, 5, 6].map((n) => ({ value: n, label: String(n) }))}
            />
          </div>
          <div style={{ flex: 1 }} />
          <button className="btn primary block" disabled={!valid} onClick={finish}>
            Start lifting
          </button>
        </div>
      )}
    </div>
  )
}
