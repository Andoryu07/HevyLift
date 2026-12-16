/**
 * Pose solver for the form-demo mannequin.
 *
 * Side view (default): a pose places the hips, the torso angle and the end points
 * (hands, feet, bar). Knees and elbows are found with two-bone inverse kinematics,
 * so limbs keep their length, joints bend the right way, and anything interpolated
 * between keyframes (e.g. the bar) travels in a straight line.
 *
 * Front view: simple angle-based pose, used for side-to-side movements.
 *
 * Angles are degrees: 0 = up, 90 = the way the figure faces (screen right), 180 = down.
 */

export type Vec = [number, number]

export const LEN = { shin: 40, thigh: 42, torso: 50, neck: 9, head: 10, uArm: 30, fArm: 27, foot: 15 }

/** A point, absolute or relative to the shoulder / hip in the torso's frame. */
export type Target = Vec | { j: 'shoulder' | 'hip'; along: number; across: number }

export interface SidePose {
  view?: 'side'
  hip: Vec
  torso: number
  /** head tilt relative to the torso */
  head?: number
  ankle?: Vec
  ankle2?: Vec
  /** alternatively place the toes (calf raises, push-ups) */
  toe?: Vec
  toe2?: Vec
  foot?: number
  foot2?: number
  hand?: Target
  hand2?: Target
  /** where the bar / weight sits; defaults to the hand */
  bar?: Target
  /** bend direction: -1 bends forward (normal knee), +1 backward (normal elbow) */
  knee?: 1 | -1
  knee2?: 1 | -1
  elbow?: 1 | -1
  elbow2?: 1 | -1
}

export interface FrontPose {
  view: 'front'
  uArm: number
  fArm: number
  uArmL?: number
  fArmL?: number
  thigh: number
  shin: number
  thighL?: number
  shinL?: number
  shrug?: number
  lean?: number
  seated?: boolean
  anchor: { j: string; x: number; y: number }
}

export type Pose = SidePose | FrontPose

export type Joints = Record<string, Vec>

const rad = (a: number) => (a * Math.PI) / 180
export const dir = (a: number, l: number): Vec => [Math.sin(rad(a)) * l, -Math.cos(rad(a)) * l]
const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]]
const sub = (p: Vec, q: Vec): Vec => [p[0] - q[0], p[1] - q[1]]
const len = (p: Vec) => Math.hypot(p[0], p[1])
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]

/**
 * Two-bone IK: middle joint between root and target. If the target is out of
 * reach the limb straightens towards it and the returned end point stops short.
 */
export function ik(root: Vec, target: Vec, l1: number, l2: number, bend: 1 | -1): { mid: Vec; end: Vec } {
  const v = sub(target, root)
  const raw = len(v) || 0.0001
  const u: Vec = [v[0] / raw, v[1] / raw]
  const d = Math.min(Math.max(raw, Math.abs(l1 - l2) + 0.5), l1 + l2 - 0.01)
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a))
  const perp: Vec = [-u[1], u[0]]
  const mid: Vec = [root[0] + u[0] * a + perp[0] * h * bend, root[1] + u[1] * a + perp[1] * h * bend]
  return { mid, end: [root[0] + u[0] * d, root[1] + u[1] * d] }
}

/** Everything a side pose needs, as absolute positions, ready to blend. */
export interface Resolved {
  hip: Vec
  torso: number
  head: number
  ankle: Vec
  ankle2: Vec
  foot: number
  foot2: number
  hand: Vec
  hand2: Vec
  bar: Vec
  barIsHand: boolean
  knee: 1 | -1
  knee2: 1 | -1
  elbow: 1 | -1
  elbow2: 1 | -1
}

function resolveTarget(t: Target | undefined, shoulder: Vec, hip: Vec, torso: number, fallback: Vec): Vec {
  if (!t) return fallback
  if (Array.isArray(t)) return t
  const base = t.j === 'shoulder' ? shoulder : hip
  return add(add(base, dir(torso, t.along)), dir(torso + 90, t.across))
}

export function resolve(p: SidePose): Resolved {
  const shoulder = add(p.hip, dir(p.torso, LEN.torso))
  const foot = p.foot ?? 90
  const foot2 = p.foot2 ?? foot
  const ankle = p.toe ? sub(p.toe, dir(foot, LEN.foot)) : p.ankle ?? add(p.hip, [0, LEN.thigh + LEN.shin])
  const ankle2 = p.toe2 ? sub(p.toe2, dir(foot2, LEN.foot)) : p.ankle2 ?? (p.toe ? ankle : p.ankle ?? ankle)
  const hand = resolveTarget(p.hand, shoulder, p.hip, p.torso, add(shoulder, [2, 55]))
  const hand2 = resolveTarget(p.hand2, shoulder, p.hip, p.torso, hand)
  const bar = resolveTarget(p.bar, shoulder, p.hip, p.torso, hand)
  return {
    hip: p.hip,
    torso: p.torso,
    head: p.head ?? 0,
    ankle,
    ankle2,
    foot,
    foot2,
    hand,
    hand2,
    bar,
    barIsHand: !p.bar,
    knee: p.knee ?? -1,
    knee2: p.knee2 ?? p.knee ?? -1,
    elbow: p.elbow ?? 1,
    elbow2: p.elbow2 ?? p.elbow ?? 1,
  }
}

export function blendResolved(a: Resolved, b: Resolved, t: number): Resolved {
  return {
    ...b,
    hip: lerpV(a.hip, b.hip, t),
    torso: lerp(a.torso, b.torso, t),
    head: lerp(a.head, b.head, t),
    ankle: lerpV(a.ankle, b.ankle, t),
    ankle2: lerpV(a.ankle2, b.ankle2, t),
    foot: lerp(a.foot, b.foot, t),
    foot2: lerp(a.foot2, b.foot2, t),
    hand: lerpV(a.hand, b.hand, t),
    hand2: lerpV(a.hand2, b.hand2, t),
    bar: lerpV(a.bar, b.bar, t),
  }
}

