import { useId, useState, type ReactNode } from 'react'
import { fmtDate } from '../lib/calc'

export interface Point {
  x: number
  y: number
}

/** Lighter / darker shade of a hex colour (same hue), for gradients. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const mix = (c: number) => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount))
  const r = mix((n >> 16) & 255)
  const g = mix((n >> 8) & 255)
  const b = mix(n & 255)
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

/** Monotone cubic path through the points (no overshoot between samples). */
function smoothPath(pts: [number, number][]): string {
  if (pts.length < 3) return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')
  const n = pts.length
  const dx: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0])
    m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1))
  }
  const t: number[] = [m[0]]
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2)
  t.push(m[n - 2])
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += ` C${(pts[i][0] + h).toFixed(1)},${(pts[i][1] + t[i] * h).toFixed(1)} ${(pts[i + 1][0] - h).toFixed(1)},${(pts[i + 1][1] - t[i + 1] * h).toFixed(1)} ${pts[i + 1][0].toFixed(1)},${pts[i + 1][1].toFixed(1)}`
  }
  return d
}

/** Glowing area line chart with a crosshair readout (tap or drag to inspect). */
export function LineChart({
  points,
  height = 180,
  color = '#4d8fff',
  format = (v) => String(Math.round(v)),
}: {
  points: Point[]
  height?: number
  color?: string
  format?: (v: number) => string
}) {
  const id = useId().replace(/:/g, '')
  const [active, setActive] = useState<number | null>(null)
  if (points.length === 0) return <div className="empty small">No data yet – log this exercise to see your progress.</div>

  const W = 320
  const H = height
  const padL = 8
  const padR = 8
  const padT = 34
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
  const padY = (maxY - minY) * 0.18 || Math.max(1, maxY * 0.1)
  minY -= padY
  maxY += padY
  const sx = (x: number) => padL + ((x - minX) / (maxX - minX)) * (W - padL - padR)
  const sy = (y: number) => padT + (1 - (y - minY) / (maxY - minY)) * (H - padT - padB)

  const pts = points.map((p) => [sx(p.x), sy(p.y)] as [number, number])
  const line = smoothPath(pts)
  const area = `${line} L${pts[pts.length - 1][0]},${H - padB} L${pts[0][0]},${H - padB} Z`
  const shown = active ?? points.length - 1
  const ap = points[shown]
  const ax = sx(ap.x)
  const ay = sy(ap.y)
  const first = points[0].y
  const last = points[points.length - 1].y
  const label = `${format(ap.y)} · ${fmtDate(ap.x, { day: 'numeric', month: 'short' })}`
  const labelW = label.length * 6.6 + 18
  const lx = Math.min(W - labelW - 2, Math.max(2, ax - labelW / 2))

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * W
    let best = 0
    let bd = Infinity
    pts.forEach((p, i) => {
      const d = Math.abs(p[0] - x)
      if (d < bd) {
        bd = d
        best = i
      }
    })
    setActive(best)
  }

  return (
    <div>
      {points.length > 1 && (
        <div className="row small" style={{ marginBottom: 4, gap: 6 }}>
          <span className="muted">Since first session</span>
          <span
            className="trend"
            style={{
              color: last >= first ? '#5ee0a8' : '#ff8a96',
              background: last >= first ? 'rgba(31,174,116,0.15)' : 'rgba(255,93,108,0.14)',
            }}
          >
            {last >= first ? '▲' : '▼'} {first ? `${Math.abs(((last - first) / first) * 100).toFixed(0)}%` : format(last - first)}
          </span>
        </div>
      )}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height, display: 'block', touchAction: 'pan-y', overflow: 'visible' }}
        onPointerDown={onMove}
        onPointerMove={(e) => (e.buttons || e.pointerType === 'mouse') && onMove(e)}
        onPointerLeave={() => setActive(null)}
        role="img"
        aria-label={`Chart, latest ${format(last)}`}
      >
        <defs>
          <linearGradient id={`a${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity={0.45} />
            <stop offset="0.6" stopColor={color} stopOpacity={0.1} />
            <stop offset="1" stopColor={color} stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={shade(color, -0.25)} />
            <stop offset="1" stopColor={shade(color, 0.3)} />
          </linearGradient>
          <filter id={`g${id}`} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
        </defs>
        {[0, 0.5, 1].map((f) => (
          <line key={f} x1={0} x2={W} y1={padT + f * (H - padT - padB)} y2={padT + f * (H - padT - padB)} stroke="rgba(255,255,255,0.06)" />
        ))}
        <path d={area} fill={`url(#a${id})`} />
        <path d={line} fill="none" stroke={color} strokeWidth={5} opacity={0.55} filter={`url(#g${id})`} />
        <path d={line} fill="none" stroke={`url(#s${id})`} strokeWidth={2.5} strokeLinecap="round" />
        {points.length <= 24 &&
          pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3} fill={color} stroke="#151821" strokeWidth={2} />)}
        <line x1={ax} x2={ax} y1={padT - 6} y2={H - padB} stroke={color} strokeOpacity={0.35} strokeDasharray="3 3" />
        <circle cx={ax} cy={ay} r={9} fill={color} opacity={0.25} />
        <circle cx={ax} cy={ay} r={5} fill="#fff" stroke={color} strokeWidth={3} />
        <g transform={`translate(${lx},2)`}>
          <rect width={labelW} height={22} rx={11} fill="#1c2130" stroke={color} strokeOpacity={0.6} />
          <text x={labelW / 2} y={15} textAnchor="middle" fill="#f3f5fa" fontSize={11.5} fontWeight={700}>
            {label}
          </text>
        </g>
        <text x={padL} y={H - 5} fill="#5b6273" fontSize={10}>
          {fmtDate(points[0].x, { month: 'short', year: '2-digit' })}
        </text>
        <text x={W - padR} y={H - 5} fill="#5b6273" fontSize={10} textAnchor="end">
          {fmtDate(points[points.length - 1].x, { month: 'short', year: '2-digit' })}
        </text>
      </svg>
    </div>
  )
}

