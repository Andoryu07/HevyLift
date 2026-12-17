import { useEffect, useMemo, useRef, useState } from 'react'
import { LineChart } from '../components/Chart'
import { Icon, type IconName } from '../components/Icon'
import { RankBadge, RankLabel } from '../components/RankBadge'
import { Page, ProgressBar, Segmented, StatTile, TopBar, confirmDialog, toast } from '../components/ui'
import { achievements } from '../lib/achievements'
import { restAlertsMode, testRestAlert } from '../lib/restAlerts'
import { exportCsv, exportJson, readBackup } from '../lib/backup'
import { completedSets, fmtClock, fmtDate, fmtNumber, fromUnit, toUnit, workoutVolume } from '../lib/calc'
import { push } from '../lib/nav'
import { levelFromXp } from '../lib/ranks'
import { totalXp } from '../lib/stats'
import {
  deleteBodyweight,
  emptyData,
  getExercise,
  getState,
  logBodyweight,
  replaceAll,
  setSettings,
  useActiveGym,
  useStore,
} from '../lib/store'
import { useRanks } from './Ranks'

function Row({ icon, label, value, onClick }: { icon: IconName; label: string; value?: string; onClick: () => void }) {
  return (
    <button className="list-item" onClick={onClick}>
      <Icon name={icon} size={20} style={{ color: 'var(--accent)' }} />
      <span className="grow bold">{label}</span>
      {value && <span className="small muted">{value}</span>}
      <Icon name="chevron" size={16} className="faint" />
    </button>
  )
}

function useOfflineReady(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    navigator.serviceWorker?.getRegistration().then((r) => setReady(!!r?.active))
  }, [])
  return ready
}