export function solveResolved(r: Resolved): Joints {
  const hip = r.hip
  const shoulder = add(hip, dir(r.torso, LEN.torso))
  const neck = add(shoulder, dir(r.torso + r.head, LEN.neck))
  const head = add(neck, dir(r.torso + r.head, LEN.head))
  const leg = ik(hip, r.ankle, LEN.thigh, LEN.shin, r.knee)
  const leg2 = ik(hip, r.ankle2, LEN.thigh, LEN.shin, r.knee2)
  const arm = ik(shoulder, r.hand, LEN.uArm, LEN.fArm, r.elbow)
  const arm2 = ik(shoulder, r.hand2, LEN.uArm, LEN.fArm, r.elbow2)
  // a bar held in the hands follows the hands where the arms actually reach
  const bar = r.barIsHand ? arm.end : r.bar
  return {
    hip,
    shoulder,
    neck,
    head,
    knee: leg.mid,
    ankle: leg.end,
    toe: add(leg.end, dir(r.foot, LEN.foot)),
    knee2: leg2.mid,
    ankle2: leg2.end,
    toe2: add(leg2.end, dir(r.foot2, LEN.foot)),
    elbow: arm.mid,
    hand: arm.end,
    elbow2: arm2.mid,
    hand2: arm2.end,
    bar,
  }
}

// ---- front view ------------------------------------------------------------

function solveFront(p: FrontPose): Joints {
  const lean = p.lean ?? 0
  const up = dir(lean, 1)
  const side: Vec = [-up[1], up[0]]
  const at = (along: number, across: number): Vec => [up[0] * along + side[0] * across, up[1] * along + side[1] * across]
  const shrug = p.shrug ?? 0
  const mirror = (a: number) => 360 - a
  const shoulderR = at(46 + shrug, 18)
  const shoulderL = at(46 + shrug, -18)
  const waistR = at(20, 10)
  const waistL = at(20, -10)
  const hipR = at(0, 10.5)
  const hipL = at(0, -10.5)
  const thighLen = p.seated ? 16 : LEN.thigh
  const kneeR = add(hipR, dir(p.thigh, thighLen))
  const kneeL = add(hipL, dir(p.thighL ?? mirror(p.thigh), thighLen))
  const ankleR = add(kneeR, dir(p.shin, LEN.shin))
  const ankleL = add(kneeL, dir(p.shinL ?? mirror(p.shin), LEN.shin))
  const elbowR = add(shoulderR, dir(p.uArm, LEN.uArm))
  const elbowL = add(shoulderL, dir(p.uArmL ?? mirror(p.uArm), LEN.uArm))
  const handR = add(elbowR, dir(p.fArm, LEN.fArm))
  const handL = add(elbowL, dir(p.fArmL ?? mirror(p.fArm), LEN.fArm))
  const j: Joints = {
    pelvis: [0, 0],
    hipR,
    hipL,
    waistR,
    waistL,
    kneeR,
    kneeL,
    ankleR,
    ankleL,
    shoulderR,
    shoulderL,
    elbowR,
    elbowL,
    handR,
    handL,
    neck: at(50 + shrug * 0.3, 0),
    head: at(61 + shrug * 0.3, 0),
  }
  const a = j[p.anchor.j] ?? [0, 0]
  const dx = p.anchor.x - a[0]
  const dy = p.anchor.y - a[1]
  for (const k of Object.keys(j)) j[k] = [j[k][0] + dx, j[k][1] + dy]
  return j
}

const FRONT_DEFAULTS: Record<string, number> = { shrug: 0, lean: 0 }

function frontValue(p: FrontPose, k: string): number | undefined {
  const r = p as unknown as Record<string, unknown>
  if (typeof r[k] === 'number') return r[k] as number
  if (k in FRONT_DEFAULTS) return FRONT_DEFAULTS[k]
  if (k.endsWith('L')) {
    const base = frontValue(p, k.slice(0, -1))
    return base === undefined ? undefined : 360 - base
  }
  return undefined
}

function blendFront(a: FrontPose, b: FrontPose, t: number): FrontPose {
  const out: Record<string, unknown> = { ...a, ...b }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (k === 'anchor') {
      out[k] = { j: b.anchor.j, x: lerp(a.anchor.x, b.anchor.x, t), y: lerp(a.anchor.y, b.anchor.y, t) }
      continue
    }
    const va = frontValue(a, k)
    const vb = frontValue(b, k)
    if (va !== undefined && vb !== undefined) out[k] = lerp(va, vb, t)
  }
  return out as unknown as FrontPose
}

// ---- public API -------------------------------------------------------------

/** Pre-resolved keyframe, so blending is cheap and bar paths are straight. */
export type Keyframe = { view: 'side'; r: Resolved } | { view: 'front'; p: FrontPose }

export function keyframe(p: Pose): Keyframe {
  return p.view === 'front' ? { view: 'front', p } : { view: 'side', r: resolve(p) }
}

export function jointsAt(a: Keyframe, b: Keyframe, t: number): Joints {
  if (a.view === 'side' && b.view === 'side') return solveResolved(blendResolved(a.r, b.r, t))
  if (a.view === 'front' && b.view === 'front') return solveFront(blendFront(a.p, b.p, t))
  return a.view === 'side' ? solveResolved(a.r) : solveFront(a.p)
}

export function jointsOf(k: Keyframe): Joints {
  return k.view === 'side' ? solveResolved(k.r) : solveFront(k.p)
}

/** Smooth start and stop, like a controlled rep. */
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
