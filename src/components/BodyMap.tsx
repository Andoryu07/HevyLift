import type { Muscle } from '../types'

/**
 * Stylised front/back body figure. Each muscle is drawn once for the left half
 * of the figure (viewBox 0..100 wide, centre line at x=50) and mirrored.
 */

type Shapes = Partial<Record<Muscle, string>>

const SILHOUETTE =
  'M50,23 L45.6,23 C45.8,25.5 45.6,27.5 45,29 C41,30.5 35,31 30,32.5 C25,34 22,37.5 21.2,43 ' +
  'C20.2,50 19.5,58 18.8,64 C18.2,69 17.4,73 16.6,78 C15.4,85 14.4,92 14,98 C13,101 12,105 12.6,109 ' +
  'C13.4,112.5 17,114 19.4,112 C20.6,108 20.8,103 21.4,99 C23,91 25.2,83 26.6,75 C27.8,68 29.2,61 30.6,55 ' +
  'C31.4,52.5 32.4,51.5 33.2,52 C33.6,60 34.4,70 35.4,79 C35.8,84 35.2,89 34,94 ' +
  'C32.2,104 31.6,117 32.2,129 C32.6,136 33.4,141 33.6,146 C32.4,157 32.8,170 34.8,184 ' +
  'C35,188 34.4,191 33,194 C32,196.5 33.6,198.5 37,198.5 L42.6,198.5 C44,197 43.6,193 42.8,189 ' +
  'C42.4,183 43.6,170 44.8,158 C45.4,152 45.4,147 45,143.5 C46.6,135 47.8,124 48.4,113 ' +
  'C48.8,108 49.4,103 50,100 Z'

const FRONT: Shapes = {
  traps: 'M45.6,26 C45.6,28.4 45.6,30 45.6,31 L37,31.6 C40,30.6 43.4,29.2 45.6,26 Z',
  shoulders:
    'M36.4,32.6 C31,31.6 25.4,34 23,39.6 C22,43.4 22.2,47 23.2,50.4 C25.4,46.6 28.6,43.6 31.6,41.6 C33.6,38.8 35.2,35.8 36.4,32.6 Z',
  chest:
    'M49.2,34 L37.6,33.6 C33.6,36.4 31.6,41 32,46 C33.6,50.4 38.4,52.4 43.4,52 C46.2,51.6 48.4,50.6 49.2,49.4 Z',
  biceps:
    'M23.6,52.2 C21.8,56.6 21.2,63 22,68.6 C24,70 26.4,69 27.8,66 C29.2,61 29.8,55.6 29.6,51 C27.4,50.4 25.4,51 23.6,52.2 Z',
  forearms:
    'M21.4,72 C19,79 17.2,88 16.4,96.6 L20.4,97.6 C22.4,90 24.8,82 26.4,72.6 C24.8,71.2 23,71.2 21.4,72 Z',
  abs:
    'M44,54.6 h4.8 a0.8,0.8 0 0 1 0.8,0.8 v5.6 a0.8,0.8 0 0 1 -0.8,0.8 h-4.8 a1.4,1.4 0 0 1 -1.4,-1.4 v-4.4 a1.4,1.4 0 0 1 1.4,-1.4 Z ' +
    'M44,63.4 h4.8 a0.8,0.8 0 0 1 0.8,0.8 v5.8 a0.8,0.8 0 0 1 -0.8,0.8 h-4.8 a1.4,1.4 0 0 1 -1.4,-1.4 v-4.6 a1.4,1.4 0 0 1 1.4,-1.4 Z ' +
    'M44.2,72.4 h4.6 a0.8,0.8 0 0 1 0.8,0.8 v5.8 a0.8,0.8 0 0 1 -0.8,0.8 h-4.6 a1.4,1.4 0 0 1 -1.4,-1.4 v-4.6 a1.4,1.4 0 0 1 1.4,-1.4 Z ' +
    'M44.4,81.4 h4.4 a0.8,0.8 0 0 1 0.8,0.8 v9.4 c-1.6,0 -3.6,-1.4 -5.2,-3.8 a2,2 0 0 1 -0.4,-1.2 v-4 a1.2,1.2 0 0 1 0.4,-1.2 Z',
  obliques:
    'M41.6,54.6 L36.4,53.4 C35.6,62 35.8,71.6 37,80.4 C38.2,85 40,88.6 42,91 C41.6,79 41.4,66 41.6,54.6 Z',
  quads:
    'M36.6,95.6 C33.6,104 32.8,117.6 33.8,131 C34.6,137.4 37.2,141 40.4,141 C43.2,141 45,138 45.6,134 C46.6,124 47.2,112 46.2,102.6 C43.4,99 40,96.8 36.6,95.6 Z',
  adductors: 'M47.8,100.4 C47.8,110 47.4,119 46.8,125.6 C48.4,121.4 49.4,111.6 49.6,101.6 Z',
  calves:
    'M35.2,150 C33.8,160 34.2,172 36,183.4 L39.8,183.6 C41.4,174 42.8,162 42.8,151 C40.8,148.2 37.2,148.2 35.2,150 Z',
}

