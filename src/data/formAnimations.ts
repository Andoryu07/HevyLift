import type { FormAnim, Prop, Segment } from '../components/FormAnimation'
import type { FrontPose, SidePose, Target, Vec } from '../lib/figure'
import type { Exercise, Muscle } from '../types'

/*
 * Form animations. Side view faces right; floor is y = 186, a standing ankle sits at
 * y = 181. Keyframes place the hips, torso angle, feet and hands (or the bar);
 * knees and elbows are solved, so bar paths are straight lines between keyframes.
 *
 * Proportions (units): shin 40, thigh 42, torso 50, upper arm 30, forearm 27.
 */

const FOOT: Vec = [96, 181]

/** Standing pose unless overridden. */
const S = (o: Partial<SidePose> = {}): SidePose => ({ hip: [96, 99], torso: 0, ankle: FOOT, ...o })

/** Point relative to the shoulder in the torso's frame (along the spine, across = chest side). */
const SH = (along: number, across: number): Target => ({ j: 'shoulder', along, across })
/** Point relative to the hip in the torso's frame. */
const HP = (along: number, across: number): Target => ({ j: 'hip', along, across })

/** Hands hanging at the sides. */
const SIDES = SH(-50, 4)

/** Front-view pose; standing unless overridden. */
const F = (o: Partial<FrontPose> = {}): FrontPose => ({
  view: 'front',
  uArm: 178,
  fArm: 178,
  thigh: 174,
  shin: 180,
  anchor: { j: 'pelvis', x: 100, y: 99 },
  ...o,
})

type Load = 'bb' | 'db' | 'kb' | 'none'

interface AnimDef {
  frames: (SidePose | FrontPose)[]
  props?: Prop[]
  /** what the hands hold by default */
  load?: Load
  /** barbell plate radius */
  plate?: number
  times?: number[]
  holds?: number[]
  mode?: 'pingpong' | 'cycle'
  floor?: boolean
}

// ---- scenery ----------------------------------------------------------------
const BENCH: Prop[] = [
  { k: 'rect', x: 14, y: 148, w: 98, h: 7 },
  { k: 'line', pts: [[26, 155], [26, 184]] },
  { k: 'line', pts: [[100, 155], [100, 184]] },
]
const SEAT = (x: number, y: number, back = true): Prop[] => [
  { k: 'rect', x: x - 22, y, w: 44, h: 7 },
  { k: 'line', pts: [[x, y + 7], [x, 184]] },
  ...(back ? [{ k: 'line', pts: [[x - 20, y], [x - 24, y - 58]], w: 7 } as Prop] : []),
]
const BAR_TOP = (y: number): Prop[] => [{ k: 'line', pts: [[56, y], [168, y]], w: 4 }]
const TOWER = (x: number, top = 12): Prop => ({ k: 'line', pts: [[x, top], [x, 184]], w: 5 })

// bench pressing: lying with the head to the left
const LIE = { hip: [94, 141] as Vec, torso: 270, head: -6, ankle: [126, 181] as Vec }
// incline bench: torso 32° above horizontal
const INC = { hip: [102, 141] as Vec, torso: 302, head: -6, ankle: [134, 181] as Vec }

// tempo presets [first transition, second transition]
const LIFT_DOWN = [1.5, 0.9] // start at top: slow lowering, faster lift
const LIFT_UP = [0.9, 1.4] // start at bottom: lift, then controlled lowering