export function ProfileTab() {
  const workouts = useStore((s) => s.workouts)
  const settings = useStore((s) => s.settings)
  const ranks = useRanks()
  const lv = levelFromXp(totalXp(workouts))
  const fileRef = useRef<HTMLInputElement>(null)
  const offline = useOfflineReady()
  const badges = useMemo(() => achievements(workouts, ranks), [workouts, ranks])
  const gym = useActiveGym()

  const totals = workouts.reduce(
    (t, w) => ({
      time: t.time + ((w.endedAt ?? w.startedAt) - w.startedAt) / 1000,
      volume: t.volume + workoutVolume(w, getExercise),
      sets: t.sets + completedSets(w),
      prs: t.prs + (w.prs?.length ?? 0),
    }),
    { time: 0, volume: 0, sets: 0, prs: 0 },
  )

  const onImport = async (file: File | undefined) => {
    if (!file) return
    try {
      const data = await readBackup(file)
      const ok = await confirmDialog({
        title: 'Restore backup?',
        message: `This replaces all data on this device with ${data.workouts.length} workouts and ${data.routines.length} routines from the file.`,
        confirm: 'Restore',
        danger: true,
      })
      if (ok) {
        replaceAll({ ...data, active: getState().active, rest: null })
        toast('Backup restored')
      }
    } catch (err) {
      toast(`Import failed: ${(err as Error).message}`)
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <>
      <div className="screen-title">
        <h1>Profile</h1>
        <button className="icon-btn" onClick={() => push({ name: 'settings' })} aria-label="Settings">
          <Icon name="settings" />
        </button>
      </div>

      <div className="profile-banner" style={{ ['--tier' as string]: ranks.overall.score > 0 ? ranks.overall.tier.color : '#5b8cff' }}>
        <RankBadge rank={ranks.overall} size={96} />
        <div className="center">
          <div style={{ fontSize: 22, fontWeight: 900 }}>{settings.name || 'Lifter'}</div>
          <div className="small">
            <RankLabel rank={ranks.overall} /> <span className="muted">· Level {lv.level}</span>
          </div>
        </div>
        <div style={{ width: '70%' }}>
          <ProgressBar value={lv.into / lv.need} />
          <div className="tiny muted center" style={{ marginTop: 4 }}>
            {lv.into} / {lv.need} XP to level {lv.level + 1}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginTop: 12 }}>
        <StatTile icon="dumbbell" color="#4d8fff" label="Workouts" value={workouts.length} />
        <StatTile icon="clock" color="#15a8b0" label="Time trained" value={`${Math.round(totals.time / 3600)} h`} />
        <StatTile
          icon="chart"
          color="#1fae74"
          label="Total volume"
          value={
            <>
              {fmtNumber(toUnit(totals.volume, settings.unit))} <span className="small">{settings.unit}</span>
            </>
          }
        />
        <StatTile icon="medal" color="#d98014" label="Personal records" value={totals.prs} />
      </div>

      <div className="section-title">
        <span>Achievements</span>
        <span className="tiny">
          {badges.filter((x) => x.progress >= 1).length}/{badges.length}
        </span>
      </div>
      <div className="badge-grid">
        {badges.map((x) => {
          const done = x.progress >= 1
          return (
            <div key={x.id} className={`ach ${done ? 'done' : ''}`} style={{ ['--c' as string]: x.color }} title={x.detail}>
              <span className="ach-icon">
                <Icon name={x.icon} size={20} stroke={2.3} />
              </span>
              <span className="ach-title">{x.title}</span>
              {done ? <span className="tiny faint">{x.detail}</span> : <ProgressBar value={x.progress} color={x.color} />}
              {!done && <span className="tiny faint">{x.label}</span>}
            </div>
          )
        })}
      </div>

      <div className="section-title">Body & training</div>
      <div className="list">
        <Row
          icon="scale"
          label="Bodyweight"
          value={`${+toUnit(settings.bodyweight, settings.unit).toFixed(1)} ${settings.unit}`}
          onClick={() => push({ name: 'bodyweight' })}
        />
        <Row icon="home" label="My gym" value={gym?.name ?? 'Not set'} onClick={() => push({ name: 'gyms' })} />
        <Row icon="dumbbell" label="Exercises" onClick={() => push({ name: 'library' })} />
        <Row icon="trophy" label="How ranks work" onClick={() => push({ name: 'allRanks' })} />
        <Row icon="settings" label="Settings" onClick={() => push({ name: 'settings' })} />
      </div>

      <div className="section-title">Your data</div>
      <div className="list">
        <Row icon="note" label="Import workouts from notes" onClick={() => push({ name: 'import' })} />
        <Row icon="download" label="Export backup (JSON)" onClick={() => exportJson(getState())} />
        <Row icon="upload" label="Restore backup" onClick={() => fileRef.current?.click()} />
        <Row icon="note" label="Export workouts (CSV)" onClick={() => exportCsv(getState())} />
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => onImport(e.target.files?.[0])} />

      <div className="card row small" style={{ marginTop: 16 }}>
        <Icon name={offline ? 'check' : 'wifiOff'} size={18} style={{ color: offline ? 'var(--good)' : 'var(--muted)' }} />
        <span className="muted">
          {offline
            ? 'Installed for offline use. All data is stored on this device.'
            : 'All data is stored on this device. Offline mode activates after the first load.'}
        </span>
      </div>
      <p className="center tiny faint" style={{ marginTop: 18 }}>
        HevyLift v{__APP_VERSION__}
      </p>
    </>
  )
}