const BACK: Shapes = {
  upper_back:
    'M45,40.6 C41.4,37.4 37,35.2 33.6,36 C31.6,39.8 31.4,44.2 33.2,48.2 C37.4,48.4 42,49.2 47,50.6 Z',
  traps:
    'M50,23.4 L45.6,25.4 C42.6,28.8 38.6,30.8 35.2,32.6 C39.4,35 43.2,38 45.2,42 C47,46.6 48.6,51.6 50,57 Z',
  shoulders:
    'M35.6,32.8 C30.6,31.8 25.2,34.2 23,39.6 C22,43.4 22.2,47 23.2,50.4 C25.2,46.8 28.4,43.6 31.6,42 C32.6,38.6 33.8,35.4 35.6,32.8 Z',
  lats:
    'M33.4,50 C32.6,57 34.2,66.6 38.2,75.8 C40.8,78.8 43.6,80.2 46,79.4 L47.2,62 L47.4,52.4 C42.6,51 37.6,50.2 33.4,50 Z',
  lower_back: 'M50,60 L48.2,61 C46.8,70 45,79.6 44,88.2 L50,90 Z',
  triceps:
    'M22.8,50.6 C20.8,56.4 20.8,63 22.2,68.8 C24.2,70 26.8,69 28.2,66 C29.6,60 29.8,54 28.8,49.4 C26.6,48.8 24.6,49.4 22.8,50.6 Z',
  forearms:
    'M21.4,72 C19,79 17.2,88 16.4,96.6 L20.4,97.6 C22.4,90 24.8,82 26.4,72.6 C24.8,71.2 23,71.2 21.4,72 Z',
  glutes:
    'M50,90.8 L42.4,89.6 C37.4,91.2 34.4,96.4 34.8,104 C35.6,110 41,113.2 46,112.4 C48,112 49.4,110.6 50,108.6 Z',
  hamstrings:
    'M35.2,114.4 C33.6,122.6 33.6,132.4 35.2,140.4 L39.8,141 C41,134 42,124.4 42.2,115.2 C39.8,115.4 37.4,115.2 35.2,114.4 Z ' +
    'M43.4,115.2 C43.8,124.4 43.6,133.4 42,141 L45.4,140.2 C46.8,132 47.6,122.4 47.4,113.4 C46.2,114.4 44.8,115 43.4,115.2 Z',
  adductors: 'M48.2,113.8 C48.4,118.6 48.2,122.6 47.8,126 C48.8,122.4 49.4,118 49.6,113.4 Z',
  calves:
    'M35.4,148.8 C32.8,156.6 33,166.8 36,175 C37.8,176.2 39.8,176.2 41,175.2 C42,166.4 42.8,157.4 42.4,149.4 C40.2,147.8 37.4,147.8 35.4,148.8 Z ' +
    'M43.4,149.8 C44.4,158 44.4,167 42.6,175.6 L44.8,174.8 C46.2,166 46.4,157 45.2,150 Z',
}

export const DEFAULT_MUSCLE_FILL = '#262c3a'
const BODY_FILL = '#1c2130'
const HEAD_FILL = '#222838'

export interface BodyMapProps {
  fills?: Partial<Record<Muscle, string>>
  /** glow stroke colour for selected muscles */
  highlight?: Partial<Record<Muscle, string>>
  onSelect?: (m: Muscle) => void
  views?: ('front' | 'back')[]
  height?: number
  labels?: boolean
}

function Figure({
  shapes,
  fills,
  highlight,
  onSelect,
  x,
}: {
  shapes: Shapes
  fills: Partial<Record<Muscle, string>>
  highlight: Partial<Record<Muscle, string>>
  onSelect?: (m: Muscle) => void
  x: number
}) {
  const half = (
    <>
      <path d={SILHOUETTE} fill={BODY_FILL} />
      {(Object.keys(shapes) as Muscle[]).map((m) => (
        <path
          key={m}
          d={shapes[m]}
          fill={fills[m] ?? DEFAULT_MUSCLE_FILL}
          stroke={highlight[m] ?? 'none'}
          strokeWidth={highlight[m] ? 0.9 : 0}
          style={{ cursor: onSelect ? 'pointer' : undefined, transition: 'fill 0.3s' }}
          onClick={onSelect ? () => onSelect(m) : undefined}
        >
          <title>{m}</title>
        </path>
      ))}
    </>
  )
  return (
    <g transform={`translate(${x},0)`}>
      <ellipse cx={50} cy={12.5} rx={8.6} ry={10.6} fill={HEAD_FILL} />
      {half}
      <g transform="translate(100,0) scale(-1,1)">{half}</g>
    </g>
  )
}

export function BodyMap({ fills = {}, highlight = {}, onSelect, views = ['front', 'back'], height = 300, labels = true }: BodyMapProps) {
  const w = views.length * 100
  return (
    <svg
      viewBox={`0 -2 ${w} ${labels ? 212 : 203}`}
      style={{ height, width: '100%', display: 'block' }}
      role="img"
      aria-label="Muscle map"
    >
      {views.map((v, i) => (
        <g key={v}>
          <Figure shapes={v === 'front' ? FRONT : BACK} fills={fills} highlight={highlight} onSelect={onSelect} x={i * 100} />
          {labels && (
            <text x={i * 100 + 50} y={209} textAnchor="middle" fontSize={5.5} fill="#5b6273" fontWeight={700} letterSpacing={0.6}>
              {v.toUpperCase()}
            </text>
          )}
        </g>
      ))}
    </svg>
  )
}
