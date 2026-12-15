import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { blend, easeInOut, solve, type Joints, type Pose, type Vec } from '../lib/figure'

export type Segment = 'torso' | 'uArm' | 'fArm' | 'thigh' | 'shin'

/** Equipment drawn with the figure. Joint names refer to the solved pose. */
export type Prop =
  | { k: 'plate'; j: string; dx?: number; dy?: number; r?: number }
  | { k: 'db'; j: string; dx?: number; dy?: number }
  | { k: 'kb'; j: string }
  | { k: 'between'; a: string; b: string; ext?: number; w?: number }
  | { k: 'cable'; from: Vec; j: string }
  | { k: 'pulley'; at: Vec }
  | { k: 'line'; pts: Vec[]; w?: number; back?: boolean }
  | { k: 'rect'; x: number; y: number; w: number; h: number; back?: boolean }
  | { k: 'seg'; j: string; a: number; len: number; dx?: number; dy?: number; w?: number }
  | { k: 'box'; x: number; y: number; w: number; h: number }
  | { k: 'circle'; x: number; y: number; r: number }

export interface FormAnim {
  frames: Pose[]
  props?: Prop[]
  /** seconds per transition */
  speed?: number
  /** pause at each keyframe, seconds */
  hold?: number
  /** loop back to the first frame through the others (default) or jump */
  mode?: 'pingpong' | 'cycle'
  floor?: boolean
}

const W = { torso: 15, thigh: 12, shin: 9, foot: 6, uArm: 9, fArm: 7.5, neck: 6 }
const NEAR = '#e3e8f4'
const FAR = '#7b849a'
const FLOOR = 186

function line(a: Vec, b: Vec, color: string, w: number, key: string, glow?: string): ReactNode {
  return (
    <line
      key={key}
      x1={a[0]}
      y1={a[1]}
      x2={b[0]}
      y2={b[1]}
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      style={glow ? { filter: `drop-shadow(0 0 5px ${glow})` } : undefined}
    />
  )
}

function drawProp(p: Prop, j: Joints, i: number): ReactNode {
  const at = (name: string, dx = 0, dy = 0): Vec => {
    const v = j[name] ?? [0, 0]
    return [v[0] + dx, v[1] + dy]
  }
  switch (p.k) {
    case 'plate': {
      const [x, y] = at(p.j, p.dx, p.dy)
      const r = p.r ?? 15
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill="#232a3b" stroke="#9aa6c4" strokeWidth={2.5} />
          <circle cx={x} cy={y} r={r * 0.55} fill="none" stroke="#5b6680" strokeWidth={1.5} />
          <circle cx={x} cy={y} r={2.6} fill="#c9d1e6" />
        </g>
      )
    }
    case 'db': {
      const [x, y] = at(p.j, p.dx, p.dy)
      return (
        <g key={i}>
          <rect x={x - 6} y={y - 7} width={12} height={14} rx={3} fill="#2a3246" stroke="#9aa6c4" strokeWidth={2} />
          <circle cx={x} cy={y} r={1.8} fill="#c9d1e6" />
        </g>
      )
    }
    case 'kb': {
      const [x, y] = at(p.j)
      return (
        <g key={i}>
          <path d={`M${x - 5},${y + 4} Q${x - 6},${y - 3} ${x},${y - 3} Q${x + 6},${y - 3} ${x + 5},${y + 4}`} fill="none" stroke="#9aa6c4" strokeWidth={2.5} />
          <circle cx={x} cy={y + 11} r={8.5} fill="#2a3246" stroke="#9aa6c4" strokeWidth={2} />
        </g>
      )
    }
    case 'between': {
      const a = at(p.a)
      const b = at(p.b)
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const ux = (b[0] - a[0]) / len
      const uy = (b[1] - a[1]) / len
      const e = p.ext ?? 0
      return line([a[0] - ux * e, a[1] - uy * e], [b[0] + ux * e, b[1] + uy * e], '#9aa6c4', p.w ?? 3.5, `p${i}`)
    }
    case 'cable': {
      const b = at(p.j)
      return <line key={i} x1={p.from[0]} y1={p.from[1]} x2={b[0]} y2={b[1]} stroke="#6f7a94" strokeWidth={1.6} strokeDasharray="1 0" />
    }
    case 'pulley':
      return <circle key={i} cx={p.at[0]} cy={p.at[1]} r={4} fill="#232a3b" stroke="#9aa6c4" strokeWidth={2} />
    case 'line':
      return (
        <polyline
          key={i}
          points={p.pts.map((v) => v.join(',')).join(' ')}
          fill="none"
          stroke="#56607a"
          strokeWidth={p.w ?? 4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )
    case 'rect':
      return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={3} fill="#353e56" />
    case 'box':
      return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={3} fill="#2c3448" stroke="#56607a" strokeWidth={2} />
    case 'circle':
      return <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#232a3b" stroke="#56607a" strokeWidth={3} />
    case 'seg': {
      const c = at(p.j, p.dx, p.dy)
      const r = (p.a * Math.PI) / 180
      const dx = (Math.sin(r) * p.len) / 2
      const dy = (-Math.cos(r) * p.len) / 2
      return line([c[0] - dx, c[1] - dy], [c[0] + dx, c[1] + dy], '#7d89a6', p.w ?? 5, `p${i}`)
    }
  }
}