export const ANIMS: Record<string, AnimDef> = {
  // ---- squats & lunges ------------------------------------------------------
  squat: {
    frames: [
      S({ torso: 4, bar: SH(-5, -10), hand: SH(-4, -7), elbow: -1 }),
      S({ hip: [70, 141], torso: 40, bar: SH(-5, -10), hand: SH(-4, -7), elbow: -1 }),
    ],
    load: 'bb',
    plate: 13,
    times: LIFT_DOWN,
  },
  frontsquat: {
    frames: [
      S({ torso: 2, bar: SH(-3, 12), hand: SH(12, 5), elbow: 1 }),
      S({ hip: [79, 142], torso: 16, bar: SH(-3, 12), hand: SH(12, 5), elbow: 1 }),
    ],
    load: 'bb',
    plate: 12,
    times: LIFT_DOWN,
  },
  goblet: {
    frames: [S({ torso: 3, hand: SH(-8, 12) }), S({ hip: [76, 142], torso: 22, hand: SH(-8, 12) })],
    load: 'db',
    times: LIFT_DOWN,
  },
  bwsquat: {
    frames: [S({ hand: SH(-2, 54) }), S({ hip: [70, 142], torso: 38, hand: SH(-2, 54) })],
    load: 'none',
    times: LIFT_DOWN,
  },
  pistol: {
    frames: [
      S({ torso: 6, ankle2: [144, 150], hand: SH(-2, 54) }),
      S({ hip: [74, 150], torso: 46, ankle2: [156, 152], hand: SH(-2, 54) }),
    ],
    load: 'none',
    times: [1.6, 1.1],
  },
  lunge: {
    frames: [
      S({ hip: [96, 104], ankle: [122, 181], ankle2: [70, 181], foot2: 128, hand: SIDES }),
      S({ hip: [94, 141], ankle: [122, 181], ankle2: [70, 181], foot2: 150, hand: SIDES }),
    ],
    load: 'db',
    times: LIFT_DOWN,
  },
  splitsquat: {
    frames: [
      S({ hip: [97, 103], ankle: [118, 181], ankle2: [52, 145], foot2: 210, hand: SIDES }),
      S({ hip: [94, 139], torso: 8, ankle: [118, 181], ankle2: [52, 145], foot2: 210, hand: SIDES }),
    ],
    props: [{ k: 'rect', x: 28, y: 149, w: 40, h: 7 }, { k: 'line', pts: [[48, 156], [48, 184]] }],
    load: 'db',
    times: LIFT_DOWN,
  },
  stepup: {
    frames: [
      S({ hip: [106, 112], torso: 14, ankle: [130, 157], ankle2: [92, 181], hand: SIDES }),
      S({ hip: [128, 76], torso: 2, ankle: [130, 157], ankle2: [118, 140], hand: SIDES }),
    ],
    props: [{ k: 'box', x: 110, y: 161, w: 54, h: 25 }],
    load: 'db',
    times: [1.1, 1.1],
  },
  legpress: {
    frames: [
      S({ hip: [70, 142], torso: 308, head: -10, ankle: [112, 116], foot: 322, hand: [80, 152] }),
      S({ hip: [70, 142], torso: 308, head: -10, ankle: [140, 94], foot: 322, hand: [80, 152] }),
    ],
    props: [
      { k: 'line', pts: [[64, 150], [30, 108]], w: 8 },
      { k: 'rect', x: 52, y: 146, w: 30, h: 7 },
      { k: 'line', pts: [[100, 176], [182, 100]], w: 3 },
      { k: 'seg', j: 'ankle', a: 322, len: 42, dx: 4, dy: 4, w: 6 },
    ],
    load: 'none',
    times: LIFT_DOWN,
  },
  legext: {
    frames: [
      S({ hip: [84, 133], torso: -4, ankle: [124, 174], hand: [84, 140] }),
      S({ hip: [84, 133], torso: -4, ankle: [164, 124], foot: 12, hand: [84, 140] }),
    ],
    props: [...SEAT(88, 136), { k: 'plate', j: 'ankle', dx: 2, dy: 6, r: 6 }],
    load: 'none',
    times: LIFT_UP,
  },
  seatedlegcurl: {
    frames: [
      S({ hip: [84, 133], torso: -4, ankle: [164, 124], foot: 12, hand: [84, 140] }),
      S({ hip: [84, 133], torso: -4, ankle: [112, 170], hand: [84, 140] }),
    ],
    props: [...SEAT(88, 136), { k: 'plate', j: 'ankle', dx: 5, dy: 1, r: 6 }],
    load: 'none',
    times: LIFT_UP,
  },
  legcurl: {
    // face-down: head on the right, legs to the left, heels curl towards the glutes
    frames: [
      S({ hip: [104, 139], torso: 90, head: -6, ankle: [23, 140], foot: 180, hand: [162, 157] }),
      S({ hip: [104, 139], torso: 90, head: -6, ankle: [54, 100], foot: 100, hand: [162, 157] }),
    ],
    props: [
      { k: 'rect', x: 28, y: 146, w: 146, h: 7 },
      { k: 'line', pts: [[44, 153], [44, 184]] },
      { k: 'line', pts: [[156, 153], [156, 184]] },
      { k: 'plate', j: 'ankle', dx: 0, dy: -7, r: 6 },
    ],
    load: 'none',
    times: LIFT_UP,
  },
  nordic: {
    frames: [
      S({ hip: [80, 138], torso: 0, ankle: [40, 180], foot: 180, hand: SH(-14, 9) }),
      S({ hip: [107, 148], torso: 42, ankle: [40, 180], foot: 180, hand: SH(-2, 50) }),
    ],
    load: 'none',
    times: [2, 1.2],
  },
  calf: {
    frames: [
      S({ hip: [99, 96], toe: [112, 176], foot: 74, hand: SIDES }),
      S({ hip: [101, 83], toe: [112, 176], foot: 128, hand: SIDES }),
    ],
    props: [{ k: 'box', x: 102, y: 177, w: 46, h: 9 }],
    load: 'none',
    times: [0.8, 1.2],
    holds: [0.2, 0.5],
  },
  seatedcalf: {
    frames: [
      S({ hip: [76, 137], toe: [130, 176], foot: 74, hand: [96, 128] }),
      S({ hip: [76, 137], toe: [130, 176], foot: 124, hand: [96, 125] }),
    ],
    props: [{ k: 'box', x: 118, y: 177, w: 32, h: 9 }, ...SEAT(76, 140, false), { k: 'plate', j: 'knee', dx: 2, dy: -9, r: 6 }],
    load: 'none',
    times: [0.8, 1.2],
    holds: [0.2, 0.5],
  },

  // ---- hinges ----------------------------------------------------------------
  deadlift: {
    frames: [S({ hip: [72, 134], torso: 58, hand: [104, 166] }), S({ hip: [98, 99], torso: -2, hand: [101, 104] })],
    load: 'bb',
    times: LIFT_UP,
    holds: [0.5, 0.4],
  },
  rackpull: {
    frames: [S({ hip: [84, 115], torso: 42, hand: [104, 140] }), S({ hip: [98, 99], torso: -2, hand: [101, 104] })],
    props: [{ k: 'line', pts: [[150, 40], [150, 184]], w: 5 }, { k: 'line', pts: [[140, 148], [156, 148]], w: 4 }],
    load: 'bb',
    times: LIFT_UP,
  },
  rdl: {
    frames: [S({ hip: [98, 99], torso: -2, hand: [101, 104] }), S({ hip: [72, 106], torso: 74, hand: [108, 152] })],
    load: 'bb',
    plate: 13,
    times: [1.6, 1.1],
  },
  goodmorning: {
    frames: [
      S({ torso: 4, bar: SH(-5, -10), hand: SH(-4, -7), elbow: -1 }),
      S({ hip: [80, 104], torso: 78, bar: SH(-5, -10), hand: SH(-4, -7), elbow: -1 }),
    ],
    load: 'bb',
    plate: 12,
    times: [1.6, 1.1],
  },
  kbswing: {
    frames: [S({ hip: [70, 118], torso: 62, hand: [86, 150] }), S({ hip: [97, 99], torso: -4, hand: [150, 58] })],
    load: 'kb',
    times: [0.55, 0.55],
    holds: [0.05, 0.1],
  },
  hipthrust: {
    frames: [
      S({ hip: [92, 170], torso: 301, head: 20, ankle: [140, 181], hand: HP(2, 14) }),
      S({ hip: [100, 140], torso: 270, head: 30, ankle: [140, 181], hand: HP(2, 14) }),
    ],
    props: [{ k: 'rect', x: 18, y: 148, w: 44, h: 8 }, { k: 'line', pts: [[40, 156], [40, 184]] }],
    load: 'bb',
    plate: 13,
    times: LIFT_UP,
    holds: [0.3, 0.6],
  },
  kickback: {
    frames: [
      S({ hip: [92, 102], torso: 28, ankle: [98, 181], ankle2: [100, 181], hand: [142, 96] }),
      S({ hip: [92, 102], torso: 28, ankle: [22, 138], foot: 150, ankle2: [100, 181], hand: [142, 96] }),
    ],
    props: [TOWER(178), { k: 'pulley', at: [172, 174] }, { k: 'cable', from: [172, 174], j: 'ankle' }],
    load: 'none',
    times: LIFT_UP,
  },
  hyper: {
    // face-down on a 45° bench: hips on the pad, heels hooked behind, fold forward then rise to a straight line
    frames: [
      S({ hip: [100, 112], torso: 44, ankle: [44, 168], foot: 200, hand: SH(-14, 8) }),
      S({ hip: [100, 112], torso: 140, head: 10, ankle: [44, 168], foot: 200, hand: SH(-14, 8) }),
    ],
    props: [
      { k: 'line', pts: [[96, 158], [96, 184]], w: 5 },
      { k: 'line', pts: [[96, 158], [50, 182]], w: 5 },
      { k: 'line', pts: [[93, 146], [117, 123]], w: 10 },
      { k: 'line', pts: [[103, 138], [96, 158]], w: 5 },
      { k: 'line', pts: [[38, 176], [52, 162]], w: 7 },
    ],
    load: 'none',
    times: [1.5, 1.1],
  },

  // ---- pressing ----------------------------------------------------------------
  bench: {
    frames: [S({ ...LIE, hand: [50, 84] }), S({ ...LIE, hand: [54, 127] })],
    props: BENCH,
    load: 'bb',
    plate: 14,
    times: LIFT_DOWN,
  },
  incline: {
    frames: [S({ ...INC, hand: [56, 62] }), S({ ...INC, hand: [68, 104] })],
    props: [{ k: 'line', pts: [[108, 150], [52, 115]], w: 8 }, { k: 'line', pts: [[96, 154], [96, 184]] }],
    load: 'bb',
    plate: 14,
    times: LIFT_DOWN,
  },
  dbfly: {
    // seen from above: lying on the bench, arms open wide then come together over the chest
    frames: [F({ uArm: 150, fArm: 290, thigh: 166, shin: 176 }), F({ uArm: 92, fArm: 100, thigh: 166, shin: 176 })],
    props: [{ k: 'rect', x: 84, y: 34, w: 32, h: 118 }],
    load: 'db',
    floor: false,
    times: LIFT_DOWN,
  },
  skullcrusher: {
    frames: [S({ ...LIE, hand: [40, 84] }), S({ ...LIE, hand: [22, 122] })],
    props: BENCH,
    load: 'bb',
    plate: 9,
    times: LIFT_DOWN,
  },
  pullover: {
    frames: [S({ ...LIE, hand: [44, 85] }), S({ ...LIE, hand: [-8, 150] })],
    props: BENCH,
    load: 'db',
    times: LIFT_DOWN,
  },
  ohp: {
    frames: [S({ hand: SH(1, 8) }), S({ hand: SH(55, 1) })],
    load: 'bb',
    plate: 13,
    times: LIFT_UP,
  },
  dbpress: {
    frames: [S({ hand: SH(2, 7) }), S({ hand: SH(55, 2) })],
    load: 'db',
    times: LIFT_UP,
  },
  machinepress: {
    frames: [
      S({ hip: [78, 133], torso: -6, ankle: [118, 177], hand: SH(-4, 10) }),
      S({ hip: [78, 133], torso: -6, ankle: [118, 177], hand: SH(-4, 55) }),
    ],
    props: [...SEAT(80, 136), { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
    times: LIFT_UP,
  },
  pushup: {
    frames: [
      S({ hip: [109, 138], torso: 69, head: 4, toe: [30, 182], foot: 178, hand: [146, 181] }),
      S({ hip: [111, 159], torso: 84, head: 6, toe: [30, 182], foot: 178, hand: [146, 181] }),
    ],
    load: 'none',
    times: [1.1, 0.8],
  },
  dip: {
    frames: [
      S({ hip: [100, 113], torso: 6, ankle: [80, 178], hand: [106, 120] }),
      S({ hip: [94, 140], torso: 24, ankle: [74, 203], hand: [106, 120] }),
    ],
    props: [{ k: 'line', pts: [[80, 122], [136, 122]], w: 4 }, { k: 'line', pts: [[130, 122], [130, 210]] }],
    load: 'none',
    floor: false,
    times: LIFT_DOWN,
  },
  benchdip: {
    frames: [
      S({ hip: [66, 124], torso: 0, ankle: [126, 181], hand: [58, 130] }),
      S({ hip: [68, 152], torso: 2, ankle: [126, 181], hand: [58, 130] }),
    ],
    props: [{ k: 'rect', x: 14, y: 132, w: 52, h: 7 }, { k: 'line', pts: [[38, 139], [38, 184]] }],
    load: 'none',
    times: LIFT_DOWN,
  },

  // ---- pulling -------------------------------------------------------------------
  pullup: {
    frames: [
      S({ hip: [108, 133], torso: 0, ankle: [100, 213], hand: [110, 26] }),
      S({ hip: [100, 96], torso: 4, ankle: [90, 175], hand: [110, 26] }),
    ],
    props: BAR_TOP(26),
    load: 'none',
    floor: false,
    times: LIFT_UP,
    holds: [0.4, 0.4],
  },
  invertedrow: {
    // face-up under a bar at waist height, body straight from heels to head, chest pulls to the bar
    frames: [
      S({ hip: [113, 157], torso: 288, head: 4, ankle: [188, 181], foot: 20, hand: [62, 84], elbow: 1 }),
      S({ hip: [113, 136], torso: 301, head: 6, ankle: [188, 181], foot: 20, hand: [62, 84], elbow: 1 }),
    ],
    props: [{ k: 'line', pts: [[28, 84], [100, 84]], w: 4 }, { k: 'line', pts: [[34, 84], [34, 184]] }],
    load: 'none',
    times: LIFT_UP,
  },
  row: {
    frames: [S({ hip: [70, 112], torso: 68, hand: [110, 152] }), S({ hip: [70, 112], torso: 68, hand: [96, 122] })],
    load: 'bb',
    plate: 13,
    times: LIFT_UP,
  },
  pulldown: {
    frames: [
      S({ hip: [92, 142], torso: -8, ankle: [128, 180], hand: [100, 30] }),
      S({ hip: [92, 142], torso: -12, ankle: [128, 180], hand: SH(0, 13) }),
    ],
    props: [
      { k: 'rect', x: 72, y: 145, w: 40, h: 7 },
      { k: 'line', pts: [[92, 152], [92, 184]] },
      { k: 'rect', x: 116, y: 124, w: 20, h: 6 },
      { k: 'pulley', at: [100, 8] },
      { k: 'cable', from: [100, 8], j: 'hand' },
      { k: 'plate', j: 'hand', r: 4 },
    ],
    load: 'none',
    times: LIFT_UP,
  },
  cablerow: {
    frames: [
      S({ hip: [70, 160], torso: 20, ankle: [146, 160], foot: 0, hand: [150, 118] }),
      S({ hip: [70, 160], torso: -6, ankle: [146, 160], foot: 0, hand: SH(-22, 18) }),
    ],
    props: [
      { k: 'rect', x: 50, y: 163, w: 40, h: 7 },
      { k: 'line', pts: [[156, 132], [156, 184]], w: 4 },
      { k: 'pulley', at: [184, 130] },
      { k: 'cable', from: [184, 130], j: 'hand' },
      { k: 'plate', j: 'hand', r: 4 },
    ],
    load: 'none',
    times: LIFT_UP,
  },
  straightarm: {
    frames: [S({ hip: [94, 99], torso: 14, hand: [150, 24] }), S({ hip: [94, 99], torso: 14, hand: [104, 106] })],
    props: [TOWER(178), { k: 'pulley', at: [172, 22] }, { k: 'cable', from: [172, 22], j: 'hand' }, { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
    times: LIFT_UP,
  },
  facepull: {
    frames: [S({ hand: SH(0, 54) }), S({ hand: SH(16, 10), elbow: -1 })],
    props: [TOWER(178), { k: 'pulley', at: [172, 34] }, { k: 'cable', from: [172, 34], j: 'hand' }, { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
    times: LIFT_UP,
  },
  shrug: {
    frames: [F(), F({ shrug: 8 })],
    load: 'db',
    times: [0.7, 1.1],
    holds: [0.2, 0.5],
  },
  uprightrow: {
    frames: [F({ uArm: 192, fArm: 186 }), F({ uArm: 108, fArm: 222 })],
    load: 'bb',
    times: LIFT_UP,
  },
  hangraise: {
    frames: [S({ hip: [104, 133], ankle: [104, 214], hand: [106, 26] }), S({ hip: [104, 133], ankle: [184, 128], hand: [106, 26] })],
    props: BAR_TOP(26),
    load: 'none',
    floor: false,
    times: LIFT_UP,
  },
  kneeraise: {
    frames: [S({ hip: [104, 133], ankle: [104, 214], hand: [106, 26] }), S({ hip: [104, 133], ankle: [142, 150], hand: [106, 26] })],
    props: BAR_TOP(26),
    load: 'none',
    floor: false,
    times: LIFT_UP,
  },

  // ---- arms & shoulders ----------------------------------------------------------
  curl: {
    frames: [S({ hand: [100, 105] }), S({ hand: [114, 62] })],
    load: 'db',
    times: LIFT_UP,
  },
  bbcurl: {
    frames: [S({ hand: [100, 105] }), S({ hand: [114, 62] })],
    load: 'bb',
    plate: 9,
    times: LIFT_UP,
  },
  pushdown: {
    frames: [S({ torso: 6, hand: [120, 70] }), S({ torso: 6, hand: [104, 106] })],
    props: [TOWER(178), { k: 'pulley', at: [172, 16] }, { k: 'cable', from: [172, 16], j: 'hand' }, { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
    times: LIFT_UP,
  },
  ohtext: {
    frames: [S({ hand: [82, 40] }), S({ hand: [94, -7] })],
    load: 'db',
    times: LIFT_UP,
  },
  raise: {
    frames: [F({ uArm: 172, fArm: 172 }), F({ uArm: 96, fArm: 94 })],
    load: 'db',
    times: LIFT_UP,
  },
  frontraise: {
    frames: [S({ hand: [100, 105] }), S({ hand: [152, 52] })],
    load: 'db',
    times: LIFT_UP,
  },
  reversefly: {
    frames: [F({ uArm: 162, fArm: 196 }), F({ uArm: 92, fArm: 94 })],
    load: 'db',
    times: LIFT_UP,
  },
  fly: {
    frames: [F({ uArm: 100, fArm: 112 }), F({ uArm: 152, fArm: 214 })],
    props: [TOWER(10), TOWER(190), { k: 'pulley', at: [16, 46] }, { k: 'pulley', at: [184, 46] }, { k: 'cable', from: [16, 46], j: 'handL' }, { k: 'cable', from: [184, 46], j: 'handR' }],
    load: 'none',
    times: LIFT_UP,
  },

  // ---- core ------------------------------------------------------------------------
  crunch: {
    frames: [
      S({ hip: [104, 176], torso: 270, head: 4, ankle: [142, 181], hand: SH(-12, 9) }),
      S({ hip: [104, 176], torso: 300, head: 16, ankle: [142, 181], hand: SH(-12, 9) }),
    ],
    load: 'none',
    times: [0.8, 1.1],
  },
  situp: {
    frames: [
      S({ hip: [104, 176], torso: 270, head: 4, ankle: [142, 181], hand: SH(-12, 9) }),
      S({ hip: [104, 176], torso: 352, head: 10, ankle: [142, 181], hand: SH(-12, 9) }),
    ],
    load: 'none',
    times: [1, 1.2],
  },
  cablecrunch: {
    frames: [
      S({ hip: [96, 138], torso: 8, ankle: [56, 180], foot: 180, hand: SH(8, 7) }),
      S({ hip: [98, 140], torso: 64, head: 20, ankle: [56, 180], foot: 180, hand: SH(8, 7) }),
    ],
    props: [TOWER(178), { k: 'pulley', at: [150, 10] }, { k: 'cable', from: [150, 10], j: 'hand' }],
    load: 'none',
    times: [0.9, 1.3],
  },
  plank: {
    frames: [
      S({ hip: [113, 157], torso: 83, head: 2, toe: [32, 182], foot: 178, hand: [190, 180], elbow: 1 }),
      S({ hip: [113, 155], torso: 82, head: 2, toe: [32, 182], foot: 178, hand: [190, 180], elbow: 1 }),
    ],
    load: 'none',
    times: [1.8, 1.8],
    holds: [0.2, 0.2],
  },
  mountainclimber: {
    frames: [
      S({ hip: [104, 140], torso: 72, head: 4, toe: [34, 182], foot: 178, toe2: [118, 182], foot2: 160, hand: [148, 181] }),
      S({ hip: [104, 140], torso: 72, head: 4, toe: [118, 182], foot: 160, toe2: [34, 182], foot2: 178, hand: [148, 181] }),
    ],
    load: 'none',
    times: [0.35, 0.35],
    holds: [0.05, 0.05],
  },
  abwheel: {
    frames: [
      S({ hip: [62, 137], torso: 32, ankle: [20, 180], foot: 180, hand: [100, 172] }),
      S({ hip: [84, 150], torso: 80, head: 4, ankle: [20, 180], foot: 180, hand: [180, 172] }),
    ],
    props: [{ k: 'plate', j: 'hand', r: 7, dy: 2 }],
    load: 'none',
    times: [1.4, 1.1],
  },
  twist: {
    frames: [F({ uArm: 48, fArm: 48, uArmL: 70, fArmL: 70, lean: -6 }), F({ uArm: 210, fArm: 210, uArmL: 228, fArmL: 228, lean: 6 })],
    props: [{ k: 'pulley', at: [176, 30] }, { k: 'cable', from: [176, 30], j: 'handR' }],
    load: 'none',
    times: [0.9, 1.2],
  },

  // ---- olympic & power ---------------------------------------------------------------
  clean: {
    frames: [
      S({ hip: [72, 134], torso: 58, hand: [104, 166] }),
      S({ hip: [101, 94], torso: -8, toe: [111, 182], foot: 125, hand: [103, 108] }),
      S({ hip: [79, 140], torso: 14, bar: SH(-3, 12), hand: SH(12, 5), elbow: 1 }),
    ],
    plate: 12,
    load: 'bb',
    mode: 'cycle',
    times: [0.7, 0.35, 1.2],
    holds: [0.4, 0.05, 0.6],
  },
  snatch: {
    frames: [
      S({ hip: [70, 134], torso: 60, hand: [106, 166] }),
      S({ hip: [101, 94], torso: -8, toe: [111, 182], foot: 125, hand: [103, 102] }),
      S({ hip: [76, 140], torso: 16, hand: SH(56, -4) }),
    ],
    load: 'bb',
    mode: 'cycle',
    times: [0.7, 0.4, 1.2],
    holds: [0.4, 0.05, 0.6],
  },
  thruster: {
    frames: [S({ hip: [79, 142], torso: 16, bar: SH(-3, 12), hand: SH(12, 5), elbow: 1 }), S({ hand: SH(55, 1) })],
    load: 'bb',
    plate: 12,
    times: [0.8, 1.2],
  },
  boxjump: {
    frames: [
      S({ hip: [72, 126], torso: 42, hand: [58, 128] }),
      S({ hip: [110, 92], torso: 12, ankle: [120, 150], hand: [146, 40] }),
      S({ hip: [116, 120], torso: 28, ankle: [140, 149], hand: SH(-2, 52) }),
    ],
    props: [{ k: 'box', x: 118, y: 153, w: 56, h: 33 }],
    load: 'none',
    mode: 'cycle',
    times: [0.45, 0.45, 1],
    holds: [0.3, 0, 0.5],
  },

  // ---- cardio -------------------------------------------------------------------------
  run: {
    frames: [
      S({ hip: [100, 98], torso: 10, ankle: [128, 168], ankle2: [62, 150], knee2: -1, hand: [82, 104], hand2: [126, 76] }),
      S({ hip: [100, 95], torso: 10, ankle: [62, 150], ankle2: [128, 168], hand: [126, 76], hand2: [82, 104] }),
    ],
    load: 'none',
    floor: true,
    times: [0.36, 0.36],
    holds: [0, 0],
  },
  carry: {
    frames: [
      S({ hip: [100, 100], ankle: [114, 181], ankle2: [86, 181], hand: SIDES }),
      S({ hip: [100, 100], ankle: [86, 181], ankle2: [114, 181], hand: SIDES }),
    ],
    load: 'db',
    times: [0.5, 0.5],
    holds: [0, 0],
  },
  stairs: {
    frames: [
      S({ hip: [96, 102], torso: 10, ankle: [118, 166], ankle2: [92, 181], hand: [132, 104] }),
      S({ hip: [96, 99], torso: 10, ankle: [92, 181], ankle2: [118, 166], hand: [132, 104] }),
    ],
    props: [{ k: 'line', pts: [[40, 184], [40, 170], [80, 170], [80, 156], [120, 156]], w: 3 }],
    load: 'none',
    times: [0.6, 0.6],
    holds: [0.05, 0.05],
  },
  bike: {
    frames: [0, 90, 180, 270].map((deg) => {
      const r = (deg * Math.PI) / 180
      const p: Vec = [110 + Math.cos(r) * 16, 160 + Math.sin(r) * 16]
      const q: Vec = [110 - Math.cos(r) * 16, 160 - Math.sin(r) * 16]
      return S({ hip: [82, 104], torso: 38, ankle: p, ankle2: q, hand: [140, 100] })
    }),
    props: [
      { k: 'circle', x: 132, y: 162, r: 17 },
      { k: 'line', pts: [[80, 112], [104, 160], [140, 104], [150, 98]], w: 5 },
      { k: 'line', pts: [[104, 160], [104, 184]], w: 5 },
      { k: 'line', pts: [[62, 184], [156, 184]], w: 5 },
      { k: 'rect', x: 68, y: 106, w: 24, h: 6 },
    ],
    load: 'none',
    mode: 'cycle',
    times: [0.28],
    holds: [0],
  },
  rower: {
    frames: [
      S({ hip: [98, 162], torso: 22, ankle: [142, 166], foot: 20, hand: [150, 128] }),
      S({ hip: [64, 162], torso: -22, ankle: [142, 166], foot: 20, hand: SH(-14, 16) }),
    ],
    props: [{ k: 'line', pts: [[30, 172], [186, 172]], w: 4 }, { k: 'pulley', at: [182, 150] }, { k: 'cable', from: [182, 150], j: 'hand' }],
    load: 'none',
    times: [0.8, 1.2],
    holds: [0.1, 0.1],
  },
  rope: {
    frames: [S({ hand: [116, 112], foot: 100 }), S({ hip: [96, 91], ankle: [96, 173], hand: [116, 104], foot: 110 })],
    load: 'none',
    times: [0.22, 0.22],
    holds: [0, 0],
  },
  abduction: {
    frames: [
      F({ seated: true, thigh: 172, shin: 180, uArm: 172, fArm: 172, anchor: { j: 'pelvis', x: 100, y: 128 } }),
      F({ seated: true, thigh: 120, shin: 172, uArm: 172, fArm: 172, anchor: { j: 'pelvis', x: 100, y: 128 } }),
    ],
    props: [{ k: 'rect', x: 66, y: 130, w: 68, h: 7 }, { k: 'plate', j: 'kneeR', r: 5, dx: 6 }, { k: 'plate', j: 'kneeL', r: 5, dx: -6 }],
    load: 'none',
    times: LIFT_UP,
  },
}

// ---- exercise → animation ---------------------------------------------------

const MAP: Record<string, [string, Load?]> = {
  'bench-press': ['bench'],
  'decline-bench-press': ['bench'],
  'smith-bench-press': ['bench'],
  'close-grip-bench': ['bench'],
  'db-bench-press': ['bench', 'db'],
  'incline-bench-press': ['incline'],
  'incline-db-press': ['incline', 'db'],
  'db-fly': ['dbfly'],
  'chest-press-machine': ['machinepress'],
  'pec-deck': ['fly'],
  'cable-fly': ['fly'],
  'push-up': ['pushup'],
  dip: ['dip'],
  'triceps-dip': ['dip'],
  'bench-dip': ['benchdip'],
  'overhead-press': ['ohp'],
  'push-press': ['ohp'],
  'machine-shoulder-press': ['ohp', 'none'],
  'db-shoulder-press': ['dbpress'],
  'arnold-press': ['dbpress'],
  'lateral-raise': ['raise'],
  'cable-lateral-raise': ['raise'],
  'front-raise': ['frontraise'],
  'rear-delt-fly': ['reversefly'],
  'reverse-pec-deck': ['reversefly', 'none'],
  'face-pull': ['facepull'],
  'upright-row': ['uprightrow'],
  deadlift: ['deadlift'],
  'sumo-deadlift': ['deadlift'],
  'trap-bar-deadlift': ['deadlift'],
  'rack-pull': ['rackpull'],
  'good-morning': ['goodmorning'],
  'romanian-deadlift': ['rdl'],
  'db-romanian-deadlift': ['rdl', 'db'],
  'barbell-row': ['row'],
  'pendlay-row': ['row'],
  't-bar-row': ['row'],
  'db-row': ['row', 'db'],
  'inverted-row': ['invertedrow'],
  'seated-cable-row': ['cablerow'],
  'machine-row': ['cablerow'],
  'lat-pulldown': ['pulldown'],
  'straight-arm-pulldown': ['straightarm'],
  'db-pullover': ['pullover'],
  'barbell-shrug': ['shrug', 'bb'],
  'db-shrug': ['shrug'],
  'pull-up': ['pullup'],
  'chin-up': ['pullup'],
  'assisted-pull-up': ['pullup'],
  'back-extension': ['hyper'],
  'barbell-curl': ['bbcurl'],
  'ez-bar-curl': ['bbcurl'],
  'preacher-curl': ['bbcurl'],
  'reverse-curl': ['bbcurl'],
  'wrist-curl': ['bbcurl'],
  'db-curl': ['curl'],
  'hammer-curl': ['curl'],
  'incline-db-curl': ['curl'],
  'concentration-curl': ['curl'],
  'cable-curl': ['curl', 'none'],
  'skull-crusher': ['skullcrusher'],
  'triceps-pushdown': ['pushdown'],
  'rope-pushdown': ['pushdown'],
  'overhead-triceps-ext': ['ohtext'],
  'cable-overhead-ext': ['ohtext', 'none'],
  'farmers-walk': ['carry'],
  squat: ['squat'],
  'smith-squat': ['squat'],
  'hack-squat': ['squat', 'none'],
  'front-squat': ['frontsquat'],
  'goblet-squat': ['goblet'],
  'bodyweight-squat': ['bwsquat'],
  'pistol-squat': ['pistol'],
  'leg-press': ['legpress'],
  'leg-press-calf-raise': ['calf'],
  'bulgarian-split-squat': ['splitsquat'],
  'barbell-lunge': ['lunge', 'none'],
  'db-lunge': ['lunge'],
  'step-up': ['stepup'],
  'leg-extension': ['legext'],
  'lying-leg-curl': ['legcurl'],
  'seated-leg-curl': ['seatedlegcurl'],
  'nordic-curl': ['nordic'],
  'hip-thrust': ['hipthrust'],
  'glute-bridge': ['hipthrust'],
  'cable-kickback': ['kickback'],
  'hip-abduction': ['abduction'],
  'hip-adduction': ['abduction'],
  'standing-calf-raise': ['calf'],
  'seated-calf-raise': ['seatedcalf'],
  'calf-raise-bw': ['calf'],
  'cable-crunch': ['cablecrunch'],
  'ab-crunch-machine': ['crunch'],
  crunch: ['crunch'],
  'dead-bug': ['crunch'],
  'sit-up': ['situp'],
  'russian-twist': ['twist'],
  woodchopper: ['twist'],
  'hanging-leg-raise': ['hangraise'],
  'hanging-knee-raise': ['kneeraise'],
  'ab-wheel': ['abwheel'],
  plank: ['plank'],
  'side-plank': ['plank'],
  'mountain-climber': ['mountainclimber'],
  'power-clean': ['clean'],
  'clean-and-jerk': ['clean'],
  snatch: ['snatch'],
  thruster: ['thruster'],
  'kb-swing': ['kbswing'],
  burpee: ['pushup'],
  'box-jump': ['boxjump'],
  running: ['run'],
  cycling: ['bike'],
  'rowing-machine': ['rower'],
  elliptical: ['stairs'],
  'stair-climber': ['stairs'],
  'jump-rope': ['rope'],
}

const BY_POSE: Record<string, string> = {
  bench: 'bench',
  incline: 'incline',
  press: 'ohp',
  squat: 'squat',
  deadlift: 'deadlift',
  row: 'row',
  pullup: 'pullup',
  dip: 'dip',
  pushup: 'pushup',
  curl: 'curl',
  pushdown: 'pushdown',
  raise: 'raise',
  fly: 'fly',
  lunge: 'lunge',
  legpress: 'legpress',
  legext: 'legext',
  legcurl: 'legcurl',
  calf: 'calf',
  hipthrust: 'hipthrust',
  pulldown: 'pulldown',
  shrug: 'shrug',
  crunch: 'crunch',
  plank: 'plank',
  hangraise: 'hangraise',
  kettlebell: 'kbswing',
  run: 'run',
  bike: 'bike',
  rower: 'rower',
  rope: 'rope',
  stairs: 'stairs',
  jump: 'boxjump',
  olympic: 'clean',
  machinepress: 'machinepress',
  facepull: 'facepull',
  legspread: 'abduction',
  carry: 'carry',
  abwheel: 'abwheel',
  hyper: 'hyper',
  twist: 'twist',
  dumbbell: 'curl',
  barbell: 'deadlift',
}

const SEGMENTS: Record<Muscle, Segment> = {
  chest: 'torso',
  lats: 'torso',
  upper_back: 'torso',
  lower_back: 'torso',
  traps: 'torso',
  abs: 'torso',
  obliques: 'torso',
  shoulders: 'uArm',
  biceps: 'uArm',
  triceps: 'uArm',
  forearms: 'fArm',
  quads: 'thigh',
  hamstrings: 'thigh',
  glutes: 'thigh',
  adductors: 'thigh',
  calves: 'shin',
}

/** Body segments to light up for an exercise (primary muscles only). */
export function highlightSegments(ex: Exercise, color: string): Partial<Record<Segment, string>> {
  const out: Partial<Record<Segment, string>> = {}
  for (const m of ex.primary) out[SEGMENTS[m]] = color
  return out
}

function defaultLoad(ex: Exercise): Load | undefined {
  if (ex.equipment === 'barbell') return 'bb'
  if (ex.equipment === 'dumbbell') return 'db'
  if (ex.equipment === 'kettlebell') return 'kb'
  if (ex.equipment === 'bodyweight' || ex.equipment === 'cable' || ex.equipment === 'machine') return 'none'
  return undefined
}

export function animKeyFor(ex: Exercise, pose: string): { key: string; load?: Load } {
  if (ex.anim && ANIMS[ex.anim]) return { key: ex.anim, load: ex.animLoad ?? defaultLoad(ex) }
  const m = MAP[ex.id]
  if (m) return { key: m[0], load: m[1] }
  return { key: BY_POSE[pose] ?? 'curl', load: ex.equipment === 'barbell' ? 'bb' : ex.equipment === 'dumbbell' ? 'db' : ex.equipment === 'kettlebell' ? 'kb' : undefined }
}

/** Builds the renderable animation, adding what the hands hold. */
export function buildAnim(key: string, loadOverride?: Load): FormAnim {
  const def = ANIMS[key] ?? ANIMS.curl
  const load = loadOverride ?? def.load ?? 'none'
  const front = def.frames[0].view === 'front'
  const props: Prop[] = [...(def.props ?? [])]
  if (load === 'bb') {
    if (front) props.push({ k: 'between', a: 'handL', b: 'handR', ext: 26, w: 4 })
    else props.push({ k: 'plate', j: 'bar', r: def.plate ?? 15 })
  } else if (load === 'db') {
    if (front) props.push({ k: 'db', j: 'handR', dy: 3 }, { k: 'db', j: 'handL', dy: 3 })
    else props.push({ k: 'db', j: 'hand' })
  } else if (load === 'kb') props.push({ k: 'kb', j: 'hand' })
  return { frames: def.frames, props, times: def.times, holds: def.holds, mode: def.mode, floor: def.floor }
}