/** Vertical bars in one hue; the highlighted bar glows. Tap a bar to see its value. */
export function BarChart({
  bars,
  height = 140,
  color = '#a56cff',
  format = (v) => String(v),
}: {
  bars: { label: string; value: number; highlight?: boolean }[]
  height?: number
  color?: string
  format?: (v: number) => string
}) {
  const [picked, setPicked] = useState<number | null>(null)
  const max = Math.max(1, ...bars.map((b) => b.value))
  const show = picked ?? bars.findIndex((b) => b.highlight)
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height }}>
      {bars.map((b, i) => {
        const on = i === show
        return (
          <button
            key={i}
            onClick={() => setPicked(picked === i ? null : i)}
            style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', padding: '0 2px' }}
            aria-label={`${b.label}: ${format(b.value)}`}
          >
            <span className="tiny bold" style={{ height: 14, color: 'var(--text)', visibility: on && b.value ? 'visible' : 'hidden' }}>
              {format(b.value)}
            </span>
            <div style={{ flex: 1, width: '100%', display: 'flex', alignItems: 'flex-end' }}>
              <div
                style={{
                  width: '100%',
                  height: `${(b.value / max) * 100}%`,
                  minHeight: b.value ? 6 : 3,
                  borderRadius: '6px 6px 3px 3px',
                  background: b.value
                    ? `linear-gradient(180deg, ${shade(color, 0.35)}, ${color} 55%, ${shade(color, -0.35)})`
                    : 'var(--card-2)',
                  opacity: on || !b.value ? 1 : 0.55,
                  boxShadow: on && b.value ? `0 0 18px ${color}88` : undefined,
                  transition: 'opacity 0.2s, box-shadow 0.2s, height 0.4s',
                }}
              />
            </div>
            <span className="tiny faint" style={{ fontSize: 9.5 }}>
              {b.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** Donut with a centre label and a legend that carries the numbers. */
export function DonutChart({
  slices,
  center,
  sub,
  size = 150,
}: {
  slices: { label: string; value: number; color: string }[]
  center: ReactNode
  sub?: ReactNode
  size?: number
}) {
  const total = slices.reduce((n, s) => n + s.value, 0)
  const r = 42
  const c = 2 * Math.PI * r
  const gap = slices.filter((s) => s.value > 0).length > 1 ? 2.2 : 0
  let offset = 0
  return (
    <div className="row" style={{ gap: 18, alignItems: 'center' }}>
      <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
        <svg viewBox="0 0 100 100" width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle cx={50} cy={50} r={r} fill="none" stroke="var(--card-2)" strokeWidth={11} />
          {total > 0 &&
            slices.map((s) => {
              const len = (s.value / total) * c
              const el = (
                <circle
                  key={s.label}
                  cx={50}
                  cy={50}
                  r={r}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={11}
                  strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
                  strokeDashoffset={-offset}
                  style={{ filter: `drop-shadow(0 0 3px ${s.color}66)` }}
                >
                  <title>
                    {s.label}: {Math.round((s.value / total) * 100)}%
                  </title>
                </circle>
              )
              offset += len
              return el
            })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900 }}>{center}</div>
            {sub && <div className="tiny muted">{sub}</div>}
          </div>
        </div>
      </div>
      <div className="col grow" style={{ gap: 7 }}>
        {slices.map((s) => (
          <div key={s.label} className="row small" style={{ gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: s.color, flexShrink: 0 }} />
            <span className="grow">{s.label}</span>
            <span className="bold">{total ? Math.round((s.value / total) * 100) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Circular progress (e.g. weekly goal). */
export function Ring({
  value,
  size = 64,
  stroke = 8,
  from = '#4f7dff',
  to = '#f0507a',
  children,
}: {
  value: number
  size?: number
  stroke?: number
  from?: string
  to?: string
  children?: ReactNode
}) {
  const id = useId().replace(/:/g, '')
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const v = Math.max(0, Math.min(1, value))
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          <linearGradient id={`r${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--card-2)" strokeWidth={stroke} />
        {v > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={`url(#r${id})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${c * v} ${c}`}
            style={{ transition: 'stroke-dasharray 0.6s ease', filter: `drop-shadow(0 0 4px ${to}88)` }}
          />
        )}
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>{children}</div>
    </div>
  )
}
