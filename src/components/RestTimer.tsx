import { useEffect, useRef } from 'react'
import { fmtClock } from '../lib/calc'
import { adjustRest, stopRest, useStore } from '../lib/store'
import { Icon } from './Icon'
import { useTick } from './ui'

let audio: AudioContext | null = null

function beep() {
  try {
    audio ??= new AudioContext()
    const t = audio.currentTime
    for (let i = 0; i < 3; i++) {
      const o = audio.createOscillator()
      const g = audio.createGain()
      o.frequency.value = i === 2 ? 1320 : 880
      g.gain.setValueAtTime(0.0001, t + i * 0.22)
      g.gain.exponentialRampToValueAtTime(0.3, t + i * 0.22 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.22 + 0.18)
      o.connect(g).connect(audio.destination)
      o.start(t + i * 0.22)
      o.stop(t + i * 0.22 + 0.2)
    }
  } catch {
    /* audio unavailable */
  }
}

/** Unlock audio on the first touch so the end-of-rest beep can play. */
export function primeAudio() {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume()
  } catch {
    /* ignore */
  }
}

/** Ends the rest period, wherever the user is in the app. */
export function RestWatcher() {
  const rest = useStore((s) => s.rest)
  const now = useTick(500, !!rest)
  const fired = useRef<number | null>(null)
  useEffect(() => {
    if (!rest) return
    if (now >= rest.endsAt && fired.current !== rest.endsAt) {
      fired.current = rest.endsAt
      beep()
      navigator.vibrate?.([200, 100, 200])
      stopRest()
    }
  }, [now, rest])
  return null
}

export function RestTimerBar() {
  const rest = useStore((s) => s.rest)
  const now = useTick(250, !!rest)
  if (!rest) return null
  const left = Math.max(0, (rest.endsAt - now) / 1000)
  return (
    <div className="rest-bar">
      <div className="fill" style={{ width: `${(left / rest.total) * 100}%` }} />
      <div className="row" style={{ position: 'relative' }}>
        <Icon name="timer" size={22} style={{ color: 'var(--accent)' }} />
        <div className="grow">
          <div className="tiny muted bold">REST</div>
          <div style={{ fontSize: 22, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{fmtClock(Math.ceil(left))}</div>
        </div>
        <button className="btn sm" onClick={() => adjustRest(-15)}>
          −15
        </button>
        <button className="btn sm" onClick={() => adjustRest(15)}>
          +15
        </button>
        <button className="btn sm primary" onClick={stopRest}>
          Skip
        </button>
      </div>
    </div>
  )
}
