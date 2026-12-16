import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { dir, ease, jointsAt, jointsOf, keyframe, type Joints, type Keyframe, type Pose, type Vec } from '../lib/figure'

export type Segment = 'torso' | 'uArm' | 'fArm' | 'thigh' | 'shin'

/** Equipment drawn with the figure. Joint names refer to the solved pose. */
export type Prop =
  | { k: 'plate'; j: string; dx?: number; dy?: number; r?: number }
  | { k: 'db'; j: string; dx?: number; dy?: number }
  | { k: 'kb'; j: string }
  | { k: 'between'; a: string; b: string; ext?: number; w?: number }
  | { k: 'cable'; from: Vec; j: string }
  | { k: 'pulley'; at: Vec }
  | { k: 'line'; pts: Vec[]; w?: number }
  | { k: 'rect'; x: number; y: number; w: number; h: number }
  | { k: 'seg'; j: string; a: number; len: number; dx?: number; dy?: number; w?: number }
  | { k: 'box'; x: number; y: number; w: number; h: number }
  | { k: 'circle'; x: number; y: number; r: number }

export interface FormAnim {
  frames: Pose[]
  props?: Prop[]
  /** seconds for each transition, repeating; e.g. [lowering, lifting] */
  times?: number[]
  /** pause at each keyframe, repeating */
  holds?: number[]
  /** pingpong: 0→1→…→0 back the same way; cycle: 0→1→…→n→0 */
  mode?: 'pingpong' | 'cycle'
  floor?: boolean
}

const FLOOR = 186
const SKIN = '#e9edf6'
const SKIN_FAR = '#7f889e'
const METAL = '#a7b2cc'

// ---- shapes ------------------------------------------------------------------

/** Tapered limb: two round ends joined by their outer tangents. */
function limb(p: Vec, q: Vec, r1: number, r2: number, fill: string, key: string, glow?: string): ReactNode {
  const dx = q[0] - p[0]
  const dy = q[1] - p[1]
  const l = Math.hypot(dx, dy) || 1
  const nx = -dy / l
  const ny = dx / l
  const pts = [
    [p[0] + nx * r1, p[1] + ny * r1],
    [q[0] + nx * r2, q[1] + ny * r2],
    [q[0] - nx * r2, q[1] - ny * r2],
    [p[0] - nx * r1, p[1] - ny * r1],
  ]
    .map((v) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`)
    .join(' ')
  return (
    <g key={key} fill={fill} style={glow ? { filter: `drop-shadow(0 0 4px ${glow})` } : undefined}>
      <circle cx={p[0]} cy={p[1]} r={r1} />
      <circle cx={q[0]} cy={q[1]} r={r2} />
      <polygon points={pts} />
    </g>
  )
}

function torsoSide(hip: Vec, shoulder: Vec, angle: number, fill: string, glow?: string): ReactNode {
  // outline in the torso's own frame: [along, across] (across > 0 = chest side)
  const pts: [number, number][] = [
    [-4, -9],
    [-2, 8],
    [14, 9],
    [32, 12],
    [46, 10],
    [53, 4],
    [53, -6],
    [44, -10],
    [22, -8],
    [8, -11],
  ]
  const along = dir(angle, 1)
  const across = dir(angle + 90, 1)
  const d =
    pts
      .map(([a, c], i) => {
        const x = hip[0] + along[0] * a + across[0] * c
        const y = hip[1] + along[1] * a + across[1] * c
        return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`
      })
      .join(' ') + ' Z'
  void shoulder
  return (
    <path
      key="torso"
      d={d}
      fill={fill}
      stroke={fill}
      strokeWidth={5}
      strokeLinejoin="round"
      style={glow ? { filter: `drop-shadow(0 0 5px ${glow})` } : undefined}
    />
  )
}

