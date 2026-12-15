import type { ReactNode } from 'react'

/**
 * Tiny drawing language for 48×48 pictograms, shared by exercise and gym-equipment icons.
 *
 *   ['h', cx, cy]           head (filled circle)
 *   ['l', 'x,y x,y …']      limb / body line (thick)
 *   ['e', 'x,y x,y …']      equipment line (thinner, slightly transparent)
 *   ['E', 'svg path']       equipment path
 *   ['c', cx, cy, r]        equipment circle (outline)
 *   ['C', cx, cy, r]        filled circle
 *   ['p', x, y, w, h]       filled block (plates, pads, boxes)
 *   ['r', x, y, w, h]       outlined block
 *   ['d', cx, cy, rot]      dumbbell centred at cx,cy rotated by rot degrees
 *   ['a', 'svg path']       motion arrow / accent stroke
 */
export type Shape =
  | ['h', number, number]
  | ['l', string]
  | ['e', string]
  | ['E', string]
  | ['c', number, number, number]
  | ['C', number, number, number]
  | ['p', number, number, number, number]
  | ['r', number, number, number, number]
  | ['d', number, number, number]
  | ['a', string]

export function Pictogram({ shapes, size = 24, color = 'currentColor' }: { shapes: Shape[]; size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {shapes.map((s, i) => render(s, i, color))}
    </svg>
  )
}

function render(s: Shape, key: number, color: string): ReactNode {
  switch (s[0]) {
    case 'h':
      return <circle key={key} cx={s[1]} cy={s[2]} r={3.6} fill={color} stroke="none" />
    case 'l':
      return <polyline key={key} points={s[1]} strokeWidth={3.4} />
    case 'e':
      return <polyline key={key} points={s[1]} strokeWidth={2.4} strokeOpacity={0.72} />
    case 'E':
      return <path key={key} d={s[1]} strokeWidth={2.4} strokeOpacity={0.72} />
    case 'c':
      return <circle key={key} cx={s[1]} cy={s[2]} r={s[3]} strokeWidth={2.4} strokeOpacity={0.72} />
    case 'C':
      return <circle key={key} cx={s[1]} cy={s[2]} r={s[3]} fill={color} fillOpacity={0.72} stroke="none" />
    case 'p':
      return <rect key={key} x={s[1]} y={s[2]} width={s[3]} height={s[4]} rx={1.2} fill={color} fillOpacity={0.72} stroke="none" />
    case 'r':
      return <rect key={key} x={s[1]} y={s[2]} width={s[3]} height={s[4]} rx={1.5} strokeWidth={2.4} strokeOpacity={0.72} />
    case 'd':
      return (
        <g key={key} transform={`translate(${s[1]} ${s[2]}) rotate(${s[3]})`} opacity={0.85}>
          <line x1={-4} y1={0} x2={4} y2={0} strokeWidth={2.2} />
          <rect x={-6.5} y={-3.2} width={3} height={6.4} rx={0.8} fill={color} stroke="none" />
          <rect x={3.5} y={-3.2} width={3} height={6.4} rx={0.8} fill={color} stroke="none" />
        </g>
      )
    case 'a':
      return <path key={key} d={s[1]} strokeWidth={2} strokeOpacity={0.6} strokeDasharray="0" />
  }
}