export function SettingsPage() {
  const s = useStore((st) => st.settings)
  return (
    <Page>
      <TopBar title="Settings" />
      <div className="page-body col" style={{ gap: 18 }}>
        <div className="field">
          <label>Name</label>
          <input className="input" value={s.name} onChange={(e) => setSettings({ name: e.target.value })} />
        </div>
        <div className="field">
          <label>Units</label>
          <Segmented
            value={s.unit}
            onChange={(unit) => setSettings({ unit })}
            options={[
              { value: 'kg', label: 'Kilograms' },
              { value: 'lb', label: 'Pounds' },
            ]}
          />
        </div>
        <div className="field">
          <label>Sex (used for strength standards)</label>
          <Segmented
            value={s.sex}
            onChange={(sex) => setSettings({ sex })}
            options={[
              { value: 'male', label: 'Male' },
              { value: 'female', label: 'Female' },
            ]}
          />
        </div>
        <div className="field">
          <label>Default rest timer: {fmtClock(s.restSeconds)}</label>
          <input
            type="range"
            min={0}
            max={300}
            step={15}
            value={s.restSeconds}
            onChange={(e) => setSettings({ restSeconds: +e.target.value })}
          />
        </div>
        <div className="field">
          <label>Weekly goal</label>
          <Segmented
            value={s.weeklyGoal}
            onChange={(weeklyGoal) => setSettings({ weeklyGoal })}
            options={[1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: n, label: String(n) }))}
          />
        </div>
        <label className="row card tight" style={{ justifyContent: 'space-between' }}>
          <span className="bold">Keep screen on during workouts</span>
          <input type="checkbox" checked={s.keepScreenOn} onChange={(e) => setSettings({ keepScreenOn: e.target.checked })} style={{ width: 22, height: 22 }} />
        </label>
        <div className="card tight col" style={{ gap: 10 }}>
          <label className="row" style={{ justifyContent: 'space-between' }}>
            <span className="bold">Rest alerts in the background</span>
            <input type="checkbox" checked={s.restAlerts} onChange={(e) => setSettings({ restAlerts: e.target.checked })} style={{ width: 22, height: 22 }} />
          </label>
          <span className="small muted">
            {restAlertsMode === 'native'
              ? 'Shows the countdown in your notifications and vibrates when rest is over, even with the screen off or the app closed.'
              : 'Web version: shows a notification while the browser keeps the app running. Browsers pause web apps when the phone is locked, so for alerts with the screen off use the Android app.'}
          </span>
          <button
            className="btn sm"
            onClick={async () => {
              await testRestAlert()
              toast(restAlertsMode === 'native' ? 'Test alert in 5 s – lock your phone now' : 'Test notification in 5 s')
            }}
          >
            <Icon name="timer" size={16} /> Send a test alert
          </button>
        </div>
        <button
          className="btn danger block"
          style={{ marginTop: 20 }}
          onClick={async () => {
            const ok = await confirmDialog({
              title: 'Erase all data?',
              message: 'Deletes every workout, routine and setting on this device. Export a backup first if you want to keep them.',
              confirm: 'Erase everything',
              danger: true,
            })
            if (ok) {
              replaceAll(emptyData())
              location.reload()
            }
          }}
        >
          Erase all data
        </button>
      </div>
    </Page>
  )
}

export function BodyweightPage() {
  const entries = useStore((s) => s.bodyweights)
  const unit = useStore((s) => s.settings.unit)
  const current = useStore((s) => s.settings.bodyweight)
  const [value, setValue] = useState(String(+toUnit(current, unit).toFixed(1)))
  const v = parseFloat(value.replace(',', '.'))

  return (
    <Page>
      <TopBar title="Bodyweight" />
      <div className="page-body col" style={{ gap: 14 }}>
        <div className="card row">
          <input className="input grow" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
          <span className="muted">{unit}</span>
          <button
            className="btn primary"
            disabled={!(v > 20 && v < 700)}
            onClick={() => {
              logBodyweight(fromUnit(v, unit))
              toast('Bodyweight logged')
            }}
          >
            Log
          </button>
        </div>
        <p className="tiny muted">Ranks use the bodyweight saved with each workout, so log changes as they happen.</p>
        <div className="card">
          <LineChart color="#15a8b0" points={entries.map((e) => ({ x: e.date, y: toUnit(e.weight, unit) }))} format={(y) => `${y.toFixed(1)} ${unit}`} />
        </div>
        <div className="list">
          {[...entries].reverse().map((e) => (
            <div key={e.id} className="list-item">
              <span className="grow">{fmtDate(e.date)}</span>
              <b>
                {+toUnit(e.weight, unit).toFixed(1)} {unit}
              </b>
              <button className="icon-btn" onClick={() => deleteBodyweight(e.id)} aria-label="Delete entry">
                <Icon name="trash" size={18} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </Page>
  )
}