function head(c: Vec, angle: number, key = 'head'): ReactNode {
  // small nose bump shows which way the figure faces
  const n = dir(angle + 90, 10)
  return (
    <g key={key}>
      <circle cx={c[0]} cy={c[1]} r={10} fill={SKIN} />
      <circle cx={c[0] + n[0] * 0.95} cy={c[1] + n[1] * 0.95} r={2.4} fill={SKIN} />
    </g>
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
          <circle cx={x} cy={y} r={r} fill="#1e2536" stroke={METAL} strokeWidth={2.5} />
          <circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="#4a5570" strokeWidth={1.4} />
          <circle cx={x} cy={y} r={2.8} fill="#d3dbee" />
        </g>
      )
    }
    case 'db': {
      const [x, y] = at(p.j, p.dx, p.dy)
      return (
        <g key={i}>
          <rect x={x - 6.5} y={y - 7.5} width={13} height={15} rx={3.5} fill="#252d40" stroke={METAL} strokeWidth={2} />
          <circle cx={x} cy={y} r={2} fill="#d3dbee" />
        </g>
      )
    }
    case 'kb': {
      const [x, y] = at(p.j)
      return (
        <g key={i}>
          <path d={`M${x - 5},${y + 4} Q${x - 6},${y - 3} ${x},${y - 3} Q${x + 6},${y - 3} ${x + 5},${y + 4}`} fill="none" stroke={METAL} strokeWidth={2.5} />
          <circle cx={x} cy={y + 11} r={8.5} fill="#252d40" stroke={METAL} strokeWidth={2} />
        </g>
      )
    }
    case 'between': {
      const a = at(p.a)
      const b = at(p.b)
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      const ux = (b[0] - a[0]) / l
      const uy = (b[1] - a[1]) / l
      const e = p.ext ?? 0
      return <line key={i} x1={a[0] - ux * e} y1={a[1] - uy * e} x2={b[0] + ux * e} y2={b[1] + uy * e} stroke={METAL} strokeWidth={p.w ?? 3.5} strokeLinecap="round" />
    }
    case 'cable': {
      const b = at(p.j)
      return <line key={i} x1={p.from[0]} y1={p.from[1]} x2={b[0]} y2={b[1]} stroke="#76829e" strokeWidth={1.6} />
    }
    case 'pulley':
      return <circle key={i} cx={p.at[0]} cy={p.at[1]} r={4.5} fill="#1e2536" stroke={METAL} strokeWidth={2} />
    case 'line':
      return (
        <polyline
          key={i}
          points={p.pts.map((v) => v.join(',')).join(' ')}
          fill="none"
          stroke="#4f5a75"
          strokeWidth={p.w ?? 4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )
    case 'rect':
      return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={3} fill="#38425c" />
    case 'box':
      return <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} rx={3} fill="#2a3246" stroke="#56607a" strokeWidth={2} />
    case 'circle':
      return <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#1e2536" stroke="#56607a" strokeWidth={3} />
    case 'seg': {
      const c = at(p.j, p.dx, p.dy)
      const v = dir(p.a, p.len / 2)
      return <line key={i} x1={c[0] - v[0]} y1={c[1] - v[1]} x2={c[0] + v[0]} y2={c[1] + v[1]} stroke="#8793b0" strokeWidth={p.w ?? 5} strokeLinecap="round" />
    }
  }
}

const isBack = (p: Prop) => p.k === 'line' || p.k === 'rect' || p.k === 'box' || p.k === 'pulley' || p.k === 'cable' || p.k === 'circle'

function angleOf(a: Vec, b: Vec): number {
  return (Math.atan2(b[0] - a[0], -(b[1] - a[1])) * 180) / Math.PI
}

