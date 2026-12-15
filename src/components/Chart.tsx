import { useId, useState } from 'react'
import { fmtDate } from '../lib/calc'

export interface Point {
  x: number
  y: number
}

/** Small responsive line chart with an area fill and tap-to-inspect. */
export function LineChart({
  points,
  height = 170,
  color = '#5b8cff',
  format = (v) => String(Math.round(v)),
}: {
  points: Point[]
  height?: number
  color?: string
  format?: (v: number) => string
}) {
  const id = useId().replace(/:/g, '')
  const [active, setActive] = useState<number | null>(null)
  if (points.length === 0) return <div className="empty small">No data yet</div>

  const W = 320
  const H = height
  const padL = 6
  const padR = 6
  const padT = 22
  const padB = 22
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  let minX = Math.min(...xs)
  let maxX = Math.max(...xs)
  if (minX === maxX) {
    minX -= 86400000
    maxX += 86400000
  }
  let minY = Math.min(...ys)
  let maxY = Math.max(...ys)
  const padY = (maxY - minY) * 0.15 || Math.max(1, maxY * 0.1)
  minY -= padY
  maxY += padY
  const sx = (x: number) => padL + ((x - minX) / (maxX - minX)) * (W - padL - padR)
  const sy = (y: number) => padT + (1 - (y - minY) / (maxY - minY)) * (H - padT - padB)

  const line = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ')
  const area = `${line} L${sx(points[points.length - 1].x)},${H - padB} L${sx(points[0].x)},${H - padB} Z`
  const shown = active ?? points.length - 1
  const ap = points[shown]

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    let best = 0
    let bd = Infinity
    points.forEach((p, i) => {
      const d = Math.abs(sx(p.x) - x)
      if (d < bd) {
        bd = d
        best = i
      }
    })
    setActive(best)
  }

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', height, display: 'block', touchAction: 'pan-y' }}
      onPointerDown={onMove}
      onPointerMove={(e) => e.buttons && onMove(e)}
      onPointerLeave={() => setActive(null)}
    >
      <defs>
        <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={0.35} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((f) => (
        <line key={f} x1={0} x2={W} y1={padT + f * (H - padT - padB)} y2={padT + f * (H - padT - padB)} stroke="#262b38" strokeDasharray="3 5" />
      ))}
      <path d={area} fill={`url(#a${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {points.length < 40 &&
        points.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={2.4} fill={color} />)}
      <line x1={sx(ap.x)} x2={sx(ap.x)} y1={padT - 4} y2={H - padB} stroke={color} strokeOpacity={0.4} />
      <circle cx={sx(ap.x)} cy={sy(ap.y)} r={5} fill="#08090d" stroke={color} strokeWidth={2.5} />
      <text
        x={Math.min(W - 4, Math.max(4, sx(ap.x)))}
        y={12}
        textAnchor={sx(ap.x) > W * 0.7 ? 'end' : sx(ap.x) < W * 0.3 ? 'start' : 'middle'}
        fill="#f3f5fa"
        fontSize={12}
        fontWeight={700}
      >
        {format(ap.y)} · {fmtDate(ap.x, { day: 'numeric', month: 'short' })}
      </text>
      <text x={padL} y={H - 6} fill="#5b6273" fontSize={10}>
        {fmtDate(points[0].x, { month: 'short', year: '2-digit' })}
      </text>
      <text x={W - padR} y={H - 6} fill="#5b6273" fontSize={10} textAnchor="end">
        {fmtDate(points[points.length - 1].x, { month: 'short', year: '2-digit' })}
      </text>
    </svg>
  )
}

/** Simple vertical bar chart (e.g. workouts per week). */
export function BarChart({
  bars,
  height = 120,
  color = '#5b8cff',
}: {
  bars: { label: string; value: number; highlight?: boolean }[]
  height?: number
  color?: string
}) {
  const max = Math.max(1, ...bars.map((b) => b.value))
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height }}>
      {bars.map((b, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%' }}>
          <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
            <div
              style={{
                width: '100%',
                height: `${(b.value / max) * 100}%`,
                minHeight: b.value ? 4 : 2,
                borderRadius: 6,
                background: b.value ? (b.highlight ? 'var(--accent-grad)' : color) : 'var(--card-2)',
                opacity: b.highlight || !b.value ? 1 : 0.55,
              }}
            />
          </div>
          <span className="tiny faint">{b.label}</span>
        </div>
      ))}
    </div>
  )
}
