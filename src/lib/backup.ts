import type { AppData } from '../types'
import { isNativeApp } from './pwa'
import { getExercise, normalize } from './store'

function stamp(): string {
  return new Date().toISOString().slice(0, 10)
}

/** Saves a file: share sheet where supported (phones), otherwise a download. */
export async function saveFile(name: string, content: string, type: string): Promise<void> {
  if (isNativeApp) {
    // Android app: write to the cache folder and hand it to the system share sheet
    // (save to Files, Drive, e-mail, ...).
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const { Share } = await import('@capacitor/share')
    const res = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 })
    await Share.share({ title: name, url: res.uri, dialogTitle: name })
    return
  }
  const blob = new Blob([content], { type })
  const file = new File([blob], name, { type })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (nav.canShare?.({ files: [file] }) && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    try {
      await nav.share({ files: [file], title: name })
      return
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function exportJson(data: AppData) {
  const { active: _active, rest: _rest, ...rest } = data
  return saveFile(`hevylift-backup-${stamp()}.json`, JSON.stringify({ app: 'hevylift', ...rest }, null, 1), 'application/json')
}

export async function readBackup(file: File): Promise<AppData> {
  const text = await file.text()
  const raw = JSON.parse(text)
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.workouts)) throw new Error('Not a HevyLift backup file')
  return normalize(raw)
}

function csvCell(v: unknown): string {
  const s = v === undefined || v === null ? '' : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function exportCsv(data: AppData) {
  const rows = [['date', 'workout', 'duration_min', 'exercise', 'set', 'set_type', 'weight_kg', 'reps', 'duration_s', 'distance_km', 'rpe', 'notes']]
  for (const w of data.workouts) {
    const date = new Date(w.startedAt).toISOString()
    const dur = w.endedAt ? Math.round((w.endedAt - w.startedAt) / 60000) : ''
    for (const e of w.exercises) {
      const name = getExercise(e.exerciseId)?.name ?? e.exerciseId
      e.sets.forEach((s, i) =>
        rows.push([date, w.name, String(dur), name, String(i + 1), s.kind, s.weight?.toString() ?? '', s.reps?.toString() ?? '', s.duration?.toString() ?? '', s.distance?.toString() ?? '', s.rpe?.toString() ?? '', e.notes ?? '']),
      )
    }
  }
  return saveFile(`hevylift-workouts-${stamp()}.csv`, rows.map((r) => r.map(csvCell).join(',')).join('\n'), 'text/csv')
}
