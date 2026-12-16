import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { back, registerOverlay } from '../lib/nav'
import { Icon } from './Icon'

export function TopBar({
  title,
  onBack = back,
  right,
  backIcon = 'back',
}: {
  title?: ReactNode
  onBack?: (() => void) | null
  right?: ReactNode
  backIcon?: 'back' | 'x' | 'down'
}) {
  return (
    <div className="topbar">
      {onBack && (
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          <Icon name={backIcon} />
        </button>
      )}
      <h2>{title}</h2>
      {right}
    </div>
  )
}

export function Page({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`page ${className}`}>
      {children}
    </div>
  )
}

/** Bottom sheet. Closes on backdrop tap and on the system back button. */
export function Sheet({
  open,
  onClose,
  children,
  full = false,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  full?: boolean
}) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose
  useEffect(() => {
    if (!open) return
    return registerOverlay(() => closeRef.current())
  }, [open])
  if (!open) return null
  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <div className={`sheet ${full ? 'full' : ''}`} role="dialog">
        {!full && <div className="sheet-handle" />}
        {children}
      </div>
    </>
  )
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T
  options: { value: T; label: ReactNode }[]
  onChange: (v: T) => void
}) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button key={String(o.value)} className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

// ---- toast -------------------------------------------------------------

let toastMsg: string | null = null
let toastTimer: number | undefined
const toastListeners = new Set<() => void>()

export function toast(msg: string) {
  toastMsg = msg
  toastListeners.forEach((l) => l())
  clearTimeout(toastTimer)
  toastTimer = window.setTimeout(() => {
    toastMsg = null
    toastListeners.forEach((l) => l())
  }, 2400)
}

export function ToastHost() {
  const msg = useSyncExternalStore(
    (l) => {
      toastListeners.add(l)
      return () => toastListeners.delete(l)
    },
    () => toastMsg,
  )
  return msg ? <div className="toast">{msg}</div> : null
}

// ---- confirm dialog ----------------------------------------------------

interface ConfirmReq {
  title: string
  message?: string
  confirm?: string
  danger?: boolean
  resolve: (ok: boolean) => void
}

let confirmReq: ConfirmReq | null = null
const confirmListeners = new Set<() => void>()

export function confirmDialog(opts: Omit<ConfirmReq, 'resolve'>): Promise<boolean> {
  return new Promise((resolve) => {
    confirmReq = { ...opts, resolve }
    confirmListeners.forEach((l) => l())
  })
}

export function ConfirmHost() {
  const req = useSyncExternalStore(
    (l) => {
      confirmListeners.add(l)
      return () => confirmListeners.delete(l)
    },
    () => confirmReq,
  )
  const done = (ok: boolean) => {
    req?.resolve(ok)
    confirmReq = null
    confirmListeners.forEach((l) => l())
  }
  return (
    <Sheet open={!!req} onClose={() => done(false)}>
      {req && (
        <div className="col" style={{ gap: 14 }}>
          <h3 style={{ marginBottom: 0 }}>{req.title}</h3>
          {req.message && <p className="muted">{req.message}</p>}
          <div className="grid-2" style={{ marginTop: 6 }}>
            <button className="btn" onClick={() => done(false)}>
              Cancel
            </button>
            <button className={`btn ${req.danger ? 'danger' : 'primary'}`} onClick={() => done(true)}>
              {req.confirm ?? 'OK'}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  )
}

/** Re-render every `ms` milliseconds (for timers). */
export function useTick(ms = 1000, enabled = true): number {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (!enabled) return
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms, enabled])
  return now
}

export function ProgressBar({ value, color }: { value: number; color?: string }) {
  return (
    <div className="progress">
      <div style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }} />
    </div>
  )
}

export function Empty({ icon, title, children }: { icon: Parameters<typeof Icon>[0]['name']; title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <Icon name={icon} size={40} stroke={1.5} />
      <p className="bold" style={{ color: 'var(--text)', marginBottom: 4 }}>
        {title}
      </p>
      {children && <div className="small">{children}</div>}
    </div>
  )
}

/** Stat with a coloured icon bubble. */
export function StatTile({
  icon,
  label,
  value,
  color,
  sub,
}: {
  icon: Parameters<typeof Icon>[0]['name']
  label: string
  value: ReactNode
  color: string
  sub?: ReactNode
}) {
  return (
    <div className="card stat-tile" style={{ ['--tile' as string]: color }}>
      <span className="stat-icon">
        <Icon name={icon} size={18} stroke={2.4} />
      </span>
      <span className="stat-value">{typeof value === 'number' ? <CountUp value={value} /> : value}</span>
      <span className="stat-label">
        {label}
        {sub && <span className="faint"> · {sub}</span>}
      </span>
    </div>
  )
}

/** Animates a number from 0 (or its previous value) to the new value. */
export function useCountUp(value: number, ms = 700): number {
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const start = performance.now()
    const a = from.current
    const id = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / ms)
      setShown(a + (value - a) * (1 - Math.pow(1 - t, 3)))
      if (t >= 1) clearInterval(id)
    }, 16)
    return () => {
      clearInterval(id)
      from.current = value
    }
  }, [value, ms])
  return shown
}

export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const v = useCountUp(value)
  return <>{v.toLocaleString(undefined, { maximumFractionDigits: decimals, minimumFractionDigits: decimals })}</>
}