const isBack = (p: Prop) => p.k === 'line' || p.k === 'rect' || p.k === 'box' || p.k === 'pulley' || p.k === 'cable' || p.k === 'circle'

function Figure({ pose, props, hi, floor, cx = 100 }: { pose: Pose; props: Prop[]; hi: Partial<Record<Segment, string>>; floor: boolean; cx?: number }) {
  const j = solve(pose)
  const c = (s: Segment) => hi[s] ?? NEAR
  const cf = (s: Segment) => (hi[s] ? `${hi[s]}99` : FAR)
  const g = (s: Segment) => hi[s]
  const body: ReactNode[] = []
  if (pose.view === 'front') {
    body.push(line(j.hipL, j.kneeL, c('thigh'), W.thigh, 'tl', g('thigh')), line(j.kneeL, j.ankleL, c('shin'), W.shin, 'sl', g('shin')))
    body.push(line(j.hipR, j.kneeR, c('thigh'), W.thigh, 'tr', g('thigh')), line(j.kneeR, j.ankleR, c('shin'), W.shin, 'sr', g('shin')))
    body.push(
      <polygon
        key="torso"
        points={[j.shoulderL, j.shoulderR, j.hipR, j.hipL].map((v) => v.join(',')).join(' ')}
        fill={c('torso')}
        stroke={c('torso')}
        strokeWidth={8}
        strokeLinejoin="round"
        style={g('torso') ? { filter: `drop-shadow(0 0 5px ${g('torso')})` } : undefined}
      />,
    )
    body.push(line(j.neck, [j.neck[0], j.neck[1] - 4], NEAR, W.neck, 'neck'))
    body.push(<circle key="head" cx={j.head[0]} cy={j.head[1]} r={10} fill={NEAR} />)
    body.push(line(j.shoulderL, j.elbowL, c('uArm'), W.uArm, 'ual', g('uArm')), line(j.elbowL, j.handL, c('fArm'), W.fArm, 'fal', g('fArm')))
    body.push(line(j.shoulderR, j.elbowR, c('uArm'), W.uArm, 'uar', g('uArm')), line(j.elbowR, j.handR, c('fArm'), W.fArm, 'far', g('fArm')))
  } else {
    // far side first
    body.push(line(j.shoulder, j.elbow2, cf('uArm'), W.uArm, 'ua2'), line(j.elbow2, j.hand2, cf('fArm'), W.fArm, 'fa2'))
    body.push(line(j.hip, j.knee2, cf('thigh'), W.thigh, 't2'), line(j.knee2, j.ankle2, cf('shin'), W.shin, 's2'), line(j.ankle2, j.toe2, FAR, W.foot, 'f2'))
    body.push(line(j.hip, j.shoulder, c('torso'), W.torso, 'torso', g('torso')))
    body.push(line(j.shoulder, j.neck, NEAR, W.neck, 'neck'))
    body.push(<circle key="head" cx={j.head[0]} cy={j.head[1]} r={10} fill={NEAR} />)
    body.push(line(j.hip, j.knee, c('thigh'), W.thigh, 't1', g('thigh')), line(j.knee, j.ankle, c('shin'), W.shin, 's1', g('shin')), line(j.ankle, j.toe, NEAR, W.foot, 'f1'))
    body.push(line(j.shoulder, j.elbow, c('uArm'), W.uArm, 'ua1', g('uArm')), line(j.elbow, j.hand, c('fArm'), W.fArm, 'fa1', g('fArm')))
  }
  return (
    <>
      {floor && <ellipse cx={cx} cy={FLOOR + 2} rx={70} ry={5} fill="rgba(0,0,0,0.35)" />}
      {floor && <line x1={-200} x2={400} y1={FLOOR} y2={FLOOR} stroke="#2f3750" strokeWidth={2} />}
      {props.filter(isBack).map((p, i) => drawProp(p, j, i))}
      {body}
      {props.filter((p) => !isBack(p)).map((p, i) => drawProp(p, j, i + 100))}
    </>
  )
}