function Figure({ j, view, props, hi, floor, cx }: { j: Joints; view: 'side' | 'front'; props: Prop[]; hi: Partial<Record<Segment, string>>; floor: boolean; cx: number }) {
  const c = (s: Segment) => hi[s] ?? SKIN
  const cf = (s: Segment) => (hi[s] ? `${hi[s]}aa` : SKIN_FAR)
  const g = (s: Segment) => hi[s]
  const body: ReactNode[] = []
  if (view === 'front') {
    for (const side of ['L', 'R'] as const) {
      body.push(limb(j[`hip${side}`], j[`knee${side}`], 6.8, 5.2, c('thigh'), `t${side}`, g('thigh')))
      body.push(limb(j[`knee${side}`], j[`ankle${side}`], 5, 3.6, c('shin'), `s${side}`, g('shin')))
      body.push(limb(j[`ankle${side}`], [j[`ankle${side}`][0] + (side === 'R' ? 5 : -5), j[`ankle${side}`][1] + 3], 3.4, 2.6, SKIN, `f${side}`))
    }
    body.push(
      <path
        key="torso"
        d={`M${j.shoulderL} L${j.shoulderR} L${j.waistR} L${j.hipR} L${j.hipL} L${j.waistL} Z`}
        fill={c('torso')}
        stroke={c('torso')}
        strokeWidth={9}
        strokeLinejoin="round"
        style={g('torso') ? { filter: `drop-shadow(0 0 5px ${g('torso')})` } : undefined}
      />,
    )
    body.push(limb(j.neck, [j.neck[0], j.neck[1] - 6], 4, 4, SKIN, 'neck'))
    body.push(<circle key="head" cx={j.head[0]} cy={j.head[1]} r={10} fill={SKIN} />)
    for (const side of ['L', 'R'] as const) {
      body.push(limb(j[`shoulder${side}`], j[`elbow${side}`], 5, 4, c('uArm'), `u${side}`, g('uArm')))
      body.push(limb(j[`elbow${side}`], j[`hand${side}`], 3.9, 3, c('fArm'), `a${side}`, g('fArm')))
    }
  } else {
    const torsoAngle = angleOf(j.hip, j.shoulder)
    // far limbs
    body.push(limb(j.shoulder, j.elbow2, 4.8, 3.8, cf('uArm'), 'ua2'), limb(j.elbow2, j.hand2, 3.8, 3, cf('fArm'), 'fa2'))
    body.push(limb(j.hip, j.knee2, 7, 5.2, cf('thigh'), 't2'), limb(j.knee2, j.ankle2, 5, 3.5, cf('shin'), 's2'), limb(j.ankle2, j.toe2, 3.4, 2.4, SKIN_FAR, 'f2'))
    // body
    body.push(torsoSide(j.hip, j.shoulder, torsoAngle, c('torso'), g('torso')))
    body.push(limb(j.shoulder, j.neck, 4.2, 4, SKIN, 'neck'))
    body.push(head(j.head, angleOf(j.neck, j.head)))
    // near limbs
    body.push(limb(j.hip, j.knee, 7.4, 5.4, c('thigh'), 't1', g('thigh')), limb(j.knee, j.ankle, 5.2, 3.6, c('shin'), 's1', g('shin')), limb(j.ankle, j.toe, 3.6, 2.5, SKIN, 'f1'))
    body.push(limb(j.shoulder, j.elbow, 5.2, 4, c('uArm'), 'ua1', g('uArm')), limb(j.elbow, j.hand, 4, 3.1, c('fArm'), 'fa1', g('fArm')))
  }
  return (
    <>
      {floor && <ellipse cx={cx} cy={FLOOR + 2} rx={64} ry={4.5} fill="rgba(0,0,0,0.4)" />}
      {floor && <line x1={-300} x2={500} y1={FLOOR} y2={FLOOR} stroke="#2c3449" strokeWidth={2} />}
      {props.filter(isBack).map((p, i) => drawProp(p, j, i))}
      {body}
      {props.filter((p) => !isBack(p)).map((p, i) => drawProp(p, j, i + 100))}
    </>
  )
}

