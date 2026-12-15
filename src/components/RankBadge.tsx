import { useId } from 'react'
import type { Rank } from '../lib/ranks'

/** Hexagonal rank emblem: chevrons show the division, extras mark the higher tiers. */
export function RankBadge({ rank, size = 64, dim = false }: { rank: Rank; size?: number; dim?: boolean }) {
  const id = useId().replace(/:/g, '')
  const { tier, tierIndex, division } = rank
  const chevrons = division === 'I' ? 3 : division === 'II' ? 2 : division === 'III' ? 1 : 0
  const unranked = rank.score <= 0
  const hex = (r: number) => {
    const pts: string[] = []
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2
      pts.push(`${50 + r * Math.cos(a)},${52 + r * Math.sin(a)}`)
    }
    return pts.join(' ')
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 104" style={{ opacity: dim || unranked ? 0.45 : 1, flexShrink: 0 }}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tier.to} />
          <stop offset="1" stopColor={tier.from} />
        </linearGradient>
        <radialGradient id={`r${id}`} cx="0.5" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#1f2433" />
          <stop offset="1" stopColor="#0b0d13" />
        </radialGradient>
      </defs>
      {tierIndex >= 6 && !unranked && (
        <g fill={`url(#g${id})`} opacity={0.9}>
          <path d="M14,40 L2,30 L6,48 L0,52 L10,62 L8,70 L20,70 Z" />
          <path d="M86,40 L98,30 L94,48 L100,52 L90,62 L92,70 L80,70 Z" />
        </g>
      )}
      <polygon points={hex(46)} fill={`url(#g${id})`} />
      <polygon points={hex(37)} fill={`url(#r${id})`} stroke={tier.to} strokeOpacity={0.35} strokeWidth={1.5} />
      {tierIndex === 8 && !unranked && (
        <path d="M34,10 L40,20 L50,8 L60,20 L66,10 L64,24 L36,24 Z" fill={`url(#g${id})`} stroke="#0b0d13" strokeWidth={1.5} />
      )}
      {tierIndex >= 5 && tierIndex < 8 && !unranked && (
        <path d="M50,26 l3,6 6.5,0.8 -4.8,4.4 1.3,6.5 -6,-3.2 -6,3.2 1.3,-6.5 -4.8,-4.4 6.5,-0.8 z" fill={tier.to} />
      )}
      {unranked ? (
        <text x={50} y={60} textAnchor="middle" fontSize={22} fontWeight={800} fill="#5b6273">
          ?
        </text>
      ) : tierIndex === 8 ? (
        <path d="M50,36 l5,11 12,1.5 -9,8 2.5,12 -10.5,-6 -10.5,6 2.5,-12 -9,-8 12,-1.5 z" fill={`url(#g${id})`} />
      ) : (
        <g fill="none" stroke={`url(#g${id})`} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
          {Array.from({ length: chevrons }).map((_, i) => {
            const y = 62 - i * 11 + (chevrons - 1) * 5.5 - (tierIndex >= 5 ? 0 : 6)
            return <path key={i} d={`M36,${y} L50,${y - 9} L64,${y}`} />
          })}
        </g>
      )}
    </svg>
  )
}

export function RankLabel({ rank, small = false }: { rank: Rank; small?: boolean }) {
  if (rank.score <= 0) return <span className="muted">Unranked</span>
  return (
    <span style={{ color: rank.tier.color, fontWeight: 800, fontSize: small ? 13 : undefined }}>{rank.label}</span>
  )
}