/** Square viewBox that fits every keyframe, its equipment and the floor. */
function frameFor(anim: FormAnim): { box: string; cx: number } {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  const take = (x: number, y: number, pad = 0) => {
    minX = Math.min(minX, x - pad)
    maxX = Math.max(maxX, x + pad)
    minY = Math.min(minY, y - pad)
    maxY = Math.max(maxY, y + pad)
  }
  for (const f of anim.frames) {
    const j = solve(f)
    for (const v of Object.values(j)) take(v[0], v[1], 9)
    for (const p of anim.props ?? []) {
      if ('j' in p && j[p.j]) take(j[p.j][0] + ('dx' in p ? p.dx ?? 0 : 0), j[p.j][1] + ('dy' in p ? p.dy ?? 0 : 0), 'r' in p ? (p.r ?? 15) + 2 : 10)
    }
  }
  for (const p of anim.props ?? []) {
    if (p.k === 'line') p.pts.forEach((v) => take(v[0], v[1], 3))
    if (p.k === 'rect' || p.k === 'box') {
      take(p.x, p.y)
      take(p.x + p.w, p.y + p.h)
    }
    if (p.k === 'pulley') take(p.at[0], p.at[1], 5)
    if (p.k === 'circle') take(p.x, p.y, p.r + 2)
  }
  if (anim.floor ?? true) take((minX + maxX) / 2, FLOOR + 6)
  const size = Math.max(maxX - minX + 20, maxY - minY + 20, 170)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  return { box: `${cx - size / 2} ${cy - size / 2} ${size} ${size}`, cx }
}

/** Looping form demonstration. Respects reduced-motion (shows a slow toggle instead). */
export function FormAnimation({
  anim,
  highlight = {},
  height = 240,
  playing = true,
}: {
  anim: FormAnim
  highlight?: Partial<Record<Segment, string>>
  height?: number
  playing?: boolean
}) {
  const [t, setT] = useState(0)
  const start = useRef<number | null>(null)
  const offset = useRef(0)
  const n = anim.frames.length
  const speed = anim.speed ?? 1.1
  const hold = anim.hold ?? 0.35
  const steps = anim.mode === 'cycle' ? n : Math.max(1, (n - 1) * 2)
  const period = steps * (speed + hold)

  useEffect(() => {
    if (!playing) {
      offset.current = t
      start.current = null
      return
    }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      const id = setInterval(() => setT((v) => (v + speed + hold) % period), 1600)
      return () => clearInterval(id)
    }
    // ~30 fps timer; skips work while the app is in the background.
    const id = setInterval(() => {
      if (document.hidden) {
        start.current = null
        return
      }
      const now = performance.now()
      if (start.current === null) start.current = now - offset.current * 1000
      const v = ((now - start.current) / 1000) % period
      offset.current = v
      setT(v)
    }, 33)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, period])

  // which transition are we in?
  const stepLen = speed + hold
  const step = Math.floor(t / stepLen) % steps
  const within = Math.max(0, (t - step * stepLen - hold) / speed)
  const order =
    anim.mode === 'cycle'
      ? Array.from({ length: n + 1 }, (_, i) => i % n)
      : [...Array.from({ length: n }, (_, i) => i), ...Array.from({ length: n - 1 }, (_, i) => n - 2 - i)]
  const from = anim.frames[order[step]]
  const to = anim.frames[order[step + 1] ?? order[0]]
  const pose = blend(from, to, easeInOut(Math.min(1, within)))
  const frame = useMemo(() => frameFor(anim), [anim])

  return (
    <svg viewBox={frame.box} style={{ width: '100%', height, display: 'block' }} role="img" aria-label="Exercise form animation">
      <Figure pose={pose} props={anim.props ?? []} hi={highlight} floor={anim.floor ?? true} cx={frame.cx} />
    </svg>
  )
}

/** Static frame, for thumbnails. */
export function FormFrame({ anim, frame = 0, highlight = {}, height = 120 }: { anim: FormAnim; frame?: number; highlight?: Partial<Record<Segment, string>>; height?: number }) {
  const f = frameFor(anim)
  return (
    <svg viewBox={f.box} style={{ width: '100%', height, display: 'block' }}>
      <Figure pose={anim.frames[Math.min(frame, anim.frames.length - 1)]} props={anim.props ?? []} hi={highlight} floor={anim.floor ?? true} cx={f.cx} />
    </svg>
  )
}