/** Square viewBox that fits every keyframe, its equipment and the floor. */
function frameFor(keys: Keyframe[], anim: FormAnim): { box: string; cx: number } {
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
  for (const k of keys) {
    const j = jointsOf(k)
    for (const v of Object.values(j)) take(v[0], v[1], 10)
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
  const size = Math.max(maxX - minX + 18, maxY - minY + 18, 160)
  const cx = (minX + maxX) / 2
  const cy = (minY + maxY) / 2
  return { box: `${(cx - size / 2).toFixed(1)} ${(cy - size / 2).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}`, cx }
}

interface Step {
  from: number
  to: number
  hold: number
  dur: number
}

function timeline(anim: FormAnim): { steps: Step[]; total: number } {
  const n = anim.frames.length
  const order =
    anim.mode === 'cycle'
      ? [...Array.from({ length: n }, (_, i) => i), 0]
      : [...Array.from({ length: n }, (_, i) => i), ...Array.from({ length: n - 1 }, (_, i) => n - 2 - i)]
  const times = anim.times ?? [1.2]
  const holds = anim.holds ?? [0.3]
  const steps: Step[] = []
  for (let i = 0; i < order.length - 1; i++) {
    steps.push({ from: order[i], to: order[i + 1], hold: holds[i % holds.length], dur: times[i % times.length] })
  }
  return { steps, total: steps.reduce((s, x) => s + x.hold + x.dur, 0) }
}

/** Looping form demonstration. Uses animation frames, with a timer fallback for throttled webviews. */
export function FormAnimation({
  anim,
  highlight = {},
  height = 240,
  playing = true,
  speed = 1,
}: {
  anim: FormAnim
  highlight?: Partial<Record<Segment, string>>
  height?: number
  playing?: boolean
  speed?: number
}) {
  const keys = useMemo(() => anim.frames.map(keyframe), [anim])
  const tl = useMemo(() => timeline(anim), [anim])
  const frame = useMemo(() => frameFor(keys, anim), [keys, anim])
  const [t, setT] = useState(0)
  const clock = useRef({ last: 0, t: 0 })

  useEffect(() => {
    if (!playing) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      const id = setInterval(() => {
        clock.current.t = (clock.current.t + tl.total / Math.max(1, tl.steps.length)) % tl.total
        setT(clock.current.t)
      }, 1800)
      return () => clearInterval(id)
    }
    let raf = 0
    let lastRaf = 0
    clock.current.last = performance.now()
    const advance = (now: number) => {
      const dt = Math.min(0.1, (now - clock.current.last) / 1000)
      clock.current.last = now
      clock.current.t = (clock.current.t + dt * speed) % tl.total
      setT(clock.current.t)
    }
    const loop = (now: number) => {
      lastRaf = now
      advance(now)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    // Fallback when animation frames are throttled (some webviews / hidden panes).
    const watchdog = setInterval(() => {
      const now = performance.now()
      if (!document.hidden && now - lastRaf > 120) advance(now)
    }, 40)
    return () => {
      cancelAnimationFrame(raf)
      clearInterval(watchdog)
    }
  }, [playing, tl, speed])

  let acc = 0
  let step = tl.steps[0]
  let local = 0
  for (const s of tl.steps) {
    if (t < acc + s.hold + s.dur) {
      step = s
      local = Math.max(0, (t - acc - s.hold) / s.dur)
      break
    }
    acc += s.hold + s.dur
  }
  const j = jointsAt(keys[step.from], keys[step.to], ease(Math.min(1, local)))
  const view = keys[0].view

  return (
    <svg viewBox={frame.box} style={{ width: '100%', height, display: 'block' }} role="img" aria-label="Exercise form animation">
      <Figure j={j} view={view} props={anim.props ?? []} hi={highlight} floor={anim.floor ?? true} cx={frame.cx} />
    </svg>
  )
}

/** Static frame, for galleries and thumbnails. */
export function FormFrame({
  anim,
  frame = 0,
  between,
  highlight = {},
  height = 120,
}: {
  anim: FormAnim
  frame?: number
  /** 0..1 position between keyframes `frame` and `frame + 1` */
  between?: number
  highlight?: Partial<Record<Segment, string>>
  height?: number
}) {
  const keys = anim.frames.map(keyframe)
  const f = frameFor(keys, anim)
  const k = keys[Math.min(frame, keys.length - 1)]
  const next = keys[(frame + 1) % keys.length]
  const j = between !== undefined ? jointsAt(k, next, between) : jointsOf(k)
  return (
    <svg viewBox={f.box} style={{ width: '100%', height, display: 'block' }}>
      <Figure j={j} view={k.view} props={anim.props ?? []} hi={highlight} floor={anim.floor ?? true} cx={f.cx} />
    </svg>
  )
}
