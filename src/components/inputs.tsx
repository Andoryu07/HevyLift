import { useEffect, useRef, useState } from 'react'

function parseNum(s: string): number | undefined {
  const v = parseFloat(s.replace(',', '.'))
  return Number.isFinite(v) ? v : undefined
}

/** Numeric text input that keeps the user's partial typing ("62.", "-") intact. */
export function NumInput({
  value,
  onChange,
  placeholder,
  className = 'set-input',
  allowNegative = false,
  integer = false,
}: {
  value: number | undefined
  onChange: (v: number | undefined) => void
  placeholder?: string
  className?: string
  allowNegative?: boolean
  integer?: boolean
}) {
  const fmt = (v: number | undefined) => (v === undefined ? '' : String(+v.toFixed(2)))
  const [text, setText] = useState(fmt(value))
  const focused = useRef(false)
  useEffect(() => {
    if (!focused.current) setText(fmt(value))
  }, [value])
  return (
    <input
      className={className}
      inputMode={integer ? 'numeric' : 'decimal'}
      value={text}
      placeholder={placeholder}
      onFocus={(e) => {
        focused.current = true
        e.currentTarget.select()
      }}
      onBlur={() => {
        focused.current = false
        setText(fmt(value))
      }}
      onChange={(e) => {
        let t = e.target.value.replace(integer ? /[^0-9-]/g : /[^0-9.,-]/g, '')
        if (!allowNegative) t = t.replace(/-/g, '')
        setText(t)
        const v = parseNum(t)
        onChange(v === undefined ? undefined : integer ? Math.round(v) : v)
      }}
    />
  )
}

function fmtTime(sec: number | undefined): string {
  if (sec === undefined) return ''
  const m = Math.floor(sec / 60)
  const s = Math.round(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

function parseTime(t: string): number | undefined {
  if (!t.trim()) return undefined
  const parts = t.split(':').map((p) => parseInt(p, 10))
  if (parts.some((p) => Number.isNaN(p))) return undefined
  if (parts.length === 1) return parts[0]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return parts[0] * 3600 + parts[1] * 60 + parts[2]
}

/** Time input accepting "90", "1:30" or "1:02:00". */
export function TimeInput({
  value,
  onChange,
  placeholder,
}: {
  value: number | undefined
  onChange: (v: number | undefined) => void
  placeholder?: string
}) {
  const [text, setText] = useState(fmtTime(value))
  const focused = useRef(false)
  useEffect(() => {
    if (!focused.current) setText(fmtTime(value))
  }, [value])
  return (
    <input
      className="set-input"
      inputMode="numeric"
      value={text}
      placeholder={placeholder}
      onFocus={(e) => {
        focused.current = true
        e.currentTarget.select()
      }}
      onBlur={() => {
        focused.current = false
        setText(fmtTime(value))
      }}
      onChange={(e) => {
        const t = e.target.value.replace(/[^0-9:]/g, '')
        setText(t)
        onChange(parseTime(t))
      }}
    />
  )
}
