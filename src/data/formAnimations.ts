import type { FormAnim, Prop, Segment } from '../components/FormAnimation'
import type { FrontPose, SidePose } from '../lib/figure'
import type { Exercise, Muscle } from '../types'

/** Side-view pose; standing upright on the floor unless overridden. */
const S = (o: Partial<SidePose> = {}): SidePose => ({
  torso: 0,
  thigh: 180,
  shin: 180,
  uArm: 180,
  fArm: 180,
  anchor: { j: 'ankle', x: 96, y: 182 },
  ...o,
})

/** Front-view pose; standing unless overridden. */
const F = (o: Partial<FrontPose> = {}): FrontPose => ({
  view: 'front',
  uArm: 178,
  fArm: 178,
  thigh: 174,
  shin: 180,
  anchor: { j: 'pelvis', x: 100, y: 100 },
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
  /** where a barbell sits if not in the hands */
  barAt?: { j: string; dx: number; dy: number }
  speed?: number
  hold?: number
  mode?: 'pingpong' | 'cycle'
  floor?: boolean
}

// ---- reusable scenery --------------------------------------------------
const BENCH: Prop[] = [
  { k: 'rect', x: 14, y: 148, w: 96, h: 7 },
  { k: 'line', pts: [[26, 155], [26, 184]] },
  { k: 'line', pts: [[98, 155], [98, 184]] },
]
const SEAT = (x: number, y: number, back = true): Prop[] => [
  { k: 'rect', x: x - 22, y, w: 44, h: 7 },
  { k: 'line', pts: [[x, y + 7], [x, 184]] },
  ...(back ? [{ k: 'line', pts: [[x - 18, y], [x - 22, y - 56]], w: 7 } as Prop] : []),
]
const PULLUP_BAR: Prop[] = [{ k: 'line', pts: [[50, 26], [170, 26]], w: 4 }]
const TOWER = (x: number): Prop => ({ k: 'line', pts: [[x, 12], [x, 184]], w: 5 })

// ---- lying on a bench (head left) --------------------------------------
const LYING = { torso: 270, thigh: 98, shin: 184, foot: 90, anchor: { j: 'hip', x: 92, y: 141 } } as const
const INCLINE = { torso: 302, thigh: 98, shin: 184, anchor: { j: 'hip', x: 100, y: 141 } } as const
const INCLINE_BENCH: Prop[] = [
  { k: 'line', pts: [[106, 150], [55, 118]], w: 8 },
  { k: 'line', pts: [[96, 152], [96, 184]] },
]

export const ANIMS: Record<string, AnimDef> = {
  // ---- squats & lunges
  squat: {
    frames: [S({ torso: 5, uArm: 215, fArm: 20 }), S({ torso: 38, thigh: 100, shin: 205, uArm: 248, fArm: 53 })],
    load: 'bb',
    barAt: { j: 'shoulder', dx: -6, dy: 1 },
    plate: 13,
  },
  frontsquat: {
    frames: [S({ torso: 2, uArm: 80, fArm: 250 }), S({ torso: 18, thigh: 100, shin: 210, uArm: 96, fArm: 266 })],
    load: 'bb',
    barAt: { j: 'shoulder', dx: 12, dy: 1 },
    plate: 12,
  },
  goblet: {
    frames: [S({ torso: 2, uArm: 160, fArm: 25 }), S({ torso: 22, thigh: 100, shin: 210, uArm: 180, fArm: 45 })],
    load: 'db',
  },
  bwsquat: {
    frames: [S({ uArm: 92, fArm: 92 }), S({ torso: 36, thigh: 100, shin: 205, uArm: 96, fArm: 96 })],
    load: 'none',
  },
  pistol: {
    frames: [S({ thigh2: 150, shin2: 150, uArm: 92, fArm: 92 }), S({ torso: 42, thigh: 95, shin: 212, thigh2: 78, shin2: 82, uArm: 96, fArm: 96 })],
    load: 'none',
  },
  lunge: {
    frames: [
      S({ thigh: 168, shin: 182, thigh2: 196, shin2: 200, anchor: { j: 'ankle', x: 112, y: 182 } }),
      S({ thigh: 100, shin: 175, thigh2: 198, shin2: 262, foot2: 180, anchor: { j: 'ankle', x: 112, y: 182 } }),
    ],
    load: 'db',
  },
  splitsquat: {
    frames: [
      S({ thigh: 165, shin: 180, thigh2: 215, shin2: 255, foot2: 220, anchor: { j: 'ankle', x: 118, y: 182 } }),
      S({ torso: 10, thigh: 98, shin: 172, thigh2: 192, shin2: 268, foot2: 230, anchor: { j: 'ankle', x: 118, y: 182 } }),
    ],
    props: [{ k: 'rect', x: 18, y: 142, w: 34, h: 7 }, { k: 'line', pts: [[34, 149], [34, 184]] }],
    load: 'db',
  },
  stepup: {
    frames: [
      S({ torso: 15, thigh: 115, shin: 178, thigh2: 190, shin2: 182, anchor: { j: 'ankle', x: 128, y: 160 } }),
      S({ thigh: 180, shin: 180, thigh2: 140, shin2: 210, anchor: { j: 'ankle', x: 128, y: 160 } }),
    ],
    props: [{ k: 'box', x: 108, y: 164, w: 52, h: 22 }],
    load: 'db',
  },
  legpress: {
    frames: [
      S({ torso: 312, thigh: 22, shin: 122, foot: 321, uArm: 160, fArm: 120, anchor: { j: 'hip', x: 70, y: 142 } }),
      S({ torso: 312, thigh: 60, shin: 64, foot: 321, uArm: 160, fArm: 120, anchor: { j: 'hip', x: 70, y: 142 } }),
    ],
    props: [
      { k: 'line', pts: [[62, 150], [32, 112]], w: 8 },
      { k: 'rect', x: 52, y: 147, w: 30, h: 7 },
      { k: 'line', pts: [[96, 170], [178, 96]], w: 3 },
      { k: 'seg', j: 'ankle', a: 321, len: 40, dx: 3, dy: 3, w: 6 },
    ],
    load: 'none',
  },
  legext: {
    frames: [
      S({ torso: -4, thigh: 90, shin: 182, uArm: 172, fArm: 150, anchor: { j: 'hip', x: 82, y: 132 } }),
      S({ torso: -4, thigh: 90, shin: 96, foot: 10, uArm: 172, fArm: 150, anchor: { j: 'hip', x: 82, y: 132 } }),
    ],
    props: [...SEAT(86, 135), { k: 'plate', j: 'ankle', dx: 2, dy: 6, r: 6 }],
    load: 'none',
  },
  seatedlegcurl: {
    frames: [
      S({ torso: -4, thigh: 90, shin: 98, foot: 10, uArm: 172, fArm: 150, anchor: { j: 'hip', x: 82, y: 132 } }),
      S({ torso: -4, thigh: 90, shin: 205, uArm: 172, fArm: 150, anchor: { j: 'hip', x: 82, y: 132 } }),
    ],
    props: [...SEAT(86, 135), { k: 'plate', j: 'ankle', dx: 4, dy: 2, r: 6 }],
    load: 'none',
  },
  legcurl: {
    frames: [
      S({ torso: 270, head: 262, thigh: 90, shin: 90, foot: 180, uArm: 180, fArm: 160, anchor: { j: 'hip', x: 100, y: 140 } }),
      S({ torso: 270, head: 262, thigh: 92, shin: 8, foot: 100, uArm: 180, fArm: 160, anchor: { j: 'hip', x: 100, y: 140 } }),
    ],
    props: [
      { k: 'rect', x: 24, y: 147, w: 132, h: 7 },
      { k: 'line', pts: [[40, 154], [40, 184]] },
      { k: 'line', pts: [[140, 154], [140, 184]] },
      { k: 'plate', j: 'ankle', dx: 0, dy: -7, r: 6 },
    ],
    load: 'none',
  },
  nordic: {
    frames: [
      S({ thigh: 180, shin: 270, foot: 180, uArm: 160, fArm: 120, anchor: { j: 'knee', x: 80, y: 180 } }),
      S({ torso: 58, thigh: 238, shin: 270, foot: 180, uArm: 120, fArm: 110, anchor: { j: 'knee', x: 80, y: 180 } }),
    ],
    load: 'none',
  },
  calf: {
    frames: [
      S({ foot: 76, uArm: 160, fArm: 130, anchor: { j: 'toe', x: 112, y: 175 } }),
      S({ foot: 128, uArm: 160, fArm: 130, anchor: { j: 'toe', x: 112, y: 175 } }),
    ],
    props: [{ k: 'box', x: 102, y: 177, w: 44, h: 9 }],
    load: 'none',
  },
  seatedcalf: {
    frames: [
      S({ thigh: 90, shin: 180, foot: 76, uArm: 150, fArm: 110, anchor: { j: 'toe', x: 128, y: 170 } }),
      S({ thigh: 90, shin: 180, foot: 124, uArm: 150, fArm: 110, anchor: { j: 'toe', x: 128, y: 170 } }),
    ],
    props: [{ k: 'box', x: 116, y: 172, w: 30, h: 14 }, ...SEAT(78, 136, false), { k: 'plate', j: 'knee', dx: 2, dy: -9, r: 6 }],
    load: 'none',
  },

  // ---- hinges
  deadlift: {
    frames: [S({ torso: 56, thigh: 103, shin: 200 }), S({ torso: -2 })],
    load: 'bb',
    hold: 0.5,
  },
  rackpull: {
    frames: [S({ torso: 40, thigh: 150, shin: 190 }), S({ torso: -2 })],
    load: 'bb',
    props: [{ k: 'line', pts: [[150, 40], [150, 184]], w: 5 }],
  },
  rdl: {
    frames: [S({ torso: -2 }), S({ torso: 70, thigh: 128, shin: 190 })],
    load: 'bb',
    plate: 13,
  },
  goodmorning: {
    frames: [S({ torso: 3, uArm: 215, fArm: 20 }), S({ torso: 72, thigh: 165, shin: 188, uArm: 282, fArm: 88 })],
    load: 'bb',
    barAt: { j: 'shoulder', dx: -7, dy: 1 },
    plate: 12,
  },
  kbswing: {
    frames: [S({ torso: 62, thigh: 140, shin: 195, uArm: 168, fArm: 166 }), S({ torso: -3, uArm: 86, fArm: 86 })],
    load: 'kb',
    speed: 0.7,
    hold: 0.1,
  },
  hipthrust: {
    frames: [
      S({ torso: 292, head: 300, thigh: 48, shin: 172, uArm: 220, fArm: 250, anchor: { j: 'ankle', x: 136, y: 182 } }),
      S({ torso: 272, head: 300, thigh: 86, shin: 190, uArm: 220, fArm: 250, anchor: { j: 'ankle', x: 136, y: 182 } }),
    ],
    props: [
      { k: 'rect', x: 18, y: 148, w: 44, h: 8 },
      { k: 'line', pts: [[40, 156], [40, 184]] },
    ],
    load: 'bb',
    barAt: { j: 'hip', dx: 4, dy: -12 },
    plate: 14,
  },
  kickback: {
    frames: [
      S({ torso: 28, thigh: 172, shin: 185, uArm: 120, fArm: 100, anchor: { j: 'ankle2', x: 100, y: 182 } }),
      S({ torso: 28, thigh: 242, shin: 232, uArm: 120, fArm: 100, thigh2: 172, shin2: 185, anchor: { j: 'ankle2', x: 100, y: 182 } }),
    ],
    props: [TOWER(176), { k: 'pulley', at: [170, 172] }, { k: 'cable', from: [170, 172], j: 'ankle' }],
    load: 'none',
  },
  hyper: {
    frames: [
      S({ torso: 205, head: 200, thigh: 122, shin: 122, foot: 30, uArm: 300, fArm: 300, anchor: { j: 'hip', x: 96, y: 112 } }),
      S({ torso: 300, head: 300, thigh: 122, shin: 122, foot: 30, uArm: 120, fArm: 80, anchor: { j: 'hip', x: 96, y: 112 } }),
    ],
    props: [
      { k: 'line', pts: [[90, 122], [150, 168], [150, 184]], w: 5 },
      { k: 'rect', x: 84, y: 116, w: 22, h: 7 },
    ],
    load: 'none',
  },

  // ---- pressing
  bench: {
    frames: [S({ ...LYING, uArm: 152, fArm: 2 }), S({ ...LYING, uArm: 4, fArm: 4 })],
    props: BENCH,
    load: 'bb',
    plate: 14,
  },
  incline: {
    frames: [S({ ...INCLINE, uArm: 168, fArm: 22 }), S({ ...INCLINE, uArm: 14, fArm: 14 })],
    props: INCLINE_BENCH,
    load: 'bb',
    plate: 14,
  },
  dbfly: {
    frames: [S({ ...LYING, uArm: 118, fArm: 132 }), S({ ...LYING, uArm: 6, fArm: 356 })],
    props: BENCH,
    load: 'db',
  },
  skullcrusher: {
    frames: [S({ ...LYING, uArm: 345, fArm: 258 }), S({ ...LYING, uArm: 345, fArm: 350 })],
    props: BENCH,
    load: 'bb',
    plate: 9,
  },
  pullover: {
    frames: [S({ ...LYING, uArm: 256, fArm: 262 }), S({ ...LYING, uArm: 356, fArm: 356 })],
    props: BENCH,
    load: 'db',
  },
  ohp: {
    frames: [S({ uArm: 160, fArm: 350 }), S({ uArm: 4, fArm: 2 })],
    load: 'bb',
    plate: 14,
  },
  dbpress: {
    frames: [S({ uArm: 165, fArm: 355 }), S({ uArm: 6, fArm: 4 })],
    load: 'db',
  },
  machinepress: {
    frames: [
      S({ torso: -6, thigh: 90, shin: 180, uArm: 205, fArm: 82, anchor: { j: 'hip', x: 76, y: 132 } }),
      S({ torso: -6, thigh: 90, shin: 180, uArm: 86, fArm: 86, anchor: { j: 'hip', x: 76, y: 132 } }),
    ],
    props: [...SEAT(80, 135), { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
  },
  pushup: {
    frames: [
      S({ torso: 76, head: 80, thigh: 256, shin: 256, foot: 180, uArm: 180, fArm: 180, anchor: { j: 'hand', x: 150, y: 184 } }),
      S({ torso: 85, head: 88, thigh: 266, shin: 266, foot: 180, uArm: 232, fArm: 168, anchor: { j: 'hand', x: 150, y: 184 } }),
    ],
    load: 'none',
  },
  dip: {
    frames: [
      S({ torso: 6, thigh: 172, shin: 215, uArm: 180, fArm: 180, anchor: { j: 'hand', x: 104, y: 108 } }),
      S({ torso: 24, thigh: 160, shin: 220, uArm: 285, fArm: 180, anchor: { j: 'hand', x: 104, y: 108 } }),
    ],
    props: [{ k: 'line', pts: [[70, 110], [140, 110]], w: 4 }, { k: 'line', pts: [[132, 110], [132, 184]] }],
    floor: false,
    load: 'none',
  },
  benchdip: {
    frames: [
      S({ thigh: 90, shin: 175, uArm: 200, fArm: 195, anchor: { j: 'hand', x: 74, y: 142 } }),
      S({ thigh: 82, shin: 165, uArm: 290, fArm: 185, anchor: { j: 'hand', x: 74, y: 142 } }),
    ],
    props: [{ k: 'rect', x: 30, y: 144, w: 50, h: 7 }, { k: 'line', pts: [[54, 151], [54, 184]] }],
    floor: false,
    load: 'none',
  },

  // ---- pulling
  pullup: {
    frames: [
      S({ thigh: 176, shin: 198, uArm: 2, fArm: 0, anchor: { j: 'hand', x: 110, y: 26 } }),
      S({ thigh: 168, shin: 205, uArm: 160, fArm: 8, anchor: { j: 'hand', x: 110, y: 26 } }),
    ],
    props: PULLUP_BAR,
    floor: false,
    load: 'none',
    hold: 0.45,
  },
  invertedrow: {
    frames: [
      S({ torso: 66, head: 70, thigh: 246, shin: 246, foot: 160, uArm: 8, fArm: 8, anchor: { j: 'hand', x: 132, y: 104 } }),
      S({ torso: 66, head: 70, thigh: 246, shin: 246, foot: 160, uArm: 228, fArm: 18, anchor: { j: 'hand', x: 132, y: 104 } }),
    ],
    props: [{ k: 'line', pts: [[100, 104], [176, 104]], w: 4 }, { k: 'line', pts: [[170, 104], [170, 184]] }],
    floor: false,
    load: 'none',
  },
  row: {
    frames: [S({ torso: 66, thigh: 155, shin: 192 }), S({ torso: 66, thigh: 155, shin: 192, uArm: 228, fArm: 160 })],
    load: 'bb',
    plate: 13,
  },
  pulldown: {
    frames: [
      S({ torso: -6, thigh: 90, shin: 180, uArm: 8, fArm: 4, anchor: { j: 'hip', x: 92, y: 142 } }),
      S({ torso: -10, thigh: 90, shin: 180, uArm: 196, fArm: 22, anchor: { j: 'hip', x: 92, y: 142 } }),
    ],
    props: [
      { k: 'rect', x: 74, y: 145, w: 40, h: 7 },
      { k: 'line', pts: [[94, 152], [94, 184]] },
      { k: 'rect', x: 118, y: 124, w: 18, h: 6 },
      { k: 'pulley', at: [108, 10] },
      { k: 'cable', from: [108, 10], j: 'hand' },
      { k: 'plate', j: 'hand', r: 4 },
    ],
    load: 'none',
  },
  cablerow: {
    frames: [
      S({ torso: 18, thigh: 80, shin: 98, foot: 0, uArm: 86, fArm: 86, anchor: { j: 'hip', x: 70, y: 160 } }),
      S({ torso: -6, thigh: 80, shin: 98, foot: 0, uArm: 205, fArm: 94, anchor: { j: 'hip', x: 70, y: 160 } }),
    ],
    props: [
      { k: 'rect', x: 50, y: 163, w: 40, h: 7 },
      { k: 'line', pts: [[156, 130], [156, 184]], w: 4 },
      { k: 'pulley', at: [184, 150] },
      { k: 'cable', from: [184, 150], j: 'hand' },
      { k: 'plate', j: 'hand', r: 4 },
    ],
    load: 'none',
  },
  straightarm: {
    frames: [S({ torso: 18, uArm: 62, fArm: 62 }), S({ torso: 18, uArm: 172, fArm: 172 })],
    props: [TOWER(176), { k: 'pulley', at: [170, 28] }, { k: 'cable', from: [170, 28], j: 'hand' }, { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
  },
  facepull: {
    frames: [S({ uArm: 78, fArm: 78 }), S({ uArm: 262, fArm: 52 })],
    props: [TOWER(176), { k: 'pulley', at: [170, 58] }, { k: 'cable', from: [170, 58], j: 'hand' }, { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
  },
  shrug: {
    frames: [F(), F({ shrug: 8 })],
    load: 'db',
    speed: 0.8,
  },
  uprightrow: {
    frames: [F({ uArm: 192, fArm: 186 }), F({ uArm: 108, fArm: 222 })],
    load: 'bb',
  },
  hangraise: {
    frames: [
      S({ uArm: 2, fArm: 0, anchor: { j: 'hand', x: 104, y: 26 } }),
      S({ uArm: 6, fArm: 0, thigh: 92, shin: 92, anchor: { j: 'hand', x: 104, y: 26 } }),
    ],
    props: PULLUP_BAR,
    floor: false,
    load: 'none',
  },
  kneeraise: {
    frames: [
      S({ uArm: 2, fArm: 0, anchor: { j: 'hand', x: 104, y: 26 } }),
      S({ uArm: 6, fArm: 0, thigh: 80, shin: 178, anchor: { j: 'hand', x: 104, y: 26 } }),
    ],
    props: PULLUP_BAR,
    floor: false,
    load: 'none',
  },

  // ---- arms & shoulders
  curl: {
    frames: [S({ uArm: 178, fArm: 176 }), S({ uArm: 172, fArm: 22 })],
    load: 'db',
  },
  bbcurl: {
    frames: [S({ uArm: 178, fArm: 176 }), S({ uArm: 172, fArm: 22 })],
    load: 'bb',
    plate: 9,
  },
  pushdown: {
    frames: [S({ torso: 6, uArm: 176, fArm: 62 }), S({ torso: 6, uArm: 176, fArm: 172 })],
    props: [TOWER(176), { k: 'pulley', at: [170, 18] }, { k: 'cable', from: [170, 18], j: 'hand' }, { k: 'plate', j: 'hand', r: 4 }],
    load: 'none',
  },
  ohtext: {
    frames: [S({ uArm: 352, fArm: 196 }), S({ uArm: 356, fArm: 2 })],
    load: 'db',
  },
  raise: {
    frames: [F({ uArm: 172, fArm: 172 }), F({ uArm: 96, fArm: 94 })],
    load: 'db',
  },
  frontraise: {
    frames: [S({ uArm: 176, fArm: 176 }), S({ uArm: 88, fArm: 86 })],
    load: 'db',
  },
  reversefly: {
    frames: [F({ uArm: 196, fArm: 206 }), F({ uArm: 96, fArm: 96 })],
    load: 'db',
  },
  fly: {
    frames: [F({ uArm: 100, fArm: 112 }), F({ uArm: 152, fArm: 214 })],
    props: [TOWER(10), TOWER(190), { k: 'pulley', at: [16, 46] }, { k: 'pulley', at: [184, 46] }, { k: 'cable', from: [16, 46], j: 'handL' }, { k: 'cable', from: [184, 46], j: 'handR' }],
    load: 'none',
  },

  // ---- core
  crunch: {
    frames: [
      S({ torso: 270, head: 276, thigh: 42, shin: 150, uArm: 60, fArm: 300, anchor: { j: 'hip', x: 104, y: 176 } }),
      S({ torso: 302, head: 318, thigh: 42, shin: 150, uArm: 92, fArm: 332, anchor: { j: 'hip', x: 104, y: 176 } }),
    ],
    props: [{ k: 'rect', x: 20, y: 182, w: 160, h: 4 }],
    load: 'none',
  },
  situp: {
    frames: [
      S({ torso: 270, head: 276, thigh: 42, shin: 150, uArm: 60, fArm: 300, anchor: { j: 'hip', x: 104, y: 176 } }),
      S({ torso: 350, head: 0, thigh: 42, shin: 150, uArm: 140, fArm: 20, anchor: { j: 'hip', x: 104, y: 176 } }),
    ],
    load: 'none',
  },
  cablecrunch: {
    frames: [
      S({ torso: 8, thigh: 180, shin: 270, foot: 180, uArm: 22, fArm: 200, anchor: { j: 'knee', x: 96, y: 180 } }),
      S({ torso: 62, head: 92, thigh: 176, shin: 270, foot: 180, uArm: 76, fArm: 254, anchor: { j: 'knee', x: 96, y: 180 } }),
    ],
    props: [TOWER(176), { k: 'pulley', at: [150, 12] }, { k: 'cable', from: [150, 12], j: 'hand' }],
    load: 'none',
  },
  plank: {
    frames: [
      S({ torso: 80, head: 84, thigh: 259, shin: 259, foot: 180, uArm: 180, fArm: 90, anchor: { j: 'elbow', x: 140, y: 180 } }),
      S({ torso: 81, head: 86, thigh: 260, shin: 260, foot: 180, uArm: 180, fArm: 90, anchor: { j: 'elbow', x: 140, y: 180 } }),
    ],
    load: 'none',
    speed: 1.6,
  },
  mountainclimber: {
    frames: [
      S({ torso: 74, head: 80, thigh: 255, shin: 255, foot: 180, thigh2: 128, shin2: 232, uArm: 180, fArm: 180, anchor: { j: 'hand', x: 150, y: 184 } }),
      S({ torso: 74, head: 80, thigh: 128, shin: 232, thigh2: 255, shin2: 255, foot2: 180, uArm: 180, fArm: 180, anchor: { j: 'hand', x: 150, y: 184 } }),
    ],
    load: 'none',
    speed: 0.45,
    hold: 0.05,
  },
  abwheel: {
    frames: [
      S({ torso: 30, thigh: 180, shin: 270, foot: 180, uArm: 150, fArm: 156, anchor: { j: 'knee', x: 58, y: 180 } }),
      S({ torso: 80, thigh: 120, shin: 270, foot: 180, uArm: 92, fArm: 92, anchor: { j: 'knee', x: 58, y: 180 } }),
    ],
    props: [{ k: 'plate', j: 'hand', r: 7, dy: 3 }],
    load: 'none',
  },
  twist: {
    frames: [
      F({ uArm: 48, fArm: 48, uArmL: 70, fArmL: 70, lean: -6 }),
      F({ uArm: 210, fArm: 210, uArmL: 228, fArmL: 228, lean: 6 }),
    ],
    props: [{ k: 'pulley', at: [176, 30] }, { k: 'cable', from: [176, 30], j: 'handR' }],
    load: 'none',
  },

  // ---- olympic & power
  clean: {
    frames: [S({ anchor: { j: 'toe', x: 112, y: 183 }, torso: 56, thigh: 103, shin: 200 }), S({ anchor: { j: 'toe', x: 112, y: 183 }, torso: -6, foot: 125, uArm: 180, fArm: 180 }), S({ anchor: { j: 'toe', x: 112, y: 183 }, torso: 10, thigh: 125, shin: 202, uArm: 82, fArm: 252 })],
    load: 'bb',
    mode: 'cycle',
    speed: 0.6,
    hold: 0.4,
  },
  snatch: {
    frames: [S({ anchor: { j: 'toe', x: 112, y: 183 }, torso: 56, thigh: 103, shin: 200, uArm: 186, fArm: 186 }), S({ anchor: { j: 'toe', x: 112, y: 183 }, torso: -6, foot: 125, uArm: 176, fArm: 176 }), S({ anchor: { j: 'toe', x: 112, y: 183 }, torso: 14, thigh: 105, shin: 212, uArm: 350, fArm: 352 })],
    load: 'bb',
    mode: 'cycle',
    speed: 0.6,
    hold: 0.4,
  },
  thruster: {
    frames: [S({ torso: 18, thigh: 100, shin: 210, uArm: 96, fArm: 266 }), S({ uArm: 4, fArm: 2 })],
    load: 'bb',
    plate: 13,
    speed: 0.8,
  },
  boxjump: {
    frames: [
      S({ torso: 38, thigh: 128, shin: 200, uArm: 232, fArm: 222, anchor: { j: 'ankle', x: 64, y: 182 } }),
      S({ torso: 12, thigh: 100, shin: 182, uArm: 30, fArm: 40, anchor: { j: 'ankle', x: 104, y: 128 } }),
      S({ torso: 26, thigh: 118, shin: 200, uArm: 96, fArm: 96, anchor: { j: 'ankle', x: 132, y: 150 } }),
    ],
    props: [{ k: 'box', x: 112, y: 152, w: 56, h: 34 }],
    load: 'none',
    mode: 'cycle',
    speed: 0.5,
    hold: 0.35,
  },

  // ---- cardio
  run: {
    frames: [
      S({ torso: 10, thigh: 140, shin: 196, thigh2: 208, shin2: 258, foot2: 170, uArm: 218, fArm: 150, uArm2: 140, fArm2: 62, anchor: { j: 'hip', x: 100, y: 98 } }),
      S({ torso: 10, thigh: 208, shin: 258, foot: 170, thigh2: 140, shin2: 196, uArm: 140, fArm: 62, uArm2: 218, fArm2: 150, anchor: { j: 'hip', x: 100, y: 96 } }),
    ],
    load: 'none',
    speed: 0.38,
    hold: 0,
  },
  carry: {
    frames: [
      S({ thigh: 165, shin: 185, thigh2: 196, shin2: 200, anchor: { j: 'hip', x: 100, y: 101 } }),
      S({ thigh: 196, shin: 200, thigh2: 165, shin2: 185, anchor: { j: 'hip', x: 100, y: 101 } }),
    ],
    load: 'db',
    speed: 0.55,
    hold: 0,
  },
  stairs: {
    frames: [
      S({ torso: 12, thigh: 130, shin: 190, thigh2: 178, shin2: 186, uArm: 150, fArm: 110, anchor: { j: 'hip', x: 96, y: 104 } }),
      S({ torso: 12, thigh: 178, shin: 186, thigh2: 130, shin2: 190, uArm: 150, fArm: 110, anchor: { j: 'hip', x: 96, y: 100 } }),
    ],
    props: [{ k: 'line', pts: [[40, 184], [40, 168], [80, 168], [80, 152], [120, 152], [120, 136], [160, 136]], w: 3 }],
    load: 'none',
    speed: 0.6,
    hold: 0.05,
  },
  bike: {
    frames: [
      S({ torso: 38, thigh: 70, shin: 165, thigh2: 128, shin2: 196, uArm: 118, fArm: 84, anchor: { j: 'hip', x: 82, y: 104 } }),
      S({ torso: 38, thigh: 105, shin: 196, thigh2: 92, shin2: 150, uArm: 118, fArm: 84, anchor: { j: 'hip', x: 82, y: 104 } }),
      S({ torso: 38, thigh: 128, shin: 196, thigh2: 70, shin2: 165, uArm: 118, fArm: 84, anchor: { j: 'hip', x: 82, y: 104 } }),
      S({ torso: 38, thigh: 92, shin: 150, thigh2: 105, shin2: 196, uArm: 118, fArm: 84, anchor: { j: 'hip', x: 82, y: 104 } }),
    ],
    props: [
      { k: 'circle', x: 132, y: 162, r: 17 },
      { k: 'line', pts: [[80, 112], [98, 156], [140, 104], [152, 98]], w: 5 },
      { k: 'line', pts: [[98, 156], [98, 184]], w: 5 },
      { k: 'line', pts: [[62, 184], [156, 184]], w: 5 },
      { k: 'rect', x: 68, y: 106, w: 24, h: 6 },
    ],
    load: 'none',
    mode: 'cycle',
    speed: 0.3,
    hold: 0,
  },
  rower: {
    frames: [
      S({ torso: 22, thigh: 42, shin: 158, foot: 30, uArm: 96, fArm: 96, anchor: { j: 'hip', x: 98, y: 162 } }),
      S({ torso: -22, thigh: 88, shin: 96, foot: 10, uArm: 212, fArm: 96, anchor: { j: 'hip', x: 62, y: 162 } }),
    ],
    props: [
      { k: 'line', pts: [[30, 172], [184, 172]], w: 4 },
      { k: 'pulley', at: [180, 150] },
      { k: 'cable', from: [180, 150], j: 'hand' },
    ],
    load: 'none',
    speed: 0.9,
    hold: 0.15,
  },
  rope: {
    frames: [S({ uArm: 150, fArm: 120, foot: 110 }), S({ uArm: 150, fArm: 120, foot: 110, anchor: { j: 'ankle', x: 96, y: 172 } })],
    load: 'none',
    speed: 0.25,
    hold: 0,
  },
  abduction: {
    frames: [
      F({ seated: true, thigh: 172, shin: 180, uArm: 172, fArm: 172, anchor: { j: 'pelvis', x: 100, y: 128 } }),
      F({ seated: true, thigh: 120, shin: 172, uArm: 172, fArm: 172, anchor: { j: 'pelvis', x: 100, y: 128 } }),
    ],
    props: [{ k: 'rect', x: 66, y: 130, w: 68, h: 7 }, { k: 'plate', j: 'kneeR', r: 5, dx: 6 }, { k: 'plate', j: 'kneeL', r: 5, dx: -6 }],
    load: 'none',
  },
}

// ---- exercise → animation ------------------------------------------------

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

export function animKeyFor(ex: Exercise, pose: string): { key: string; load?: Load } {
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
    else if (def.barAt) props.push({ k: 'plate', j: def.barAt.j, dx: def.barAt.dx, dy: def.barAt.dy, r: def.plate ?? 15 })
    else props.push({ k: 'plate', j: 'hand', dy: 2, r: def.plate ?? 15 })
  } else if (load === 'db') {
    if (front) props.push({ k: 'db', j: 'handR', dy: 3 }, { k: 'db', j: 'handL', dy: 3 })
    else props.push({ k: 'db', j: 'hand', dy: 2 })
  } else if (load === 'kb') props.push({ k: 'kb', j: 'hand' })
  return { frames: def.frames, props, speed: def.speed, hold: def.hold, mode: def.mode, floor: def.floor }
}
