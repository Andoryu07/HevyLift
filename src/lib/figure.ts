/**
 * Forward kinematics for the form-demo mannequin.
 *
 * Angles are absolute, in degrees: 0 points up, 90 points the way the figure faces
 * (right on screen), 180 points down. A pose lists segment angles plus one anchored
 * joint (e.g. the ankle stays on the floor), so interpolating two poses keeps limb
 * lengths intact and planted joints planted.
 *
 * Side view: 'near' limbs are drawn in front, 'far' limbs (suffix 2) behind.
 * Front view: right-side angles are given; the left side mirrors them unless set.
 */

export type Vec = [number, number]

export interface SidePose {
  view?: 'side'
  torso: number
  head?: number
  thigh: number
  shin: number
  foot?: number
  uArm: number
  fArm: number
  thigh2?: number
  shin2?: number
  foot2?: number
  uArm2?: number
  fArm2?: number
  anchor: { j: SideJoint; x: number; y: number }
}

export interface FrontPose {
  view: 'front'
  /** arm angles of the figure's left arm (screen right); 180 = hanging */
  uArm: number
  fArm: number
  uArmL?: number
  fArmL?: number
  /** leg angles of the screen-right leg */
  thigh: number
  shin: number
  thighL?: number
  shinL?: number
  /** shoulder lift for shrugs */
  shrug?: number
  /** sideways lean of the torso */
  lean?: number
  /** foreshortened thighs for seated poses */
  seated?: boolean
  anchor: { j: FrontJoint; x: number; y: number }
}

export type Pose = SidePose | FrontPose

export type SideJoint =
  | 'hip'
  | 'knee'
  | 'ankle'
  | 'toe'
  | 'knee2'
  | 'ankle2'
  | 'toe2'
  | 'shoulder'
  | 'neck'
  | 'head'
  | 'elbow'
  | 'hand'
  | 'elbow2'
  | 'hand2'

export type FrontJoint =
  | 'pelvis'
  | 'hipR'
  | 'hipL'
  | 'kneeR'
  | 'kneeL'
  | 'ankleR'
  | 'ankleL'
  | 'shoulderR'
  | 'shoulderL'
  | 'elbowR'
  | 'elbowL'
  | 'handR'
  | 'handL'
  | 'neck'
  | 'head'

export const LEN = { shin: 40, thigh: 42, torso: 50, neck: 9, head: 10, uArm: 30, fArm: 27, foot: 15 }

const rad = (a: number) => (a * Math.PI) / 180
const dir = (a: number, l: number): Vec => [Math.sin(rad(a)) * l, -Math.cos(rad(a)) * l]
const add = (p: Vec, q: Vec): Vec => [p[0] + q[0], p[1] + q[1]]

export type Joints = Record<string, Vec>

export function solve(p: Pose): Joints {
  const j: Joints = p.view === 'front' ? solveFront(p) : solveSide(p)
  const a = j[p.anchor.j]
  const dx = p.anchor.x - a[0]
  const dy = p.anchor.y - a[1]
  for (const k of Object.keys(j)) j[k] = [j[k][0] + dx, j[k][1] + dy]
  return j
}

function solveSide(p: SidePose): Joints {
  const hip: Vec = [0, 0]
  const knee = add(hip, dir(p.thigh, LEN.thigh))
  const ankle = add(knee, dir(p.shin, LEN.shin))
  const toe = add(ankle, dir(p.foot ?? 90, LEN.foot))
  const knee2 = add(hip, dir(p.thigh2 ?? p.thigh, LEN.thigh))
  const ankle2 = add(knee2, dir(p.shin2 ?? p.shin, LEN.shin))
  const toe2 = add(ankle2, dir(p.foot2 ?? p.foot ?? 90, LEN.foot))
  const shoulder = add(hip, dir(p.torso, LEN.torso))
  const neck = add(shoulder, dir(p.head ?? p.torso, LEN.neck))
  const head = add(neck, dir(p.head ?? p.torso, LEN.head))
  const elbow = add(shoulder, dir(p.uArm, LEN.uArm))
  const hand = add(elbow, dir(p.fArm, LEN.fArm))
  const elbow2 = add(shoulder, dir(p.uArm2 ?? p.uArm, LEN.uArm))
  const hand2 = add(elbow2, dir(p.fArm2 ?? p.fArm, LEN.fArm))
  return { hip, knee, ankle, toe, knee2, ankle2, toe2, shoulder, neck, head, elbow, hand, elbow2, hand2 }
}

function solveFront(p: FrontPose): Joints {
  const lean = p.lean ?? 0
  const pelvis: Vec = [0, 0]
  const up = dir(lean, 1)
  const side: Vec = [-up[1], up[0]] // perpendicular, pointing screen-right
  const at = (along: number, across: number): Vec => [pelvis[0] + up[0] * along + side[0] * across, pelvis[1] + up[1] * along + side[1] * across]
  const shrug = p.shrug ?? 0
  const shoulderR = at(46 + shrug, 17)
  const shoulderL = at(46 + shrug, -17)
  const neck = at(50, 0)
  const head = at(60, 0)
  const hipR = at(0, 9)
  const hipL = at(0, -9)
  const mirror = (a: number) => 360 - a
  const thighLen = p.seated ? 16 : LEN.thigh
  const kneeR = add(hipR, dir(p.thigh, thighLen))
  const kneeL = add(hipL, dir(p.thighL ?? mirror(p.thigh), thighLen))
  const ankleR = add(kneeR, dir(p.shin, LEN.shin))
  const ankleL = add(kneeL, dir(p.shinL ?? mirror(p.shin), LEN.shin))
  const elbowR = add(shoulderR, dir(p.uArm, LEN.uArm))
  const elbowL = add(shoulderL, dir(p.uArmL ?? mirror(p.uArm), LEN.uArm))
  const handR = add(elbowR, dir(p.fArm, LEN.fArm))
  const handL = add(elbowL, dir(p.fArmL ?? mirror(p.fArm), LEN.fArm))
  return { pelvis, hipR, hipL, kneeR, kneeL, ankleR, ankleL, shoulderR, shoulderL, elbowR, elbowL, handR, handL, neck, head }
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

const DEFAULTS: Record<string, number> = { foot: 90, shrug: 0, lean: 0 }

/** Value a solver would use for a key, resolving defaults (far limbs, mirrored left side). */
function valueOf(p: Pose, k: string): number | undefined {
  const r = p as unknown as Record<string, unknown>
  if (typeof r[k] === 'number') return r[k] as number
  if (k === 'head') return r.torso as number
  if (k in DEFAULTS) return DEFAULTS[k]
  if (k.endsWith('2')) return valueOf(p, k.slice(0, -1))
  if (k.endsWith('L')) {
    const base = valueOf(p, k.slice(0, -1))
    return base === undefined ? undefined : 360 - base
  }
  return undefined
}

/** Blend two poses of the same view. */
export function blend(a: Pose, b: Pose, t: number): Pose {
  const out: Record<string, unknown> = { ...a, ...b }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const k of keys) {
    if (k === 'anchor') {
      out[k] = { j: b.anchor.j, x: lerp(a.anchor.x, b.anchor.x, t), y: lerp(a.anchor.y, b.anchor.y, t) }
      continue
    }
    const va = valueOf(a, k)
    const vb = valueOf(b, k)
    if (va !== undefined && vb !== undefined) out[k] = lerp(va, vb, t)
  }
  return out as unknown as Pose
}

export const easeInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * t)
